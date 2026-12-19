import { mapInBatches } from "./mapWork";
import type { BoundaryEdgeRecord } from "./types";

export type BoundaryEdgeKind = "administrative" | "coastline" | "country" | "hidden";

export type ProjectedBoundaryEdge = Pick<BoundaryEdgeRecord, "id" | "regionIds"> & {
  pathData: string;
};

/** Base paths depend on the map projection. Ownership only changes their styling. */
export function createBoundaryProjector<T extends ProjectedBoundaryEdge>(
  base: readonly BoundaryEdgeRecord[],
  project: (edge: BoundaryEdgeRecord) => T | null,
) {
  let basePaths: T[] | undefined;
  return async (custom: readonly BoundaryEdgeRecord[], cancelled: () => boolean) => {
    if (cancelled()) return null;
    if (!basePaths) {
      const paths = await mapInBatches(base, project, cancelled);
      if (!paths || cancelled()) return null;
      basePaths = paths.filter((path): path is T => path !== null);
    }
    if (!custom.length) return basePaths;
    const paths = await mapInBatches(custom, project, cancelled);
    return paths ? basePaths.concat(paths.filter((path): path is T => path !== null)) : null;
  };
}

export type BatchedBoundaryPaths = {
  administrativePath: string;
  activeAdministrativePath: string;
  coastlinePath: string;
  countryPath: string;
  selectedCountryPath: string;
};

export function classifyBoundaryEdge(
  edge: Pick<BoundaryEdgeRecord, "regionIds">,
  regionOwners: Record<string, string>,
): BoundaryEdgeKind {
  const [firstRegionId, secondRegionId] = edge.regionIds;
  if (secondRegionId === null) return "coastline";

  const firstOwnerId = getOwnValue(regionOwners, firstRegionId);
  const secondOwnerId = getOwnValue(regionOwners, secondRegionId);
  if (!firstOwnerId || !secondOwnerId) return "hidden";
  return firstOwnerId === secondOwnerId ? "administrative" : "country";
}

export function batchBoundaryPaths(
  edges: readonly ProjectedBoundaryEdge[],
  regionOwners: Record<string, string>,
  options: {
    activeAdministrativeEntityId?: string;
    selectedEntityId?: string;
  } = {},
): BatchedBoundaryPaths {
  const paths: BatchedBoundaryPaths = {
    administrativePath: "",
    activeAdministrativePath: "",
    coastlinePath: "",
    countryPath: "",
    selectedCountryPath: "",
  };

  for (const edge of edges) {
    const kind = classifyBoundaryEdge(edge, regionOwners);
    const [firstRegionId, secondRegionId] = edge.regionIds;
    const firstOwnerId = getOwnValue(regionOwners, firstRegionId);
    const secondOwnerId = secondRegionId === null ? undefined : getOwnValue(regionOwners, secondRegionId);

    if (kind === "coastline") {
      paths.coastlinePath += edge.pathData;
    } else if (kind === "country") {
      paths.countryPath += edge.pathData;
    } else if (kind === "administrative") {
      if (firstOwnerId === options.activeAdministrativeEntityId) {
        paths.activeAdministrativePath += edge.pathData;
      } else {
        paths.administrativePath += edge.pathData;
      }
    }

    if (
      options.selectedEntityId &&
      (kind === "country" || kind === "coastline") &&
      (firstOwnerId === options.selectedEntityId || secondOwnerId === options.selectedEntityId)
    ) {
      paths.selectedCountryPath += edge.pathData;
    }
  }

  return paths;
}

/** Fade only edges whose political or editing role changes with ownership. */
export function batchBoundaryTransitionPaths(
  edges: readonly ProjectedBoundaryEdge[],
  previousOwners: Record<string, string>,
  nextOwners: Record<string, string>,
  options: Parameters<typeof batchBoundaryPaths>[2] = {},
): { stable: BatchedBoundaryPaths; previous: BatchedBoundaryPaths; next: BatchedBoundaryPaths } {
  const stable: ProjectedBoundaryEdge[] = [];
  const changed: ProjectedBoundaryEdge[] = [];
  for (const edge of edges) {
    const previousKind = classifyBoundaryEdge(edge, previousOwners);
    const nextKind = classifyBoundaryEdge(edge, nextOwners);
    const wasActive = previousKind === "administrative" && previousOwners[edge.regionIds[0]] === options.activeAdministrativeEntityId;
    const isActive = nextKind === "administrative" && nextOwners[edge.regionIds[0]] === options.activeAdministrativeEntityId;
    (previousKind === nextKind && wasActive === isActive ? stable : changed).push(edge);
  }
  return {
    stable: batchBoundaryPaths(stable, nextOwners, options),
    previous: batchBoundaryPaths(changed, previousOwners, options),
    next: batchBoundaryPaths(changed, nextOwners, options),
  };
}

function getOwnValue<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
}

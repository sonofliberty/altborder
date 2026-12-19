import { describe, expect, it, vi } from "vitest";
import { batchBoundaryPaths, batchBoundaryTransitionPaths, classifyBoundaryEdge, createBoundaryProjector } from "./boundaryEdges";
import type { BoundaryEdgeRecord } from "./types";

describe("boundary projection", () => {
  const base: BoundaryEdgeRecord = {
    id: "base",
    regionIds: ["a", "b"],
    geometry: { type: "LineString", coordinates: [[0, 0], [1, 1]] },
  };

  it("reuses base paths and replaces custom paths after edits and undo", async () => {
    const project = vi.fn((edge: BoundaryEdgeRecord) => ({ ...edge, pathData: edge.id }));
    const render = createBoundaryProjector([base], project);
    const initial = await render([], () => false);
    for (const id of ["cut", "replacement"]) {
      const paths = await render([{ ...base, id }], () => false);
      expect(paths?.map((path) => path.id)).toEqual(["base", id]);
      expect(paths?.[0]).toBe(initial?.[0]);
    }
    expect(await render([], () => false)).toEqual(initial);
    expect(project).toHaveBeenCalledTimes(3);
  });

  it("discards cancelled batches and skips edges with no drawable path", async () => {
    let cancelled = false;
    const render = createBoundaryProjector([base, { ...base, id: "empty" }], (edge) => {
      if (edge.id === "empty") return null;
      return { ...edge, pathData: "M0,0L1,1" };
    });
    const pending = render([], () => cancelled);
    cancelled = true;
    expect(await pending).toBeNull();
    expect(await render([], () => false)).toHaveLength(1);
  });
});

const internalEdge = {
  regionIds: ["left", "right"] as [string, string],
};

describe("boundary edge classification", () => {
  it("renders an edge between different owners as a country border", () => {
    expect(classifyBoundaryEdge(internalEdge, { left: "AAA", right: "BBB" })).toBe("country");
  });

  it("renders an edge between equal owners as an administrative border", () => {
    expect(classifyBoundaryEdge(internalEdge, { left: "AAA", right: "AAA" })).toBe("administrative");
  });

  it("turns an internal edge into a country border after separation", () => {
    expect(classifyBoundaryEdge(internalEdge, { left: "AAA", right: "CUSTOM_001" })).toBe("country");
  });

  it("turns a former country border into an administrative border after merge", () => {
    expect(classifyBoundaryEdge(internalEdge, { left: "CUSTOM_001", right: "CUSTOM_001" })).toBe(
      "administrative",
    );
  });

  it("renders an edge with an ocean side as a coastline", () => {
    expect(classifyBoundaryEdge({ regionIds: ["left", null] }, { left: "AAA" })).toBe("coastline");
  });

  it("hides a shared edge when either region is inactive", () => {
    expect(classifyBoundaryEdge(internalEdge, { left: "AAA", right: "" })).toBe("hidden");
    expect(classifyBoundaryEdge(internalEdge, { left: "AAA" })).toBe("hidden");
  });

  it("does not read inherited owner values", () => {
    expect(classifyBoundaryEdge({ regionIds: ["toString", "toString"] }, {})).toBe("hidden");
  });
});

describe("boundary path batching", () => {
  const edges = [
    { id: "coast", regionIds: ["left", null] as [string, null], pathData: "COAST" },
    { id: "country", regionIds: ["left", "foreign"] as [string, string], pathData: "COUNTRY" },
    { id: "admin", regionIds: ["left", "right"] as [string, string], pathData: "ADMIN" },
    { id: "inactive", regionIds: ["left", "missing"] as [string, string], pathData: "HIDDEN" },
  ];
  const owners = { left: "AAA", right: "AAA", foreign: "BBB" };

  it("puts each visible edge in one path", () => {
    expect(batchBoundaryPaths(edges, owners)).toEqual({
      administrativePath: "ADMIN",
      activeAdministrativePath: "",
      coastlinePath: "COAST",
      countryPath: "COUNTRY",
      selectedCountryPath: "",
    });
  });

  it("moves active administrative lines into the active path", () => {
    const paths = batchBoundaryPaths(edges, owners, { activeAdministrativeEntityId: "AAA" });
    expect(paths.administrativePath).toBe("");
    expect(paths.activeAdministrativePath).toBe("ADMIN");
  });

  it("builds one selected-country path from political borders and coastlines", () => {
    const paths = batchBoundaryPaths(edges, owners, { selectedEntityId: "AAA" });
    expect(paths.selectedCountryPath).toBe("COASTCOUNTRY");
  });

  it("changes a former country border to an administrative line after transfer", () => {
    const paths = batchBoundaryPaths(edges, { ...owners, foreign: "AAA" });
    expect(paths.countryPath).toBe("");
    expect(paths.administrativePath).toBe("COUNTRYADMIN");
  });

  it("crossfades the old and new political border without fading the coastline", () => {
    const transition = batchBoundaryTransitionPaths(edges, owners, { ...owners, left: "BBB" });
    expect(transition.stable.coastlinePath).toBe("COAST");
    expect(transition.stable.countryPath).toBe("");
    expect(transition.previous.countryPath).toBe("COUNTRY");
    expect(transition.previous.administrativePath).toBe("ADMIN");
    expect(transition.next.countryPath).toBe("ADMIN");
    expect(transition.next.administrativePath).toBe("COUNTRY");
  });

  it("keeps boundaries within a transferred group administrative", () => {
    const transition = batchBoundaryTransitionPaths(edges, owners, { ...owners, left: "BBB", right: "BBB" });
    expect(transition.stable.administrativePath).toBe("ADMIN");
    expect(transition.previous.countryPath).toBe("COUNTRY");
    expect(transition.next.countryPath).toBe("");
  });

  it("changes active administrative emphasis when the transferred group joins the destination", () => {
    const transition = batchBoundaryTransitionPaths(edges, owners, { ...owners, left: "BBB", right: "BBB" }, {
      activeAdministrativeEntityId: "BBB",
    });
    expect(transition.previous.administrativePath).toBe("ADMIN");
    expect(transition.next.activeAdministrativePath).toBe("COUNTRYADMIN");
  });
});

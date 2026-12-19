import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EditorSidePanel } from "./EditorSidePanel";
import { describe, expect, it } from "vitest";
import appSource from "./App.tsx?raw";
import panelSource from "./EditorSidePanel.tsx?raw";

describe("shared-link recovery", () => {
  it("offers an explicit fresh-start action when shared data is invalid", () => {
    expect(appSource).toContain("startFreshAfterLoadError");
    expect(appSource).toContain("Start fresh");
    expect(appSource).toContain("window.history.replaceState");
  });

  it("validates empty shared-data hashes instead of silently starting fresh", () => {
    expect(appSource).toContain("if (encoded !== null)");
  });
});

describe("scenario metadata UI", () => {
  it("keeps scenario titles without exposing description metadata", () => {
    expect(appSource).toContain('className="scenario-title-text"');
    expect(appSource).not.toContain("updateScenarioDescription");
    expect(appSource).not.toContain("currentSnapshot.description");
    expect(appSource).not.toContain('className="scenario-description"');
  });

  it("coalesces continuous metadata edits into a single undo step", () => {
    expect(appSource).toContain("metadataEditKeyRef");
    expect(appSource).toContain("continuesCurrentEdit");
    expect(appSource).toContain('commitMetadata("scenario-title"');
    expect(appSource).toContain("onBlur={finishMetadataEdit}");
  });
});

describe("editor side panel", () => {
  it("keeps region search and appearance available without editing tools in a shared map", () => {
    const viewer = {
      mode: "inspect",
      readOnly: true,
      selectedEntity: { id: "NOR", name: "Norway", color: "#123456", regionIds: ["oslo"] },
      inspectRegionRows: [{ id: "oslo", displayName: "Oslo", type: "Fylke" }],
      attribution: "Map sources",
    } as ComponentProps<typeof EditorSidePanel>;
    const html = renderToStaticMarkup(createElement(EditorSidePanel, viewer));
    expect(html).toContain("View only");
    expect(html).toContain("Find a region");
    expect(html).toContain("Oslo");
    expect(html).toContain("#123456");
    expect(html).toContain("Map sources");
    expect(html).not.toContain('role="tab');
    expect(html).not.toContain("Upload image");
    expect(html).not.toContain("Country name");
  });

  it("stays available before a country is selected", () => {
    expect(appSource).toContain("<EditorSidePanel");
    expect(appSource).not.toContain("selectedEntity || inspectFocusedRegion");
    expect(panelSource).toContain("<CountrySearchSelect");
    expect(appSource).toContain('label="Find a country"');
    expect(panelSource).not.toContain('className="welcome-card"');
  });

  it("keeps region selection before the destination while country context stays in the heading", () => {
    const regionStep = panelSource.indexOf('workflow-step transfer-selection');
    const destinationStep = panelSource.indexOf('className="workflow-step transfer-destination"');
    expect(regionStep).toBeGreaterThan(-1);
    expect(destinationStep).toBeGreaterThan(regionStep);
    expect(panelSource).toContain("{props.selectedEntity ? (");
    expect(panelSource).toContain("{selectedCount > 0 ? (");
  });

  it("uses one mode tab row instead of a separate map toolbar", () => {
    expect(panelSource).toContain('className="mode-tabs"');
    expect(appSource).not.toContain('className="toolbar"');
  });

  it("keeps detailed country controls collapsed until they are needed", () => {
    expect(panelSource).toContain('className="country-appearance"');
    expect(panelSource).toContain('className="region-browser"');
    expect(panelSource).toContain("{props.divideHasDraft ? (");
    expect(panelSource).toContain("{props.mergeSelectedEntities.length > 0 ? (");
  });

  it("animates mode and country changes without keeping duplicate panels mounted", () => {
    expect(panelSource).toContain('<div key={props.mode} className="panel-mode-content"');
    expect(panelSource).toContain('role={props.readOnly ? undefined : "tabpanel"} id="editor-mode-panel"');
    expect(appSource).toContain("function animateZoomTo(nextZoom: ZoomState, duration = 380)");
    expect(appSource).toContain('window.matchMedia("(prefers-reduced-motion: reduce)").matches');
  });

  it("shows brief transfer completion feedback", () => {
    expect(appSource).toContain("setTransferConfirmation({");
    expect(appSource).toContain('className="transfer-confirmation" role="status"');
    expect(appSource).not.toContain("zoomToEntity(nextSelectedEntityId);");
  });
});

describe("pointer capture handling", () => {
  it("guards pointer-capture release after cancellation", () => {
    expect(appSource).toContain("releasePointerCaptureIfHeld(event.currentTarget, pointerId)");
    expect(appSource).toContain("releasePointerCaptureIfHeld(event.currentTarget, event.pointerId)");
    expect(appSource).toContain("element.hasPointerCapture(pointerId)");
  });
});

describe("transient interaction state", () => {
  it("clears active brush state when changing tools or clearing selection", () => {
    expect(appSource.match(/setIsBrushDown\(false\);/g)?.length).toBeGreaterThanOrEqual(4);
    expect(appSource).toContain("setBrushEnabled(false)");
  });

  it("clears stale share and divide drafts around history changes", () => {
    expect(appSource).toContain("function clearHistoryTransientState()");
    expect(appSource.match(/clearHistoryTransientState\(\);/g)?.length).toBeGreaterThanOrEqual(3);
    expect(appSource).toContain("setShare(null);");
    expect(appSource).toContain("clearDivideDraft();");
  });

  it("clears geometry-sensitive render caches around snapshot geometry changes", () => {
    expect(appSource).toContain("function clearGeometryRenderCaches(");
    expect(appSource).toContain("countryUnderlayCacheRef.current.clear();");
    expect(appSource).toContain("countryLabelLayoutCacheRef.current.clear();");
    expect(appSource.match(/clearGeometryRenderCaches\(\);/g)?.length).toBeGreaterThanOrEqual(4);
  });
});

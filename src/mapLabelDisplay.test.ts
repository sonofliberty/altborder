import { describe, expect, it } from "vitest";
import {
  filterLabels,
  getLabelBox,
} from "./mapLabelDisplay";

describe("filterLabels", () => {
  it("keeps labels visible in the space around a portrait SVG viewBox", () => {
    const labels = [
      { id: "above-viewBox", x: 500, y: -100, priority: 1 },
      { id: "below-viewBox", x: 500, y: 650, priority: 1 },
      { id: "outside-stage", x: 500, y: 1000, priority: 10 },
    ];
    const filtered = filterLabels(labels, { x: 0, y: 0, k: 1 }, {
      maxLabels: 3,
      minGap: 0,
      viewportBounds: { minX: 0, minY: -200, maxX: 1000, maxY: 760 },
      getBoxSize: () => ({ width: 80, height: 20 }),
    });
    expect(filtered.map((label) => label.id)).toEqual(["above-viewBox", "below-viewBox"]);
  });

  it("keeps region labels clear of country names and flags after zoom and pan", () => {
    const zoom = { x: -40, y: -20, k: 3 };
    const countryBox = getLabelBox({ x: 30, y: 20 }, zoom, { width: 60, height: 20 });
    const labels = [
      { id: "under-country-name", x: 30, y: 20, priority: 100 },
      { id: "below-country-name", x: 30, y: 35, priority: 1 },
    ];

    const filtered = filterLabels(labels, zoom, {
      maxLabels: 1,
      minGap: 4,
      reservedBoxes: [countryBox],
      getBoxSize: () => ({ width: 40, height: 14 }),
    });

    expect(filtered.map((label) => label.id)).toEqual(["below-country-name"]);
  });

  it("keeps a readable label budget when the map is displayed at phone size", () => {
    const labels = [
      { id: "selected-region", x: 100, y: 100, priority: 100 },
      { id: "nearby-region", x: 180, y: 100, priority: 1 },
      { id: "distant-region", x: 400, y: 100, priority: 1 },
    ];
    const viewScale = 0.39;
    const filtered = filterLabels(labels, { x: 0, y: 0, k: 1 }, {
      maxLabels: 55,
      minGap: 4 / viewScale,
      getBoxSize: () => ({ width: 80 / viewScale, height: 14 / viewScale }),
    });

    expect(filtered.map((label) => label.id)).toEqual(["distant-region", "selected-region"]);
  });

  it("keeps the higher-priority label when country labels overlap", () => {
    const labels = [
      { id: "czechia", name: "CZECHIA", x: 10, y: 10, priority: 5 },
      { id: "germany", name: "GERMANY", x: 10.2, y: 10.1, priority: 100 },
      { id: "france", name: "FRANCE", x: 40, y: 10, priority: 5 },
    ];

    const filtered = filterLabels(labels, { x: 0, y: 0, k: 8 }, {
      maxLabels: 10,
      minGap: 6,
      getSortText: (label) => label.name,
      getBoxSize: (label) => ({
        width: label.name.length * 9,
        height: 16,
      }),
    });

    expect(filtered.map((label) => label.id)).toEqual(["france", "germany"]);
  });

  it("honors the maximum label count", () => {
    const labels = [
      { id: "a", x: 0, y: 0, priority: 3 },
      { id: "b", x: 20, y: 0, priority: 2 },
      { id: "c", x: 40, y: 0, priority: 1 },
    ];

    const filtered = filterLabels(labels, { x: 0, y: 0, k: 1 }, {
      maxLabels: 2,
      minGap: 0,
      getBoxSize: () => ({ width: 4, height: 4 }),
    });

    expect(filtered.map((label) => label.id)).toEqual(["a", "b"]);
  });

  it("does not let offscreen labels consume the visible label budget", () => {
    const labels = [
      { id: "offscreen", x: 200, y: 10, priority: 100 },
      { id: "visible", x: 20, y: 10, priority: 1 },
    ];

    const filtered = filterLabels(labels, { x: 0, y: 0, k: 1 }, {
      maxLabels: 1,
      minGap: 0,
      viewportWidth: 100,
      viewportHeight: 40,
      getBoxSize: () => ({ width: 20, height: 10 }),
    });

    expect(filtered.map((label) => label.id)).toEqual(["visible"]);
  });

  it("keeps complete names within every map edge after zoom and pan", () => {
    const labels = [
      { id: "left", x: 21, y: 30, priority: 100 },
      { id: "right", x: 69, y: 30, priority: 100 },
      { id: "top", x: 45, y: 11, priority: 100 },
      { id: "bottom", x: 45, y: 49, priority: 100 },
      { id: "visible", x: 45, y: 30, priority: 1 },
    ];
    const options = {
      maxLabels: 1,
      minGap: 2,
      viewportBounds: { minX: 0, minY: 0, maxX: 100, maxY: 80 },
      getBoxSize: () => ({ width: 30, height: 14 }),
    };
    const zoom = { x: -40, y: -20, k: 2 };
    expect(filterLabels(labels, zoom, options).map((label) => label.id)).toEqual(["visible"]);

    // Panning the same left-hand label into view makes its full name available.
    expect(filterLabels([labels[0]], { ...zoom, x: 0 }, options).map((label) => label.id)).toEqual(["left"]);
  });

  it("returns deterministic label ids for identical inputs", () => {
    const labels = [
      { id: "alpha", x: 10, y: 10, priority: 3 },
      { id: "bravo", x: 12, y: 10, priority: 2 },
      { id: "charlie", x: 40, y: 10, priority: 1 },
    ];
    const options = {
      maxLabels: 10,
      minGap: 2,
      getBoxSize: () => ({ width: 18, height: 10 }),
    };

    const first = filterLabels(labels, { x: 0, y: 0, k: 1 }, options);
    const second = filterLabels(labels, { x: 0, y: 0, k: 1 }, options);

    expect(second.map((label) => label.id)).toEqual(first.map((label) => label.id));
  });
});

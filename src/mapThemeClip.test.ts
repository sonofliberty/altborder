import { describe, expect, it } from "vitest";
import { clipMapThemeCountryPaths, clipMapThemePolygonPath } from "./mapThemeClip";

const viewport = { minX: 20, minY: 20, maxX: 80, maxY: 80 };

function contains(pathData: string, x: number, y: number): boolean {
  let inside = false;
  for (const ring of pathData.split("Z")) {
    const points = [...ring.matchAll(/[ML]([-+\d.e]+),([-+\d.e]+)/gi)].map((match) => [Number(match[1]), Number(match[2])]);
    let previous = points[points.length - 1];
    for (const current of points) {
      if ((current[1] > y) !== (previous[1] > y)
        && x < (previous[0] - current[0]) * (y - current[1]) / (previous[1] - current[1]) + current[0]) inside = !inside;
      previous = current;
    }
  }
  return inside;
}

describe("viewport-bounded map masks", () => {
  it("drops distant islands from a visible country and preserves other underlay fields", () => {
    const country = {
      id: "France", color: "blue", bounds: { minX: 0, minY: 0, maxX: 960, maxY: 420 },
      pathData: "M0,0L100,0L100,100L0,100ZM900,400L960,400L960,420L900,420Z",
    };
    const result = clipMapThemeCountryPaths([country], viewport);
    expect(result).toHaveLength(1);
    expect(result[0].color).toBe("blue");
    expect(result[0].bounds).toBe(country.bounds);
    expect(result[0].pathData).not.toContain("900");
    const points = [...result[0].pathData.matchAll(/[ML]([-+\d.e]+),([-+\d.e]+)/gi)];
    for (const point of points) {
      expect(Number(point[1])).toBeGreaterThanOrEqual(viewport.minX);
      expect(Number(point[1])).toBeLessThanOrEqual(viewport.maxX);
      expect(Number(point[2])).toBeGreaterThanOrEqual(viewport.minY);
      expect(Number(point[2])).toBeLessThanOrEqual(viewport.maxY);
    }
    expect(contains(result[0].pathData, 50, 50)).toBe(true);
  });

  it("keeps even-odd holes when a country surrounds the camera", () => {
    const path = clipMapThemePolygonPath("M0,0L100,0L100,100L0,100ZM40,40L60,40L60,60L40,60Z", viewport);
    expect(contains(path, 30, 30)).toBe(true);
    expect(contains(path, 50, 50)).toBe(false);
  });

  it("preserves a concave country that is split into disconnected visible pieces", () => {
    const path = clipMapThemePolygonPath("M0,0L100,0L100,100L70,100L70,30L30,30L30,100L0,100Z", {
      minX: 10, minY: 40, maxX: 90, maxY: 80,
    });
    expect(contains(path, 20, 60)).toBe(true);
    expect(contains(path, 50, 60)).toBe(false);
    expect(contains(path, 80, 60)).toBe(true);
  });

  it("clips a hole that crosses the camera edge without filling it", () => {
    const path = clipMapThemePolygonPath("M0,0L100,0L100,100L0,100ZM10,40L60,40L60,60L10,60Z", viewport);
    expect(contains(path, 30, 50)).toBe(false);
    expect(contains(path, 70, 50)).toBe(true);
  });

  it("handles implicit polygon closure and exponent coordinates", () => {
    const path = clipMapThemePolygonPath("M0,0L1e2,0L100,100L0,100", viewport);
    expect(contains(path, 50, 50)).toBe(true);
    expect(path).toMatch(/Z$/);
  });

  it("reuses contained country objects and removes countries outside the viewport", () => {
    const contained = { id: "inside", pathData: "M30,30L50,30L50,50L30,50Z" };
    const outside = { id: "outside", pathData: "M100,100L150,100L150,150L100,150Z" };
    expect(clipMapThemeCountryPaths([contained, outside], viewport)).toEqual([contained]);
    expect(clipMapThemeCountryPaths([contained], viewport)[0]).toBe(contained);
  });

  it("reuses complete fills and clips rounded coordinates at a fractional viewport edge", () => {
    const country = {
      id: "land",
      pathData: "M30,30L50,30L50,50L30,50Z",
      fillBounds: { minX: 30.004, minY: 30, maxX: 50, maxY: 50 },
    };
    expect(clipMapThemeCountryPaths([country], viewport)[0]).toBe(country);
    expect(clipMapThemeCountryPaths([country], { ...viewport, minX: 51 })).toEqual([]);
    const [clipped] = clipMapThemeCountryPaths([country], { ...viewport, minX: 30.002 });
    expect(clipped.pathData).toContain("30.002,30");
    expect(clipMapThemeCountryPaths([country], viewport)[0]).toBe(country);
  });

  it("preserves contained path precision and formatting without rewriting the country", () => {
    const country = { id: "inside", pathData: "M30.000,30.000L5e1,30.000L50.000,50.000L30.000,50.000Z" };
    expect(clipMapThemeCountryPaths([country], viewport)[0]).toBe(country);
    expect(clipMapThemeCountryPaths([country], { ...viewport, minX: 25 })[0]).toBe(country);
  });

  it("clips previously contained rings on zoom and restores their original paths on zoom out", () => {
    const country = { id: "island", pathData: "M30.000,30.000L7e1,30.000L70.000,70.000L30.000,70.000ZM40,40L60,40L60,60L40,60Z" };
    expect(clipMapThemeCountryPaths([country], viewport)[0]).toBe(country);

    const zoomed = clipMapThemeCountryPaths([country], { minX: 45, minY: 20, maxX: 80, maxY: 80 })[0];
    expect(contains(zoomed.pathData, 35, 35)).toBe(false);
    expect(contains(zoomed.pathData, 50, 35)).toBe(true);
    expect(contains(zoomed.pathData, 50, 50)).toBe(false);
    expect(clipMapThemeCountryPaths([country], viewport)[0]).toBe(country);
  });

  it("closes adjacent implicit rings before a viewport cuts across them", () => {
    const path = "M30,30L50,30L50,50L30,50 M60,30L70,30L70,50L60,50";
    const result = clipMapThemePolygonPath(path, { minX: 40, minY: 20, maxX: 65, maxY: 80 });
    expect(contains(result, 45, 40)).toBe(true);
    expect(contains(result, 55, 40)).toBe(false);
    expect(contains(result, 62, 40)).toBe(true);
    expect(contains(result, 68, 40)).toBe(false);
  });

  it("reuses a clipped fill in its terrain mask, then clips it for a smaller viewport", () => {
    const country = { id: "land", pathData: "M0,0L100,0L100,100L0,100Z" };
    const bounds = { ...viewport };
    const fill = clipMapThemeCountryPaths([country], bounds);
    const mask = clipMapThemeCountryPaths(fill, { ...bounds });
    expect(mask[0]).toBe(fill[0]);
    expect(contains(mask[0].pathData, 30, 50)).toBe(true);

    bounds.minX = 40;
    const moved = clipMapThemeCountryPaths(mask, bounds);
    expect(contains(moved[0].pathData, 30, 50)).toBe(false);
    expect(contains(moved[0].pathData, 50, 50)).toBe(true);
    expect(contains(fill[0].pathData, 30, 50)).toBe(true);
  });

  it("uses changed source geometry after a previous viewport clip", () => {
    const country = { id: "land", pathData: "M0,0L100,0L100,100L0,100Z" };
    expect(contains(clipMapThemeCountryPaths([country], viewport)[0].pathData, 50, 50)).toBe(true);

    country.pathData = "M0,0L40,0L40,100L0,100Z";
    const changed = clipMapThemeCountryPaths([country], viewport);
    expect(contains(changed[0].pathData, 30, 50)).toBe(true);
    expect(contains(changed[0].pathData, 50, 50)).toBe(false);
  });

  it("does not reuse a viewport marker when the bounded path changes", () => {
    const country = { id: "land", pathData: "M0,0L100,0L100,100L0,100Z" };
    const bounded = clipMapThemeCountryPaths([country], viewport)[0];
    bounded.pathData = "M100,100L150,100L150,150L100,150Z";
    expect(clipMapThemeCountryPaths([bounded], viewport)).toEqual([]);
  });

  it("preserves the original paths when no viewport is supplied", () => {
    const countries = [{ id: "land", pathData: "M0,0L100,0L100,100Z" }];
    expect(clipMapThemeCountryPaths(countries)).toBe(countries);
    expect(clipMapThemePolygonPath(countries[0].pathData)).toBe(countries[0].pathData);
  });

  it("preserves an unsupported future curve rather than losing its land", () => {
    const path = "M20,20C30,10,70,10,80,20L80,80Z";
    expect(clipMapThemePolygonPath(path, viewport)).toBe(path);
  });
});

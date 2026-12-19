import { describe, expect, it } from "vitest";
import { countrySearchName, filterCountryOptions } from "./countrySearch";

const countries = [
  { id: "ARG", name: "Argentina" },
  { id: "BRA", name: "Brazil" },
  { id: "CIV", name: "Côte d'Ivoire" },
  { id: "FRA", name: "France" },
];

describe("filterCountryOptions", () => {
  it("matches country names and ids without case sensitivity", () => {
    expect(filterCountryOptions(countries, "bra")).toEqual([{ id: "BRA", name: "Brazil" }]);
    expect(filterCountryOptions(countries, "civ")).toEqual([{ id: "CIV", name: "Côte d'Ivoire" }]);
  });

  it("matches names without requiring diacritics", () => {
    expect(filterCountryOptions(countries, "cote")).toEqual([{ id: "CIV", name: "Côte d'Ivoire" }]);
  });

  it("shows the ordered list before typing", () => {
    expect(filterCountryOptions(countries, "", 2)).toEqual(countries.slice(0, 2));
  });

  it("puts exact matches before partial matches before applying the limit", () => {
    const options = [
      { id: "GNQ", name: "Eq. Guinea" },
      { id: "GIN", name: "Guinea" },
      { id: "GNB", name: "Guinea-Bissau" },
    ];
    expect(filterCountryOptions(options, "guinea", 1)).toEqual([options[1]]);
    expect(filterCountryOptions(options, "gin", 1)).toEqual([options[1]]);
  });

  it("distinguishes the two Congos by full name and keeps map abbreviations searchable", () => {
    const republic = { id: "NE-178", name: "Congo" };
    const democratic = { id: "NE-180", name: "Dem. Rep. Congo" };
    const options = [democratic, republic];
    expect(filterCountryOptions(options, "Republic of the Congo", 1)).toEqual([republic]);
    expect(filterCountryOptions(options, "Democratic Republic of the Congo")).toEqual([democratic]);
    expect(filterCountryOptions(options, "dem. rep.")).toEqual([democratic]);
    expect(filterCountryOptions(options, "congo")).toEqual([republic, democratic]);
    expect(countrySearchName(democratic)).toBe("Democratic Republic of the Congo");
    expect(democratic.name).toBe("Dem. Rep. Congo");
  });

  it("preserves custom labels and drops aliases after renaming a country", () => {
    expect(countrySearchName({ id: "custom-1", name: "Congo", isCustom: true })).toBe("Congo");
    expect(filterCountryOptions([{ id: "NE-180", name: "Zaire" }], "Democratic Republic")).toEqual([]);
  });

  it("respects the result limit", () => {
    expect(filterCountryOptions(countries, "", 3)).toHaveLength(3);
  });
});

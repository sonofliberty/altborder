import type { CountryFlag } from "./types";

export type CountrySearchOption = {
  id: string;
  name: string;
  meta?: string;
  flag?: CountryFlag;
  isCustom?: boolean;
};

// Expand the bundled map abbreviations for search only. Match by label
// so renamed countries no longer match their original long names.
const fullNames = new Map([
  ["Antigua and Barb.", "Antigua and Barbuda"],
  ["British Virgin Is.", "British Virgin Islands"],
  ["Cayman Is.", "Cayman Islands"],
  ["Central African Rep.", "Central African Republic"],
  ["Congo", "Republic of the Congo"],
  ["Cook Is.", "Cook Islands"],
  ["Dem. Rep. Congo", "Democratic Republic of the Congo"],
  ["Dominican Rep.", "Dominican Republic"],
  ["Eq. Guinea", "Equatorial Guinea"],
  ["Faeroe Is.", "Faroe Islands"],
  ["Falkland Is.", "Falkland Islands"],
  ["Fr. Polynesia", "French Polynesia"],
  ["Fr. S. Antarctic Lands", "French Southern Territories"],
  ["Marshall Is.", "Marshall Islands"],
  ["N. Cyprus", "Northern Cyprus"],
  ["N. Mariana Is.", "Northern Mariana Islands"],
  ["Pitcairn Is.", "Pitcairn Islands"],
  ["S. Geo. and the Is.", "South Georgia and the South Sandwich Islands"],
  ["S. Sudan", "South Sudan"],
  ["Solomon Is.", "Solomon Islands"],
  ["St. Kitts and Nevis", "Saint Kitts and Nevis"],
  ["St. Pierre and Miquelon", "Saint Pierre and Miquelon"],
  ["St. Vin. and Gren.", "Saint Vincent and the Grenadines"],
  ["Turks and Caicos Is.", "Turks and Caicos Islands"],
  ["U.S. Minor Outlying Is.", "United States Minor Outlying Islands"],
  ["U.S. Virgin Is.", "United States Virgin Islands"],
  ["W. Sahara", "Western Sahara"],
  ["Wallis and Futuna Is.", "Wallis and Futuna Islands"],
]);

export function countrySearchName(option: CountrySearchOption): string {
  return option.isCustom ? option.name : fullNames.get(option.name) ?? option.name;
}

export function filterCountryOptions<T extends CountrySearchOption>(
  options: readonly T[],
  query: string,
  limit = 12,
): T[] {
  const normalizedQuery = normalizeSearchText(query);
  const count = Math.max(0, limit);
  if (!normalizedQuery) return options.slice(0, count);

  const names: T[] = [];
  const ids: T[] = [];
  const partial: T[] = [];
  for (const option of options) {
    const name = normalizeSearchText(option.name);
    const id = normalizeSearchText(option.id);
    const expanded = countrySearchName(option);
    const fullName = expanded === option.name ? name : normalizeSearchText(expanded);
    if (name === normalizedQuery || fullName === normalizedQuery) names.push(option);
    else if (id === normalizedQuery) ids.push(option);
    else if (name.includes(normalizedQuery) || fullName.includes(normalizedQuery) || id.includes(normalizedQuery)) partial.push(option);
  }
  return [...names, ...ids, ...partial].slice(0, count);
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

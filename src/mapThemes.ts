import { getCountryNeighbors } from "./mapVisualStyle";
import { isHexColor } from "./colorRuntime";
import type { CountryEntity, EditorSnapshot, MapData, MapThemeId } from "./types";

export const DEFAULT_MAP_THEME: MapThemeId = "hoi4";

type MapTheme = {
  id: MapThemeId;
  name: string;
  sea: string;
  coast: string;
  border: string;
  region: string;
  ink: string;
  halo: string;
  font: string;
  weight: number;
  relief: number;
  colors: Readonly<Record<string, string>>;
  fallbackColors: readonly string[];
};

// Theme colors are display values, independent of saved scenario colors.
// HOI4 uses 1936 and EU4 uses 1444 as visual references. Modern countries without
// a direct counterpart use regional colors. NE identifiers come from map-data.
export const MAP_THEMES: Readonly<Record<MapThemeId, MapTheme>> = {
  hoi4: {
    id: "hoi4", name: "Hearts of Iron IV", sea: "#253248", coast: "#7088a9",
    border: "#202630", region: "#10151b", ink: "#202731", halo: "#d8d9d3",
    font: "Barlow", weight: 600, relief: 0.85,
    colors: {
      // Western and Central Europe
      DEU: "#423f46", FRA: "#6685c1", GBR: "#c55a69", IRL: "#51885c",
      ESP: "#d4b577", PRT: "#345d54", ITA: "#47734f", CHE: "#d04d60",
      AUT: "#b9b4c8", BEL: "#c0a258", NLD: "#d59b70", LUX: "#7996a9",
      POL: "#ca809e", CZE: "#518e89", SVK: "#829b75", HUN: "#dc9184",
      AND: "#918698", LIE: "#747fa7", MCO: "#c86d72", SMR: "#909eb8",
      VAT: "#ded6aa", MLT: "#b16d73", "NE-292": "#bd5360", "NE-833": "#af5566",
      "NE-831": "#a8626d", "NE-832": "#bd7378",

      // Northern and Eastern Europe
      DNK: "#9e7d79", NOR: "#736266", SWE: "#6094c7", FIN: "#d4dae4",
      ISL: "#878ca1", "NE-234": "#987673", "NE-304": "#997f83",
      RUS: "#852f3b", UKR: "#557dc3", BLR: "#b2a5c9", MDA: "#ad745f",
      LTU: "#c5be8e", LVA: "#854961", EST: "#6587ab", ROU: "#c2ad67",
      SVN: "#657592", HRV: "#7889ac", BIH: "#85855d", SRB: "#514f73",
      MNE: "#90505b", XKX: "#7873a1", MKD: "#b49163", ALB: "#9a3547",
      BGR: "#66834d", GRC: "#82aec6", CYP: "#a58d65", "NE-N-Cyprus": "#89788c",

      // Middle East and Central Asia
      TUR: "#ae9e80", GEO: "#a4545f", ARM: "#b58061", AZE: "#709996",
      IRN: "#67533f", IRQ: "#b0715d", SYR: "#9a9cc4", LBN: "#56856a",
      ISR: "#859dbf", PSE: "#7e905f", JOR: "#c4908b", SAU: "#c4aa78",
      YEM: "#815349", OMN: "#aa6b4d", ARE: "#977b7a", QAT: "#824653",
      KWT: "#828969", BHR: "#b4696b", KAZ: "#8da7b6", "NE-004": "#749eab",
      "NE-795": "#6b8b7e", "NE-860": "#9d995d", "NE-417": "#ad7269", "NE-762": "#7b7192",

      // South, East and Southeast Asia
      IND: "#a3684d", "NE-586": "#456755", "NE-050": "#698d79", "NE-524": "#9a7088",
      "NE-064": "#c28b5d", "NE-144": "#aa485e", "NE-462": "#659292",
      CHN: "#c5b454", JPN: "#ebc8c2", MNG: "#767956", KOR: "#b8c6b6",
      PRK: "#965364", "NE-158": "#c5a181", "NE-344": "#bf6671", "NE-446": "#447366",
      MMR: "#7a7950", THA: "#52665d", VNM: "#6684b6", KHM: "#ab8263",
      LAO: "#9ba1b6", MYS: "#a04c60", IDN: "#825944", PHL: "#58699a",
      BRN: "#b7a556", TLS: "#8b985f", "NE-702": "#c2676e",

      // North America, Central America and the Caribbean
      USA: "#40699b", CAN: "#b9a3a8", MEX: "#526342", "NE-084": "#a75264",
      "NE-320": "#80a2ab", "NE-340": "#a9b2ba", "NE-222": "#627da9", "NE-558": "#8f8161",
      "NE-188": "#8b6574", "NE-591": "#b67673", "NE-192": "#9d4969", "NE-332": "#726492",
      "NE-214": "#8dabb1", "NE-388": "#739663", "NE-044": "#80a6ae", "NE-630": "#6282a9",
      "NE-060": "#b76d7b", "NE-308": "#a64e64", "NE-028": "#8b655b", "NE-052": "#7482aa",
      "NE-212": "#4f826b", "NE-662": "#76a4b5", "NE-670": "#64895b", "NE-780": "#a04e4e",
      "NE-533": "#bd9366", "NE-531": "#ae8b70", "NE-534": "#bd855f", "NE-663": "#708fc9",
      "NE-652": "#6685c1", "NE-666": "#6984b5", "NE-659": "#658660", "NE-850": "#49688f",
      "NE-660": "#aa616d", "NE-092": "#9a5560", "NE-136": "#ac5360", "NE-500": "#bd6873",
      "NE-796": "#c2787c",

      // South America
      BRA: "#285c43", ARG: "#7884b6", CHL: "#815954", BOL: "#917040",
      PRY: "#629ba3", URY: "#8fb3c1", PER: "#af8179", ECU: "#9f9c71",
      COL: "#c3a057", VEN: "#8a916b", GUY: "#b76772", SUR: "#c79870",
      "NE-238": "#ad5765", "NE-239": "#b8777f",

      // Africa
      EGY: "#c2ab75", "NE-504": "#7c5144", "NE-012": "#bd915f", "NE-788": "#a25353",
      "NE-434": "#9f925c", "NE-732": "#c3ab8d", "NE-478": "#996b51", "NE-466": "#997666",
      "NE-562": "#d0b281", "NE-148": "#8b777c", "NE-729": "#aa7857", "NE-728": "#58668e",
      "NE-231": "#806a82", "NE-232": "#bc9c70", "NE-262": "#799da6", "NE-706": "#78959b",
      "NE-Somaliland": "#69816b", "NE-404": "#b66d72", "NE-800": "#93734e", "NE-834": "#9d8b68",
      "NE-646": "#7d956d", "NE-108": "#9f5965", "NE-180": "#565572", "NE-178": "#658b88",
      "NE-140": "#a37881", "NE-120": "#829052", "NE-226": "#879cb4", "NE-266": "#a69155",
      NGA: "#4d7557", "NE-204": "#a0815b", "NE-768": "#659691", "NE-288": "#987e4e",
      "NE-854": "#925767", "NE-384": "#bc8959", "NE-430": "#815372", "NE-694": "#718fa0",
      "NE-324": "#b4a36d", "NE-624": "#597666", "NE-686": "#a85d61", "NE-270": "#6a8497",
      "NE-132": "#608598", "NE-678": "#7b805d", "NE-024": "#80564e", "NE-894": "#527259",
      "NE-454": "#885c73", "NE-508": "#995d4f", "NE-716": "#a49156", "NE-516": "#b49b9c",
      "NE-072": "#628f9a", ZAF: "#935479", "NE-426": "#829a8f", "NE-748": "#c29475",
      "NE-450": "#d1be80", "NE-174": "#6a917a", "NE-480": "#947587", "NE-690": "#7098af",
      "NE-654": "#9d5669",

      // Oceania and Antarctica
      AUS: "#617451", "NE-554": "#865264", "NE-598": "#958462", "NE-090": "#567661",
      "NE-242": "#79a2b7", "NE-548": "#a48757", "NE-540": "#6983b4", "NE-882": "#9f5363",
      "NE-016": "#5777a3", "NE-776": "#b3635e", "NE-798": "#7ca8b4", "NE-520": "#576e98",
      "NE-296": "#aa7455", "NE-584": "#6589a4", "NE-583": "#7098a7", "NE-585": "#9db1a2",
      "NE-316": "#5276a0", "NE-580": "#576b9d", "NE-581": "#5b79a2", "NE-570": "#ac995f",
      "NE-184": "#796988", "NE-612": "#a34f63", "NE-258": "#6685c1", "NE-876": "#5e7cb0",
      "NE-260": "#687ca0", "NE-010": "#aeb7c5",
    },
    fallbackColors: ["#777c6b", "#456b8d", "#88667b", "#a99b66", "#46674e", "#766f84", "#a07d6d", "#929da5"],
  },
  eu4: {
    id: "eu4", name: "Europa Universalis IV", sea: "#548798", coast: "#bee2d5",
    border: "#4c4b41", region: "#4b4d40", ink: "#172324", halo: "#f1e4b7",
    font: "Cinzel", weight: 500, relief: 0.15,
    colors: {
      // Western and Central Europe
      DEU: "#88979b", FRA: "#254ec1", GBR: "#d53532", IRL: "#57a84b",
      ESP: "#efce25", PRT: "#399450", ITA: "#5baa68", CHE: "#b12c39",
      AUT: "#f1ede1", BEL: "#e2ad41", NLD: "#ed852d", LUX: "#84bddd",
      POL: "#d26080", CZE: "#d5a939", SVK: "#7eafc7", HUN: "#ac5748",
      AND: "#b07d9f", LIE: "#8cb3cd", MCO: "#d95c57", SMR: "#7cc3c8",
      VAT: "#eee3b9", MLT: "#c53e42", "NE-292": "#c25443", "NE-833": "#9678a8",
      "NE-831": "#ab5068", "NE-832": "#d96753",

      // Northern and Eastern Europe
      DNK: "#b33938", NOR: "#83b9d3", SWE: "#246fbb", FIN: "#c7d9e4",
      ISL: "#8bbfd1", "NE-234": "#8b97c2", "NE-304": "#a4c7bf",
      RUS: "#52833d", UKR: "#5095c5", BLR: "#b27ea5", MDA: "#ba9656",
      LTU: "#a43d6d", LVA: "#888eac", EST: "#5cbab0", ROU: "#e3bb4e",
      SVN: "#929357", HRV: "#ce626d", BIH: "#b99a50", SRB: "#657bc1",
      MNE: "#92558b", XKX: "#9875bd", MKD: "#d59464", ALB: "#a73250",
      BGR: "#8eaf53", GRC: "#6b9fcb", CYP: "#d6b86a", "NE-N-Cyprus": "#8bba7e",

      // Middle East and Central Asia
      TUR: "#87cf91", GEO: "#a96051", ARM: "#d7a55e", AZE: "#7294b5",
      IRN: "#337953", IRQ: "#c39b48", SYR: "#7d90c6", LBN: "#58ad8d",
      ISR: "#719cd7", PSE: "#68a559", JOR: "#b86b41", SAU: "#dfc373",
      YEM: "#b84d36", OMN: "#46a69f", ARE: "#b69089", QAT: "#96416a",
      KWT: "#809269", BHR: "#a94d53", KAZ: "#518aaf", "NE-004": "#c33a52",
      "NE-795": "#56bdb7", "NE-860": "#36677d", "NE-417": "#93965b", "NE-762": "#a97083",

      // South, East and Southeast Asia
      IND: "#e69636", "NE-586": "#509858", "NE-050": "#49b0a1", "NE-524": "#b65841",
      "NE-064": "#afd36b", "NE-144": "#c49d45", "NE-462": "#5da4c6",
      CHN: "#d59d7d", JPN: "#b8323b", MNG: "#88a846", KOR: "#394e9d",
      PRK: "#8281ab", "NE-158": "#62b578", "NE-344": "#bf586a", "NE-446": "#4c996a",
      MMR: "#d44935", THA: "#749e36", VNM: "#b63547", KHM: "#318569",
      LAO: "#8674bd", MYS: "#e1ad35", IDN: "#bd4241", PHL: "#799dd2",
      BRN: "#f1dc50", TLS: "#5f9b76", "NE-702": "#517fb0",

      // North America, Central America and the Caribbean
      USA: "#487fc3", CAN: "#d56b66", MEX: "#33866a", "NE-084": "#b774a6",
      "NE-320": "#8aaf55", "NE-340": "#e4bf64", "NE-222": "#769fc2", "NE-558": "#577fbc",
      "NE-188": "#c56853", "NE-591": "#6bb79c", "NE-192": "#d9bd54", "NE-332": "#554b9c",
      "NE-214": "#cb625d", "NE-388": "#71a84b", "NE-044": "#73b9c6", "NE-630": "#94b6d3",
      "NE-060": "#d67c9a", "NE-308": "#c66942", "NE-028": "#b66775", "NE-052": "#7ca7c9",
      "NE-212": "#4c9858", "NE-662": "#70b9d4", "NE-670": "#719447", "NE-780": "#bd4443",
      "NE-533": "#d49b48", "NE-531": "#e0833d", "NE-534": "#ed8d3b", "NE-663": "#3b6bba",
      "NE-652": "#577ccb", "NE-666": "#2f60b1", "NE-659": "#679651", "NE-850": "#5564b2",
      "NE-660": "#c99471", "NE-092": "#965685", "NE-136": "#bb6358", "NE-500": "#c38784",
      "NE-796": "#7ca7b0",

      // South America
      BRA: "#499846", ARG: "#77b4d3", CHL: "#b74c4b", BOL: "#9664a1",
      PRY: "#bc5247", URY: "#6b8cbb", PER: "#d2a146", ECU: "#71994d",
      COL: "#e7cc49", VEN: "#b26459", GUY: "#9267a3", SUR: "#c88246",
      "NE-238": "#c86366", "NE-239": "#8a8fb3",

      // Africa
      EGY: "#c6ad58", "NE-504": "#c66d40", "NE-012": "#478991", "NE-788": "#e58e39",
      "NE-434": "#7fbb8c", "NE-732": "#d9ba79", "NE-478": "#9aa548", "NE-466": "#f1df8c",
      "NE-562": "#3f479d", "NE-148": "#912f59", "NE-729": "#71a749", "NE-728": "#ab7550",
      "NE-231": "#537bba", "NE-232": "#cf8b5b", "NE-262": "#688b68", "NE-706": "#dcc872",
      "NE-Somaliland": "#ba5265", "NE-404": "#509584", "NE-800": "#dfb43e", "NE-834": "#5271b4",
      "NE-646": "#77b779", "NE-108": "#e3ae6a", "NE-180": "#9a65b3", "NE-178": "#e9b959",
      "NE-140": "#448877", "NE-120": "#b36543", "NE-226": "#679e51", "NE-266": "#6b8db1",
      NGA: "#36755d", "NE-204": "#73c5cc", "NE-768": "#b8644b", "NE-288": "#dfb952",
      "NE-854": "#8f5598", "NE-384": "#438cb4", "NE-430": "#c95e54", "NE-694": "#81b289",
      "NE-324": "#be8f4c", "NE-624": "#59986c", "NE-686": "#549bae", "NE-270": "#db9856",
      "NE-132": "#6baf90", "NE-678": "#74a097", "NE-024": "#c29143", "NE-894": "#894849",
      "NE-454": "#69b8aa", "NE-508": "#58a852", "NE-716": "#d8ad3b", "NE-516": "#9e7eac",
      "NE-072": "#c58449", ZAF: "#5e9b85", "NE-426": "#795692", "NE-748": "#c54e47",
      "NE-450": "#d74348", "NE-174": "#748ec5", "NE-480": "#85b364", "NE-690": "#4f96ae",
      "NE-654": "#b9646b",

      // Oceania and Antarctica
      AUS: "#d4a946", "NE-554": "#669874", "NE-598": "#778cc5", "NE-090": "#9d6c9c",
      "NE-242": "#75b4ce", "NE-548": "#82a54d", "NE-540": "#4a7bc4", "NE-882": "#b94f57",
      "NE-016": "#6479b2", "NE-776": "#c45d45", "NE-798": "#7fa991", "NE-520": "#599888",
      "NE-296": "#cca752", "NE-584": "#8c79bd", "NE-583": "#7e93bc", "NE-585": "#c59e5a",
      "NE-316": "#5376b4", "NE-580": "#9f81bc", "NE-581": "#548fc2", "NE-570": "#c9ae62",
      "NE-184": "#5f9975", "NE-612": "#996687", "NE-258": "#718cd4", "NE-876": "#5284b5",
      "NE-260": "#7097ac", "NE-010": "#c0d5db",
    },
    fallbackColors: ["#c5bc8b", "#547bd1", "#dd8dad", "#ebcc55", "#52ac79", "#b795bf", "#bc7d61", "#9db6bb"],
  },
};

export function isMapThemeId(value: unknown): value is MapThemeId {
  return value === "hoi4" || value === "eu4";
}

export function getMapTheme(id: MapThemeId | undefined): MapTheme {
  return MAP_THEMES[id ?? DEFAULT_MAP_THEME];
}

export function setMapTheme(snapshot: EditorSnapshot, id: MapThemeId): EditorSnapshot {
  if ((snapshot.mapTheme ?? DEFAULT_MAP_THEME) === id) return snapshot;
  return { ...snapshot, mapTheme: id };
}

/** Record an explicit pick even when it matches the country's stored default. */
export function setEntityColor(snapshot: EditorSnapshot, entityId: string, color: string): EditorSnapshot {
  const entity = Object.prototype.hasOwnProperty.call(snapshot.entities, entityId) ? snapshot.entities[entityId] : undefined;
  if (!entity || !isHexColor(color) || (entity.color === color && entity.colorIsCustom)) return snapshot;
  return {
    ...snapshot,
    entities: { ...snapshot.entities, [entityId]: { ...entity, color, colorIsCustom: true } },
  };
}

const paletteCache = new WeakMap<MapData, Map<MapThemeId, ReadonlyMap<string, string>>>();

function getDefaultColors(data: MapData, theme: MapTheme): ReadonlyMap<string, string> {
  let themes = paletteCache.get(data);
  if (!themes) {
    themes = new Map();
    paletteCache.set(data, themes);
  }
  const cached = themes.get(theme.id);
  if (cached) return cached;

  const colors = new Map<string, string>();
  for (const country of data.countries) {
    if (country.isCustom) colors.set(country.id, country.color.toLowerCase());
    else if (Object.prototype.hasOwnProperty.call(theme.colors, country.id)) colors.set(country.id, theme.colors[country.id]);
  }
  const remaining = data.countries.filter((country) => !colors.has(country.id)).map((country) => country.id).sort();
  if (remaining.length) assignFallbackColors(data, theme, colors, remaining);
  themes.set(theme.id, colors);
  return colors;
}

function assignFallbackColors(data: MapData, theme: MapTheme, colors: Map<string, string>, remaining: string[]) {
  const neighbors = getCountryNeighbors(data);
  const usedColors = (id: string) => new Set([...neighbors.get(id)!]
    .map((neighbor) => colors.get(neighbor)).filter((color) => color !== undefined));
  while (remaining.length) {
    let nextIndex = 0;
    let saturation = -1;
    let degree = -1;
    remaining.forEach((id, index) => {
      const nextSaturation = usedColors(id).size;
      const nextDegree = neighbors.get(id)!.size;
      if (nextSaturation > saturation || (nextSaturation === saturation && nextDegree > degree)) {
        nextIndex = index;
        saturation = nextSaturation;
        degree = nextDegree;
      }
    });
    const [id] = remaining.splice(nextIndex, 1);
    const used = usedColors(id);
    const preferred = Array.from(id).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % theme.fallbackColors.length;
    const color = Array.from({ length: theme.fallbackColors.length }, (_, offset) =>
      theme.fallbackColors[(preferred + offset) % theme.fallbackColors.length],
    ).find((candidate) => !used.has(candidate));
    if (!color) throw new Error("The map theme cannot separate neighboring countries.");
    colors.set(id, color);
  }
}

/**
 * Derive display colors from the immutable map baseline. Store only user colors
 * in scenario state so a theme switch never overwrites an edit or changes land.
 * `data` is the same canonical data used by createInitialSnapshot.
 */
export function getThemedEntities(data: MapData, snapshot: Pick<EditorSnapshot, "entities" | "mapTheme">): Record<string, CountryEntity> {
  const colors = getDefaultColors(data, getMapTheme(snapshot.mapTheme));
  const baseById = new Map(data.countries.map((country) => [country.id, country]));
  return Object.fromEntries(Object.entries(snapshot.entities).map(([id, entity]) => {
    const base = baseById.get(id);
    const hasExplicitColor = entity.colorIsCustom || !base || entity.color.toLowerCase() !== base.color.toLowerCase();
    const color = colors.get(id);
    if (entity.isCustom || hasExplicitColor || !color || color === entity.color) return [id, entity];
    return [id, { ...entity, color }];
  }));
}

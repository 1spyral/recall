// Rebuild the checked-in data and illustrations. Runtime play uses local files only.
import { readFile, writeFile } from "node:fs/promises";
import {
  geoArea,
  geoAzimuthalEqualArea,
  geoGraticule,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
} from "d3-geo";

const upstream = {
  countries:
    "mledoze/countries/5d15c0ff8c87ef2f1f8e944093522d4b2de2dd5b/countries.json",
  elements:
    "Bowserinator/Periodic-Table-JSON/a4859536499c2cb7ddf2666d8273e4ec98084d0a/PeriodicTableJSON.json",
  map: "nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_50m_admin_0_countries.geojson",
};
async function source(key) {
  if (process.argv[2])
    return JSON.parse(
      await readFile(process.argv[2] + "/" + key + ".json", "utf8"),
    );
  const response = await fetch(
    "https://raw.githubusercontent.com/" + upstream[key],
  );
  if (!response.ok) throw Error("Cannot download " + key);
  return response.json();
}
const [rawCountries, rawElements, map] = await Promise.all(
  Object.keys(upstream).map(source),
);
const aliases = {
  USA: ["US", "USA", "U.S.A.", "America"],
  GBR: ["UK", "Great Britain", "Britain"],
  ARE: ["UAE"],
  CIV: ["Côte d’Ivoire", "Ivory Coast"],
  CPV: ["Cabo Verde"],
  CZE: ["Czech Republic"],
  COD: ["DRC", "DR Congo", "Congo Kinshasa", "Democratic Republic of Congo"],
  COG: ["Congo Brazzaville", "Republic of Congo"],
  PRK: ["DPRK"],
  KOR: ["Republic of Korea"],
  CAF: ["CAR"],
  DOM: ["Dominican Rep"],
  BIH: ["Bosnia", "Bosnia Herzegovina"],
  MKD: ["Macedonia"],
  FSM: ["Federated States of Micronesia"],
  TUR: ["Turkey"],
  SWZ: ["Swaziland"],
  MMR: ["Burma"],
  LAO: ["Lao PDR"],
  PSE: ["State of Palestine"],
  VAT: ["Vatican", "Holy See"],
  RUS: ["Russian Federation"],
  VNM: ["Viet Nam"],
  TWN: ["Republic of China"],
  TLS: ["East Timor"],
  NLD: ["Holland"],
  TTO: ["Trinidad Tobago"],
  ATG: ["Antigua Barbuda"],
  BRN: ["Brunei Darussalam"],
  KNA: ["St Kitts and Nevis", "St Kitts & Nevis"],
  LCA: ["St Lucia"],
  VCT: ["St Vincent and the Grenadines"],
  STP: ["Sao Tome and Principe"],
  GMB: ["The Gambia"],
  BHS: ["The Bahamas"],
  IRN: ["Iran"],
};
const names = {
  COD: "Democratic Republic of the Congo",
  COG: "Republic of the Congo",
  CIV: "Côte d’Ivoire",
};
const countries = rawCountries
  .filter((c) => c.unMember || ["VAT", "PSE", "UNK", "TWN"].includes(c.cca3))
  .map((c) => {
    const region =
      c.region === "Americas"
        ? c.subregion === "South America"
          ? "South America"
          : "North America"
        : c.region;
    return {
      id: c.cca3,
      name: names[c.cca3] ?? c.name.common,
      regions: ["RUS", "TUR"].includes(c.cca3) ? ["Europe", "Asia"] : [region],
      aliases: [
        ...new Set([
          c.name.common,
          c.name.official,
          ...(aliases[c.cca3] ?? []),
        ]),
      ].filter((a) => a !== (names[c.cca3] ?? c.name.common)),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const elements = rawElements.elements
  .filter((e) => e.number <= 118)
  .map((e) => ({
    id: e.symbol,
    name: e.name,
    symbol: e.symbol,
    number: e.number,
    column: e.xpos,
    row: e.ypos,
    category: e.category,
  }));
async function json(file, value, pretty = false) {
  await writeFile(
    file,
    JSON.stringify(value, null, pretty ? 2 : undefined) + "\n",
  );
}
await json("src/data/countries.json", countries, true);
await json("src/data/elements.json", elements, true);
const idMap = { KOS: "UNK", PSX: "PSE", SDS: "SSD", CYN: "CYP", SOL: "SOM" };
const features = map.features
  .filter((f) => f.properties.ADM0_A3 !== "ATA")
  .map((f) => {
    const rawId = f.properties.ADM0_A3;
    const id = idMap[rawId] ?? rawId;
    return {
      ...f,
      id,
      target: countries.find((c) => c.id === id),
      primary: !["SOL", "CYN"].includes(rawId),
      anchor: [f.properties.LABEL_X, f.properties.LABEL_Y],
    };
  });
const regionIncludes = (target, region) =>
  target?.regions.some(
    (name) => name.toLowerCase().replaceAll(" ", "-") === region,
  );

const rounded = (n) => Math.round(n * 10) / 10;
// Regional angles orient the board around the quiz. Bounds exclude remote possessions
// while including the inhabited parts of every target. Longitudes can cross 180°.
const regions = {
  world: null,
  africa: [18, 0, -26, 64, -37, 39],
  asia: [95, 43, 25, 191, -12, 82],
  europe: [45, 57, -26, 68, 33, 80],
  "north-america": [-96, 39, -171, -51, 7, 81],
  "south-america": [-61, -17, -82, -34, -57, 14],
  oceania: [165, -15, 112, 205, -49, 22],
};
const sphere = { type: "Sphere" };
for (const [region, frame] of Object.entries(regions)) {
  const projection = frame
    ? geoAzimuthalEqualArea().rotate([-frame[0], -frame[1]]).clipAngle(100)
    : geoNaturalEarth1();
  if (frame) {
    const [, , west, east, south, north] = frame;
    const points = features
      .filter((f) => regionIncludes(f.target, region))
      .flatMap((f) => {
        const rings =
          f.geometry.type === "Polygon"
            ? [f.geometry.coordinates]
            : f.geometry.coordinates;
        // Fit both transcontinental countries in full, including the
        // far-eastern fragments on the other side of the antimeridian.
        if (
          (region === "europe" || region === "asia") &&
          ["RUS", "TUR"].includes(f.id)
        ) {
          return rings.flatMap(([outer]) => outer);
        }
        return rings.flatMap((r) =>
          r[0].filter(([lon, lat]) => {
            const x = lon < west ? lon + 360 : lon;
            return x >= west && x <= east && lat >= south && lat <= north;
          }),
        );
      });
    projection.fitExtent(
      [
        [35, 24],
        [965, 476],
      ],
      { type: "MultiPoint", coordinates: points },
    );
  } else
    projection.fitExtent(
      [
        [14, 4],
        [986, 496],
      ],
      sphere,
    );
  projection
    .clipExtent([
      [0, 0],
      [1000, 500],
    ])
    .precision(0.3);
  const path = geoPath(projection).digits(1);
  const shapes = features.flatMap((f) => {
    const d = path(f);
    if (!d) return [];
    const eligible =
      !!f.target && (region === "world" || regionIncludes(f.target, region));
    const [x, y] = projection(f.anchor);
    const marker =
      eligible &&
      f.primary &&
      (path.area(f) < 55 || geoArea(f) < 0.000045) &&
      x >= 0 &&
      x <= 1000 &&
      y >= 0 &&
      y <= 500;
    return [
      {
        id: f.id,
        d,
        eligible,
        ...(marker ? { marker: [rounded(x), rounded(y)] } : {}),
      },
    ];
  });
  if (frame) {
    const [longitude, latitude] = frame;
    const coverProjection = geoOrthographic()
      .rotate([-longitude, -latitude])
      .scale(137)
      .translate([210, 151])
      .precision(0.65);
    const coverPath = geoPath(coverProjection).digits(0);
    const land = features
      .map((feature) => {
        const d = coverPath(feature);
        if (!d) return "";
        const eligible = regionIncludes(feature.target, region);
        return `<path d="${d}" fill="${eligible ? "#cbec88" : "#426154"}"/>`;
      })
      .join("");
    const grid = coverPath(geoGraticule().step([20, 15])());
    await writeFile(
      `public/maps/${region}-cover.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 278"><circle cx="210" cy="151" r="137" fill="#263c34" stroke="#a1bf85"/><g stroke="#263e33" stroke-width=".7">${land}</g><path d="${grid}" fill="none" stroke="#9cb689" stroke-width=".7" opacity=".6"/></svg>`,
    );
  }
  await json("public/maps/" + region + ".json", {
    shapes,
    grid: path(geoGraticule().step([15, 15])()),
  });
}
const globe = geoOrthographic()
  .rotate([-9, -23, -12])
  .scale(151)
  .translate([211, 139])
  .precision(0.35);
const globePath = geoPath(globe).digits(1);
const globeArt =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 278"><defs><clipPath id="disc"><circle cx="211" cy="139" r="151"/></clipPath></defs><g clip-path="url(#disc)"><circle cx="211" cy="139" r="151" fill="#263c34"/>' +
  features
    .map(
      (f) =>
        '<path d="' +
        (globePath(f) ?? "") +
        '" fill="#cbec88" stroke="#52664a" stroke-width=".65"/>',
    )
    .join("") +
  '<path d="' +
  globePath(geoGraticule().step([20, 15])()) +
  '" fill="none" stroke="#8ba478" stroke-width=".65" opacity=".7"/></g><circle cx="211" cy="139" r="151" fill="none" stroke="#cbec88" stroke-width=".8"/></svg>';
await writeFile("public/globe.svg", globeArt);

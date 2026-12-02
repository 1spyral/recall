import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const countries = await json("src/data/countries.json"),
  elements = await json("src/data/elements.json");
const ids = new Set(countries.map((c) => c.id));
assert.equal(countries.length, 197);
assert.equal(ids.size, 197);
for (const id of ["TWN", "PSE", "UNK", "VAT"]) assert.ok(ids.has(id));
const continents = [
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
];
assert.deepEqual(
  new Set(countries.flatMap((c) => c.regions)),
  new Set(continents),
);
for (const region of ["World", ...continents]) {
  const slug = region.toLowerCase().replaceAll(" ", "-");
  const { shapes } = await json("public/maps/" + slug + ".json");
  const targets = shapes.filter((s) => s.eligible);
  const expected = countries.filter(
    (c) => region === "World" || c.regions.includes(region),
  );
  assert.deepEqual(
    new Set(targets.map((s) => s.id)),
    new Set(expected.map((c) => c.id)),
    region + " selectable countries",
  );
  if (region === "Europe" || region === "Asia") {
    for (const id of ["RUS", "TUR"]) {
      const parts = shapes.filter((s) => s.id === id);
      assert.equal(parts.length, 1);
      assert.ok(parts[0].eligible);
    }
  }
  assert.ok(targets.every((s) => s.d.startsWith("M") && !s.d.includes("NaN")));
  for (const s of targets.filter((s) => s.marker)) {
    assert.ok(
      s.marker[0] >= 0 &&
        s.marker[0] <= 1000 &&
        s.marker[1] >= 0 &&
        s.marker[1] <= 500,
    );
  }
  if (region === "World" || region === "Europe")
    assert.ok(targets.find((s) => s.id === "VAT")?.marker);
  console.log(region + " · " + expected.length + " selectable countries");
}
assert.equal(elements.length, 118);
assert.equal(new Set(elements.map((e) => e.symbol)).size, 118);
assert.equal(new Set(elements.map((e) => e.name)).size, 118);
assert.equal(
  new Set(elements.map((e) => [e.row, e.column].join(","))).size,
  118,
);
elements.forEach((e, i) => {
  assert.equal(e.number, i + 1);
  assert.equal(e.id, e.symbol);
  assert.ok(e.column >= 1 && e.column <= 18);
});
console.log("118 unique elements, names, symbols and board positions.");

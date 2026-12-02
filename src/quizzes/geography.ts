import type { Quiz } from "./types";
export const regions = [
  "World",
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
];
export const regionSlug = (region: string) =>
  region.toLowerCase().replaceAll(" ", "-");
export const geography: Quiz[] = regions.flatMap((region) =>
  (["type", "click"] as const).map((interaction) => ({
    subject: "Geography",
    format: "country-map",
    region,
    interaction,
    slug: regionSlug(region) + "-" + interaction,
    title: region + " countries",
    mode: interaction === "type" ? "Type names" : "Click map",
  })),
);

import type { Quiz } from "./types";
export const chemistry: Quiz[] = [
  {
    slug: "element-name-to-symbol",
    subject: "Chemistry",
    title: "Periodic table",
    mode: "Name → symbol",
    format: "periodic-table",
    prompt: "name",
    cell: "symbol",
    showNumber: true,
  },
  {
    slug: "element-symbol-to-name",
    subject: "Chemistry",
    title: "Periodic table",
    mode: "Symbol → name",
    format: "periodic-table",
    prompt: "symbol",
    cell: "name",
    showNumber: true,
  },
  {
    slug: "element-family",
    subject: "Chemistry",
    title: "Periodic table",
    mode: "Element families",
    format: "periodic-table",
    cell: "family",
  },
];

import countries from "@/data/countries.json";
import elements from "@/data/elements.json";
import { geography } from "./geography";
import { chemistry } from "./chemistry";
import type { Item, Quiz } from "./types";
export const quizzes = [...geography, ...chemistry];
export function itemsFor(quiz: Quiz): Item[] {
  if (quiz.format === "periodic-table") return elements;
  return quiz.region === "World"
    ? countries
    : countries.filter((c) => c.regions.includes(quiz.region));
}

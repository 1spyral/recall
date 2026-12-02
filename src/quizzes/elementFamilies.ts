import type elements from "@/data/elements.json";

export type Element = (typeof elements)[number];

export const families = {
  alkali: "Alkali metals",
  alkalineEarth: "Alkaline earth metals",
  transition: "Transition metals",
  postTransition: "Post-transition metals",
  metalloid: "Metalloids",
  otherNonmetal: "Other nonmetals",
  halogen: "Halogens",
  nobleGas: "Noble gases",
  lanthanide: "Lanthanides",
  actinide: "Actinides",
} as const;

export type Family = keyof typeof families;

export function familyOf(element: Element): Family {
  if (element.column === 17 && element.row <= 7) return "halogen";
  if (element.column === 18) return "nobleGas";
  if (element.symbol === "Nh") return "postTransition";
  switch (element.category.replace(/^unknown, probably /, "")) {
    case "alkali metal":
      return "alkali";
    case "alkaline earth metal":
      return "alkalineEarth";
    case "transition metal":
      return "transition";
    case "post-transition metal":
      return "postTransition";
    case "metalloid":
      return "metalloid";
    case "diatomic nonmetal":
    case "polyatomic nonmetal":
      return "otherNonmetal";
    case "lanthanide":
      return "lanthanide";
    case "actinide":
      return "actinide";
    default:
      throw new Error("Missing family for " + element.name);
  }
}

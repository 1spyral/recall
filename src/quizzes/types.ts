export type Item = { id: string; name: string };
export type CountryQuiz = {
  format: "country-map";
  region: string;
  interaction: "type" | "click";
};
export type TableQuiz = { format: "periodic-table" } & (
  | {
      cell: "family";
    }
  | {
      prompt: "name" | "symbol";
      cell: "name" | "symbol";
      showNumber: boolean;
    }
);
export type Quiz = {
  slug: string;
  title: string;
  mode: string;
  subject: string;
} & (CountryQuiz | TableQuiz);

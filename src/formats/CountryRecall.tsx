import { useMemo, useState } from "react";
import countries from "@/data/countries.json";
import type { Outcome } from "@/components/history";
import CountryMap from "./CountryMap";
export function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("&", "and")
    .replace(/[^a-z0-9]/g, "");
}
export default function CountryRecall({
  region,
  targets,
  answers,
  accept,
}: {
  region: string;
  targets: string[];
  answers: Record<string, Outcome>;
  accept: (id: string) => void;
}) {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const aliases = useMemo(
    () =>
      countries
        .filter((c) => targets.includes(c.id))
        .flatMap((c) =>
          [c.name, ...c.aliases].map((a) => ({
            key: normalize(a),
            country: c,
          })),
        ),
    [targets],
  );
  function entry(value: string, submit: boolean) {
    setText(value);
    setMessage("");
    const key = normalize(value);
    if (!key) return;
    const match = aliases.find((a) => a.key === key);
    if (!match) {
      if (submit) setMessage("No match in this round. Try another spelling.");
      return;
    }
    if (answers[match.country.id]) {
      if (!submit && aliases.some(a => a.key.length > key.length && a.key.startsWith(key) && !answers[a.country.id])) return;
      setMessage(match.country.name + " is already on the map.");
      setText("");
      return;
    }
    accept(match.country.id);
    setText("");
    setMessage("Added " + match.country.name + ".");
  }
  return (
    <>
      <div className="challenge">
        <label className="prompt-label" htmlFor="country">
          Name a country
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            entry(text, true);
          }}
        >
          <input
            id="country"
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={text}
            onChange={(e) => entry(e.target.value, false)}
            placeholder="Type a country name…"
          />
        </form>
        <div className="feedback" aria-live="polite">
          {message || "Type names in any order to fill in the map."}
        </div>
      </div>
      <CountryMap region={region} answers={answers} />
    </>
  );
}

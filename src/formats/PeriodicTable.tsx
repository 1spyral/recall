import { useState } from "react";
import { families, familyOf, type Family } from "@/quizzes/elementFamilies";
import type { Outcome } from "@/components/history";
import elements from "@/data/elements.json";
import type { TableQuiz } from "@/quizzes/types";
export default function PeriodicTable({
  quiz,
  onPick,
  answers,
  targets,
}: {
  quiz: TableQuiz;
  onPick?: (id: string) => void;
  answers: Record<string, Outcome>;
  targets: string[];
}) {
  const [hoveredFamily, setHoveredFamily] = useState<Family | null>(null);
  const familyMode = quiz.cell === "family";
  const activeFamilies = new Map<Family, boolean>();
  if (familyMode) {
    const targetIds = new Set(targets);
    for (const element of elements) {
      if (!targetIds.has(element.id)) continue;
      const family = familyOf(element);
      activeFamilies.set(
        family,
        !!activeFamilies.get(family) || !answers[element.id],
      );
    }
  }
  const canPickFamily = (family: Family) =>
    !!onPick && activeFamilies.get(family) !== false;
  return (
    <div className="table-board">
      {familyMode && (
        <div
          className="family-legend"
          aria-label="Element families"
          role="group"
        >
          {(Object.keys(families) as Family[]).map((family) => (
            <button
              key={family}
              className={
                hoveredFamily === family
                  ? "family-choice family-hover"
                  : "family-choice"
              }
              data-family={family}
              disabled={!canPickFamily(family)}
              onClick={() => onPick?.(family)}
              onMouseEnter={() => setHoveredFamily(family)}
              onMouseLeave={() => setHoveredFamily(null)}
              onFocus={() => setHoveredFamily(family)}
              onBlur={() => setHoveredFamily(null)}
            >
              <i aria-hidden="true" />
              {families[family]}
            </button>
          ))}
        </div>
      )}
      <div
        className="table-scroll"
        tabIndex={0}
        aria-label="Scrollable periodic table"
      >
        <div className={"periodic " + quiz.cell}>
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={"g" + i}
              className="group-num"
              style={{ gridColumn: i + 1, gridRow: 1 }}
            >
              {i + 1}
            </span>
          ))}
          {elements.map((e) => {
            const status = answers[e.id]?.status;
            const feedback =
              status === "correct" ? "reveal" : status ? "wrong" : "";
            const position = { gridColumn: e.column, gridRow: e.row + 1 };
            if (quiz.cell === "family") {
              const family = familyOf(e);
              const enabled = canPickFamily(family);
              return (
                <div
                  key={e.id}
                  aria-hidden="true"
                  data-element={e.id}
                  data-family={family}
                  data-available={enabled}
                  className={`element family-cell ${feedback} ${enabled && hoveredFamily === family ? "family-hover" : ""}`}
                  style={position}
                  onMouseEnter={() => setHoveredFamily(enabled ? family : null)}
                  onMouseLeave={() => setHoveredFamily(null)}
                  onClick={enabled ? () => onPick?.(family) : undefined}
                  title={
                    status ? e.name + " (" + e.symbol + ")" : families[family]
                  }
                >
                  {status && <strong>{e.symbol}</strong>}
                </div>
              );
            }
            return (
              <button
                key={e.id}
                data-element={e.id}
                disabled={!onPick || !!answers[e.id]}
                aria-label={String(e[quiz.cell])}
                className={"element " + feedback}
                style={position}
                onMouseDown={(event) => {
                  if (event.button === 0) event.preventDefault();
                }}
                onClick={() => onPick?.(e.id)}
              >
                {quiz.showNumber && <small>{e.number}</small>}
                <strong>{e[quiz.cell]}</strong>
              </button>
            );
          })}
          {[
            ["57–71", 7],
            ["89–103", 8],
          ].map(([label, row]) => (
            <span
              className="series"
              key={label}
              style={{ gridRow: row, gridColumn: 3 }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="board-caption">
        <span>Periodic table</span>
        <span>118 elements</span>
      </div>
    </div>
  );
}

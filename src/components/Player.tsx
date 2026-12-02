"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { itemsFor } from "@/quizzes";
import type { Quiz } from "@/quizzes/types";
import {
  history,
  progress,
  save,
  score,
  shuffled,
  type Outcome,
  type Result,
} from "./history";
import { Icon } from "./Icons";
import CountryMap from "@/formats/CountryMap";
import CountryRecall from "@/formats/CountryRecall";
import PeriodicTable from "@/formats/PeriodicTable";
import elements from "@/data/elements.json";
import { families, familyOf, type Family } from "@/quizzes/elementFamilies";

type Round = {
  id: string;
  targets: string[];
  retry: boolean;
  answers: Record<string, Outcome>;
};
function newRound(ids: string[], retry: boolean): Round {
  return {
    id: crypto.randomUUID(),
    targets: shuffled(ids),
    retry,
    answers: {},
  };
}

export default function Player({ quiz }: { quiz: Quiz }) {
  const [round, setRound] = useState<Round | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<string | null>(null);
  const [stored, setStored] = useState(true);
  const items = itemsFor(quiz);
  const labels = new Map(items.map((i) => [i.id, i.name]));
  const familyMode = quiz.format === "periodic-table" && quiz.cell === "family";
  const typing = quiz.format === "country-map" && quiz.interaction === "type";
  useEffect(() => {
    function load() {
      const all = history(),
        params = new URLSearchParams(window.location.search);
      const review = all.find(
        (r) => r.id === params.get("review") && r.slug === quiz.slug,
      );
      setFeedbackTarget(null);
      setResult(review ?? null);
      if (review) {
        setRound(null);
        return;
      }
      const ids = itemsFor(quiz).map((i) => i.id);
      const subset = params.has("retry")
        ? progress(all, quiz.slug).misses.filter((id) => ids.includes(id))
        : [];
      setRound(newRound(subset.length ? subset : ids, subset.length > 0));
    }
    load();
    window.addEventListener("popstate", load);
    return () => window.removeEventListener("popstate", load);
  }, [quiz]);
  function start(ids: string[], retry: boolean) {
    setResult(null);
    setFeedbackTarget(null);
    setRound(newRound(ids, retry));
    window.history.replaceState(
      null,
      "",
      "/quiz/" + quiz.slug + (retry ? "?retry=1" : ""),
    );
    window.scrollTo(0, 0);
  }
  function finish(active: Round) {
    const completed = { ...active, slug: quiz.slug, ended: Date.now() };
    setStored(save(completed));
    setResult(completed);
    setRound(null);
    setFeedbackTarget(null);
    window.history.replaceState(
      null,
      "",
      "/quiz/" + quiz.slug + "?review=" + active.id,
    );
    window.scrollTo(0, 0);
  }
  function accept(id: string) {
    if (!round || round.answers[id]) return;
    const next = {
      ...round,
      answers: { ...round.answers, [id]: { status: "correct" as const } },
    };
    if (Object.keys(next.answers).length === next.targets.length) finish(next);
    else setRound(next);
  }
  const answered = round ? Object.keys(round.answers).length : 0;
  const current = round?.targets[answered];
  const element =
    quiz.format === "periodic-table"
      ? elements.find((e) => e.id === current)
      : undefined;
  function pick(choice?: string) {
    if (!round || !current || round.answers[choice ?? ""]) return;
    const expected = familyMode && element ? familyOf(element) : current;
    const answer: Outcome =
      choice === undefined
        ? { status: "skipped" }
        : { status: choice === expected ? "correct" : "wrong", choice };
    const next = { ...round, answers: { ...round.answers, [current]: answer } };
    setFeedbackTarget(current);
    if (Object.keys(next.answers).length === next.targets.length) finish(next);
    else setRound(next);
  }
  function answerText(id: string) {
    if (familyMode && Object.hasOwn(families, id))
      return families[id as Family];
    if (quiz.format === "periodic-table") {
      const e = elements.find((e) => e.id === id);
      if (e)
        return (
          e.name +
          " (" +
          e.symbol +
          ")" +
          (familyMode ? " · " + families[familyOf(e)] : "")
        );
    }
    return labels.get(id) ?? id;
  }
  const outcome = feedbackTarget && round?.answers[feedbackTarget];
  const prompt =
    quiz.format === "periodic-table"
      ? quiz.cell === "family"
        ? element && element.name + " (" + element.symbol + ")"
        : element?.[quiz.prompt]
      : labels.get(current ?? "");
  return (
    <main className="container game">
      <Link className="back" href={"/topics/" + quiz.subject.toLowerCase()}>
        <Icon name="back" size={14} />
        {quiz.subject}
      </Link>
      <div className="game-heading">
        <div>
          <span className="kicker">
            <Icon
              name={quiz.format === "country-map" ? "globe" : "atom"}
              size={15}
            />
            {quiz.subject} <span> / </span> {quiz.mode}
          </span>
          <h1>{quiz.title}</h1>
        </div>
        {round && (
          <button className="secondary" onClick={() => finish(round)}>
            Finish round
          </button>
        )}
      </div>
      {result ? (
        <>
          <div className="result-panel">
            <div className="kicker">
              {result.retry ? "Missed-item review" : "Full round"} complete
            </div>
            <h2>
              {score(result)} <span>/ {result.targets.length}</span>
            </h2>
            <p>
              {score(result) === result.targets.length
                ? "Every answer correct."
                : result.targets.length - score(result) + " items to review."}
            </p>
            <div className="result-actions">
              {score(result) < result.targets.length && (
                <button
                  className="primary"
                  onClick={() =>
                    start(
                      result.targets.filter(
                        (id) =>
                          result.answers[id]?.status !== "correct" &&
                          labels.has(id),
                      ),
                      true,
                    )
                  }
                >
                  Retry missed
                </button>
              )}
              <button
                className="secondary"
                onClick={() =>
                  start(
                    items.map((i) => i.id),
                    false,
                  )
                }
              >
                Play full quiz
              </button>
            </div>
            {!stored && (
              <p role="status">
                Browser storage is unavailable. This result is saved for this
                visit.
              </p>
            )}
          </div>
          {(["wrong", "skipped", "unanswered"] as const).map((status) => {
            const group = result.targets.filter(
              (id) => (result.answers[id]?.status ?? "unanswered") === status,
            );
            return (
              group.length > 0 && (
                <section className="review-group" key={status}>
                  <h2>
                    {
                      {
                        wrong: "Incorrect",
                        skipped: "Skipped",
                        unanswered: "Unanswered",
                      }[status]
                    }{" "}
                    <small>{group.length}</small>
                  </h2>
                  <ul>
                    {group.map((id) => (
                      <li key={id}>
                        {answerText(id)}
                        {result.answers[id]?.choice && (
                          <small>
                            Selected {answerText(result.answers[id].choice!)}
                          </small>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )
            );
          })}
        </>
      ) : round ? (
        <>
          <div className="score-line">
            <span>{round.retry ? "Missed-item practice" : "Full round"}</span>
            <strong>
              {score({ ...round, slug: quiz.slug, ended: 0 })} /{" "}
              {round.targets.length} correct
            </strong>
          </div>
          <div className="meter">
            <i
              style={{ width: (100 * answered) / round.targets.length + "%" }}
            />
          </div>
          {typing && quiz.format === "country-map" ? (
            <CountryRecall
              key={round.id}
              region={quiz.region}
              targets={round.targets}
              answers={round.answers}
              accept={accept}
            />
          ) : (
            <>
              <div className="challenge prompt-line">
                <div>
                  <span className="prompt-label">
                    {quiz.format === "country-map"
                      ? "Find the country"
                      : quiz.cell === "family"
                        ? "Select the family for"
                        : quiz.cell === "symbol"
                          ? "Select the symbol for"
                          : "Select the element named by"}{" "}
                    · {Math.min(answered + 1, round.targets.length)} of{" "}
                    {round.targets.length}
                  </span>
                  <h2 data-prompt>{prompt}</h2>
                  <div className="feedback" aria-live="polite">
                    {feedbackTarget && outcome
                      ? outcome.status === "correct"
                        ? "Correct · " + answerText(feedbackTarget)
                        : outcome.status === "skipped"
                          ? "Skipped · " + answerText(feedbackTarget)
                          : "Missed · " + answerText(feedbackTarget)
                      : "Choose your answer on the " +
                        (quiz.format === "country-map" ? "map." : "table.")}
                  </div>
                </div>
                <button className="secondary" onClick={() => pick()}>
                  Skip
                </button>
              </div>
              {quiz.format === "periodic-table" ? (
                <PeriodicTable
                  targets={round.targets}
                  quiz={quiz}
                  onPick={pick}
                  answers={round.answers}
                />
              ) : (
                <CountryMap
                  region={quiz.region}
                  answers={round.answers}
                  onPick={pick}
                />
              )}
            </>
          )}
        </>
      ) : (
        <p>Opening round…</p>
      )}
    </main>
  );
}

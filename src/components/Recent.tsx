"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { history, progress, score, type Result } from "./history";
import { quizzes } from "@/quizzes";
import { Icon } from "./Icons";
export default function Recent({ full = false }: { full?: boolean }) {
  const [rounds, setRounds] = useState<Result[]>([]);
  useEffect(() => {
    const update = () => setRounds(history());
    update();
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);
  const known = rounds
    .filter((r) => quizzes.some((q) => q.slug === r.slug))
    .sort((a, b) => b.ended - a.ended);
  const rows = full ? known : known.slice(0, 3);
  return (
    <section className="recent">
      {full && known.length > 0 && (
        <div className="progress-list">
          {quizzes
            .filter((q) => known.some((r) => r.slug === q.slug))
            .map((q) => {
              const p = progress(rounds, q.slug);
              return (
                <div className="progress-item" key={q.slug}>
                  <div>
                    <strong>{q.title}</strong>
                    <small>
                      {q.mode} · Best full round{" "}
                      {p.best
                        ? score(p.best) + "/" + p.best.targets.length
                        : "—"}
                    </small>
                  </div>
                  {p.misses.length > 0 ? (
                    <Link
                      className="secondary"
                      href={"/quiz/" + q.slug + "?retry=1"}
                    >
                      Retry missed ({p.misses.length})
                    </Link>
                  ) : (
                    <Link className="secondary" href={"/quiz/" + q.slug}>
                      Practice again
                    </Link>
                  )}
                </div>
              );
            })}
        </div>
      )}
      <div className="section-heading">
        <h2>{full ? "Round history" : "Recent practice"}</h2>
        {!full && known.length > 0 && (
          <Link href="/progress">View progress</Link>
        )}
      </div>
      {rows.length === 0 ? (
        <div className="empty-history">
          <span className="history-icon">
            <Icon name="clock" size={23} />
          </span>
          <div>
            <strong>No rounds yet</strong>
            <p>
              Finish a quiz to see your score and revisit missed answers here.
            </p>
          </div>
        </div>
      ) : (
        <div className="history-list">
          {rows.map((r) => {
            const q = quizzes.find((q) => q.slug === r.slug)!;
            return (
              <Link key={r.id} href={"/quiz/" + q.slug + "?review=" + r.id}>
                <Icon name={q.format === "country-map" ? "globe" : "atom"} />
                <div>
                  <strong>{q.title}</strong>
                  <small>
                    {q.mode} · {r.retry ? "Missed items" : "Full round"} ·{" "}
                    {new Date(r.ended).toLocaleDateString()}
                  </small>
                </div>
                <b>
                  {score(r)} / {r.targets.length}
                </b>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

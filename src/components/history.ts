export type Outcome = {
  status: "correct" | "wrong" | "skipped";
  choice?: string;
};
export type Result = {
  id: string;
  slug: string;
  ended: number;
  retry: boolean;
  targets: string[];
  answers: Record<string, Outcome>;
};
const prefix = "recall.round.v1.";
const fallback = new Map<string, Result>();
export function history(): Result[] {
  const all = new Map(fallback);
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      try {
        const value = JSON.parse(localStorage.getItem(key) || "null");
        if (
          value &&
          typeof value.id === "string" &&
          typeof value.slug === "string" &&
          Array.isArray(value.targets) &&
          value.answers &&
          Number.isFinite(value.ended)
        )
          all.set(value.id, value);
      } catch {
        /* An unreadable individual round does not hide other rounds. */
      }
    }
  } catch {
    /* Storage may be unavailable in a restricted browser. */
  }
  return [...all.values()].sort(
    (a, b) => a.ended - b.ended || a.id.localeCompare(b.id),
  );
}
export function save(result: Result) {
  fallback.set(result.id, result);
  try {
    localStorage.setItem(prefix + result.id, JSON.stringify(result));
    return true;
  } catch {
    return false;
  }
}
export function score(result: Result) {
  return result.targets.filter((id) => result.answers[id]?.status === "correct")
    .length;
}
export function progress(rounds: Result[], slug: string) {
  const misses = new Set<string>();
  let best: Result | undefined;
  for (const round of rounds.filter((r) => r.slug === slug)) {
    if (!round.retry) {
      misses.clear();
      if (
        !best ||
        score(round) / round.targets.length > score(best) / best.targets.length
      )
        best = round;
    }
    for (const id of round.targets) {
      if (round.answers[id]?.status === "correct") misses.delete(id);
      else misses.add(id);
    }
  }
  return { best, misses: [...misses] };
}
export function shuffled<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

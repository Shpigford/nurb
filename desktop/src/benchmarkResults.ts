export type Picks = [string, string][];
export type Challenge = {
  id: string;
  title: string;
  prompt: string;
  state: string;
  started: number;
  elapsed: number;
  checks: Record<string, boolean>;
  actual: Picks;
  preview: { light: string; dark: string } | null;
  error: string | null;
};
type Run = { id: string; suite: string; agent: string; requested: Picks; version: string };
export type Report = Run & {
  running: boolean;
  cases: Challenge[];
  saveError: string | null;
  submissionError: string | null;
};
export type Summary = Run & {
  started: number;
  actual: Picks[];
  passed: number;
  ids: string[];
  total: number;
  complete: boolean;
};

export function picks(rows: Picks) {
  return rows.filter(([, value]) => value !== "default")
    .map(([name, value]) => name === "fast" ? (value === "on" ? "Fast" : null) : value)
    .filter(Boolean).join(" · ") || "Agent default";
}

export function settings(run: Report | Summary) {
  const actual = "cases" in run ? run.cases.map((c) => c.actual) : run.actual;
  const reported = new Set(actual.filter((a) => a.length).map(picks));
  return [...reported].join(" / ") || picks(run.requested);
}

export function tally(cases: Pick<Challenge, "state">[]) {
  const passed = cases.filter((c) => c.state === "passed").length;
  const scored = passed + cases.filter((c) => c.state === "failed").length;
  return { passed, scored, complete: scored > 0 && scored === cases.length };
}

type Comparison = Pick<Report, "id" | "suite" | "running"> & { cases: Pick<Challenge, "id" | "state">[] };
export function comparable(a: Comparison, b: Comparison) {
  return a.id !== b.id && !a.running && !b.running && a.suite === b.suite
    && tally(a.cases).complete && tally(b.cases).complete && a.cases.length === b.cases.length
    && a.cases.every((c) => b.cases.some((other) => other.id === c.id));
}

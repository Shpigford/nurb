import type { ConfigRow } from "./useModelPicker";

export type Coverage = { agent: string; model: string; effort: string | null; runs: number };
export type Catalog = Record<string, ConfigRow[]>;
export type Target = { agent: string; model: string; effort: string | null };

export function choices(rows: ConfigRow[], category: string) {
  const concrete = (name: string) => !/^(auto|automatic|default|unknown|agent default|from chat|chat settings)$/i.test(name.trim());
  return rows.find((row) => row.category === category)?.options.filter(({ value, name }) =>
    concrete(value) && concrete(name) && /^[a-z0-9][a-z0-9._:+/-]{0,95}$/i.test(value)
      && !value.includes("//") && !value.includes("..") && (category !== "thought_level" || value.length <= 24)) ?? [];
}

// Claude's picker uses family aliases, but its completed runs report versioned IDs.
function family(agent: string, model: string) {
  const id = model.toLowerCase();
  return agent === "claude" ? /^claude-(opus|sonnet|fable)(?:-|$)/.exec(id)?.[1] ?? id : id;
}

export function counts(rows: Coverage[], agent: string, model: string, effort?: string | null) {
  const id = family(agent, model);
  return rows.reduce((sum, row) => row.agent === agent && family(agent, row.model) === id
    && (!effort || row.effort === effort) ? sum + row.runs : sum, 0);
}

// One stable draw per setup. Always choosing the first tie would send everyone
// to the same model when a suite is new.
function least<T>(items: T[], runs: (item: T) => number, draw: number): T | undefined {
  const scores = items.map(runs);
  const min = Math.min(...scores);
  const tied = items.filter((_, i) => scores[i] === min);
  return tied[Math.floor(draw * tied.length)];
}

export function recommend(catalog: Catalog, rows: Coverage[], draw: number) {
  const models = Object.entries(catalog).flatMap(([agent, options]) =>
    choices(options, "model").map(({ value }) => ({ agent, model: value })));
  return least(models, ({ agent, model }) => counts(rows, agent, model), draw);
}

export function thinking(rows: Coverage[], agent: string, model: string, levels: string[], draw: number) {
  return least(levels, (effort) => counts(rows, agent, model, effort), draw) ?? null;
}

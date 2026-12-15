import type { ConfigRow } from "./useModelPicker";

export type Coverage = { agent: string; model: string; effort: string | null; attempts: number; counts: Record<string, number>; community: boolean };
export type Catalog = Record<string, ConfigRow[]>;
export type Target = { agent: string; model: string; effort: string | null };

export function choices(rows: ConfigRow[], category: string) {
  const concrete = (name: string) => !/^(auto|automatic|default|unknown|agent default|from chat|chat settings)$/i.test(name.trim());
  return rows.find((row) => row.category === category)?.options.filter(({ value, name }) =>
    concrete(value) && concrete(name) && /^[a-z0-9][a-z0-9._:+/-]{0,95}$/i.test(value)
      && !value.includes("//") && !value.includes("..") && (category !== "thought_level" || value.length <= 24)) ?? [];
}

// ChatGPT advertises versioned IDs, not aliases. Keep the exact ID as the
// option value so a new generation gets its own counts and thinking menu.
export function modelsFor(agent: string, rows: ConfigRow[]) {
  const models = choices(rows, "model");
  if (agent !== "codex") return models;

  const families = new Map<string, { version: string; option: typeof models[number] }>();
  for (const option of models) {
    const match = /^gpt-(\d+(?:\.\d+)*)-([a-z][a-z0-9-]*)$/i.exec(option.value);
    if (!match) {
      families.set(option.value, { version: "", option });
      continue;
    }
    const [, version, family] = match;
    const key = `gpt-*/${family.toLowerCase()}`;
    const previous = families.get(key);
    if (previous && version.localeCompare(previous.version, "en", { numeric: true }) <= 0) continue;
    const label = option.name.replace(/^(?:GPT[- ])?\d+(?:\.\d+)*[- ]/i, "");
    families.set(key, { version, option: { ...option, name: `${label} (${version})` } });
  }
  return Array.from(families.values(), ({ option }) => option);
}

// Claude's picker uses family aliases, but its completed runs report versioned IDs.
function family(agent: string, model: string) {
  const id = model.toLowerCase();
  return agent === "claude" ? /^claude-(opus|sonnet|fable)(?:-|$)/.exec(id)?.[1] ?? id : id;
}

export function counts(rows: Coverage[], agent: string, model: string, effort?: string | null) {
  const id = family(agent, model);
  return rows.reduce((sum, row) => row.agent === agent && family(agent, row.model) === id
    && (!effort || row.effort === effort) ? sum + row.attempts : sum, 0);
}

// One stable draw per setup. Always choosing the first tie would send everyone
// to the same model when a model is new.
function least<T>(items: T[], runs: (item: T) => number, draw: number): T | undefined {
  const scores = items.map(runs);
  const min = Math.min(...scores);
  const tied = items.filter((_, i) => scores[i] === min);
  return tied[Math.floor(draw * tied.length)];
}

export function recommend(catalog: Catalog, rows: Coverage[], draw: number) {
  const models = Object.entries(catalog).flatMap(([agent, options]) =>
    modelsFor(agent, options).map(({ value }) => ({ agent, model: value })));
  return least(models, ({ agent, model }) => counts(rows, agent, model), draw);
}

export function thinking(rows: Coverage[], agent: string, model: string, levels: string[], draw: number) {
  return least(levels, (effort) => counts(rows, agent, model, effort), draw) ?? null;
}

// Prefer gaps on the community board. The runner already mixed the parts,
// so ties keep a variety of challenges even on the shortest run.
export function planParts<T extends { id: string }>(cases: T[], rows: Coverage[], target: Target, turns: number) {
  const { agent, model, effort } = target;
  const matches = rows.filter((r) => r.community && r.agent === agent &&
    family(agent, r.model) === family(agent, model) && (!effort || r.effort === effort));
  const count = (part: T) => matches.reduce((sum, row) => sum + (row.counts[part.id] ?? 0), 0);
  return [...cases].sort((a, b) => count(a) - count(b)).slice(0, turns);
}

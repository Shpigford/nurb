import { models, versions } from "../../../study/public/models.mjs";

export type Score = { wins: number; seen: number; rate: number; histories: number };
export type Scores = Record<string, Score>;
type Group = { models: Scores; configs: Scores; direct: Scores; within: Scores };
type Results = { insights: Record<string, Group>; versions: Record<string, string> };
export type Community = Results & {
  total: number;
  updated: number;
  objects: Record<string, { title: string }>;
};
export type Profile = Results & {
  count: number;
  favorites: { id: string; title: string; name: string; wins: number }[];
};
export type Choice = "A" | "B" | "skip" | "neither";
export type Card = { a: string; b: string; title: string; prompt: string; views: string[] };
export type Hand = { ticket: string; votes: Choice[]; total: number; cards: Card[] };

export const percent = (rate: number) => Math.round(rate * 100) + "%";
export const goal = (count: number) => [12, 25, 50].find((n) => n > count);
export function reachedGoal(previous: number, current: number) {
  const next = goal(previous);
  return next !== undefined && current >= next;
}
export const provider: Record<string, string> = {
  gpt: "codex", sol: "codex", sonnet56: "claude", opus56: "claude", fable: "claude",
  antigravity: "antigravity", grok: "grok",
};

// A moving alias such as "opus" or "default" cannot inherit a version's votes.
export function modelKey(agent: string, value: string) {
  return Object.keys(versions).find((key) => provider[key] === agent && versions[key] === value);
}

// Claude resolves these picker choices against the user's plan. Offer the
// family for new chats without promising the version that won the study.
const claudeAliases: Record<string, string> = { sonnet56: "sonnet", opus56: "opus", fable: "fable" };

// Only the model menu can show a study result beside an alias. Name the
// tested version there and keep thinking advice tied to exact IDs.
export function pickerStudy(agent: string, value: string) {
  const exact = modelKey(agent, value);
  if (exact) return { key: exact };
  if (agent !== "claude") return;
  const key = Object.keys(claudeAliases).find(k => claudeAliases[k] === value);
  if (key) return { key, tested: models[key].replace("Claude ", "") };
}

export function favoriteChoice(model: string, options: { value: string; name: string }[]) {
  const value = versions[model];
  if (options.some(option => option.value === value)) return { value, name: models[model] };
  const alias = options.find(option => option.value === claudeAliases[model]);
  if (alias) return { value: alias.value, name: "Claude " + alias.name };
}

export function sameRoster(data: Results) {
  return Object.keys(data?.versions ?? {}).length === Object.keys(models).length &&
    Object.keys(models).every((key) => data.versions?.[key] === versions[key]);
}

export function compatible(data: Community | Profile, key: "results" | "profile") {
  if (!sameRoster(data) || !data.insights) return false;
  if (key === "profile") {
    if (!("count" in data && data.count >= 12 && data.insights.all && Array.isArray(data.favorites))) return false;
  } else if (!("objects" in data && data.objects?.all && Number.isFinite(data.updated))) return false;
  return Object.values(data.insights).every(group =>
    group?.models && group.configs && group.within && group.direct);
}

export function ranked(scores: Scores = {}) {
  return Object.entries(scores).sort(([, a], [, b]) => b.rate - a.rate || b.seen - a.seen);
}

// These are display thresholds, not statistical confidence intervals. A credible
// runner-up too close to the leader suppresses both the badge and the advice.
export function personalFavorite(profile: Profile | undefined, count: number) {
  if (!profile || profile.count !== count || count < 50) return;
  const [first, next] = ranked(profile.insights.all.models).filter(([, score]) => score.seen >= 2);
  if (!first || !next) return;
  const [key, score] = first;
  if (score.seen < 5 || score.rate < .6 || score.rate - next[1].rate < .1 - 1e-9) return;
  return key;
}

export function leader(scores?: Scores, kind: "community" | "default" = "community") {
  const [first, next] = ranked(scores).filter(([, score]) => score.histories >= 5);
  if (!first || !next) return;
  const [key, score] = first;
  if (score.histories < (kind === "default" ? 200 : 20) || score.seen < 50) return;
  if (score.rate < .55 || score.rate - next[1].rate < .05 - 1e-9) return;
  return key;
}

export function onboardingResult(agent: string, scores?: Scores) {
  const best = ranked(scores).find(([key, s]) => provider[key] === agent && s.histories >= 5);
  if (!best) return;
  const [key, score] = best;
  const result = models[key] + " · " + percent(score.rate) + " blind wins";
  return key === leader(scores) ? "Community favorite · " + result : result + " · " + score.seen + " picks";
}

export function effortLeader(within: Scores | undefined, key: string) {
  const direct = Object.entries(within ?? {}).filter(([combo]) => combo.startsWith(key + ":"));
  return leader(Object.fromEntries(direct))?.split(":")[1];
}

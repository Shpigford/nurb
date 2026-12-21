import { strict as assert } from "node:assert";
import test from "node:test";
import { compatible, effortLeader, favoriteChoice, goal, leader, modelKey, onboardingResult, personalFavorite, pickerStudy, reachedGoal, sameRoster } from "../src/study/evidence.ts";
import { versions } from "../../study/public/models.mjs";

function score(rate: number, histories = 20, seen = 60) {
  return { rate, wins: Math.round(rate * seen), histories, seen };
}

test("study model identity requires the exact model and provider", () => {
  assert.equal(modelKey("codex", "gpt-6.3-astra"), "gpt");
  assert.equal(modelKey("codex", "gpt-6.2-astra"), undefined);
  assert.equal(modelKey("claude", "opus"), undefined);
  assert.equal(modelKey("own", "gpt-6.3-astra"), undefined);
  assert.ok(sameRoster({ insights: {}, versions }));
  assert.ok(!sameRoster({ insights: {}, versions: { ...versions, gpt: "gpt-next" } }));
});

test("new chats can use Claude picker aliases without attributing votes to them", () => {
  const options = ["Default", "Fable", "Opus", "Sonnet"].map(name => ({ value: name.toLowerCase(), name }));
  assert.deepEqual(favoriteChoice("opus56", options), { value: "opus", name: "Claude Opus" });
  assert.deepEqual(favoriteChoice("sonnet56", options), { value: "sonnet", name: "Claude Sonnet" });
  assert.deepEqual(favoriteChoice("fable", options), { value: "fable", name: "Claude Fable" });
  assert.equal(favoriteChoice("opus56", options.slice(0, 2)), undefined);
  assert.equal(favoriteChoice("gpt", options), undefined);
  assert.deepEqual(favoriteChoice("opus56", [...options, { value: versions.opus56, name: "Opus" }]),
    { value: versions.opus56, name: "Claude Opus 5.6" });
});

test("picker identifies the tested Claude version without treating aliases as exact IDs", () => {
  assert.deepEqual(pickerStudy("claude", "opus"), { key: "opus56", tested: "Opus 5.6" });
  assert.deepEqual(pickerStudy("claude", "sonnet"), { key: "sonnet56", tested: "Sonnet 5.6" });
  assert.deepEqual(pickerStudy("claude", "claude-opus-5-6"), { key: "opus56" });
  assert.equal(pickerStudy("claude", "claude-opus-5-5"), undefined);
  assert.deepEqual(pickerStudy("claude", "fable"), { key: "fable", tested: "Fable 5.2" });
  assert.deepEqual(pickerStudy("codex", versions.gpt), { key: "gpt" });
  assert.equal(pickerStudy("own", "opus"), undefined);
  assert.equal(pickerStudy("claude", "default"), undefined);
  assert.equal(pickerStudy("claude", "claude-opus-5"), undefined);
});

test("onboarding features the current community leader without changing the sign-in threshold", () => {
  const scores = { gpt: score(.71, 64, 354), antigravity: score(.61), opus56: score(.53), fable: score(.48) };
  assert.equal(onboardingResult("codex", scores), "Community favorite · GPT-6.3 Astra · 71% blind wins");
  assert.equal(leader(scores, "default"), undefined);
  assert.equal(onboardingResult("claude", scores), "Claude Opus 5.6 · 53% blind wins · 60 picks");
  assert.doesNotMatch(onboardingResult("codex", { ...scores, opus56: score(.70) })!, /favorite/);
  assert.match(onboardingResult("claude", { ...scores, opus56: score(.80) })!, /^Community favorite/);
  assert.equal(onboardingResult("codex"), undefined);
});

test("badge requires a lead with enough histories and comparisons", () => {
  const other = score(.56);
  assert.equal(leader({ other, gpt: score(.59) }), undefined);
  assert.equal(leader({ other, gpt: score(.8, 9, 300) }), undefined);
  assert.equal(leader({ other, gpt: score(.8, 25, 30) }), undefined);
  assert.equal(leader({ other, gpt: score(.61) }), "gpt");
  assert.equal(leader({ other, gpt: score(.8, 199, 500) }, "default"), undefined);
  assert.equal(leader({ other, gpt: score(.8, 200, 500) }, "default"), "gpt");
});

test("a personal favorite needs 50 current picks, repeated exposure and a clear lead", () => {
  function favorite(count: number, sol = score(.8, 1, 5), current = count) {
    const all = { models: { other: score(.6, 1, 5), sol }, configs: {}, direct: {}, within: {} };
    return personalFavorite({ count, insights: { all }, versions, favorites: [] }, current);
  }
  for (const n of [12, 25, 49]) assert.equal(favorite(n), undefined);
  assert.equal(favorite(50), "sol");
  assert.equal(favorite(50, undefined, 51), undefined);
  assert.equal(favorite(51, score(1, 1, 2)), undefined);
  assert.equal(favorite(51, score(.6, 1, 5)), undefined);
  assert.equal(favorite(51, score(.65, 1, 20)), undefined);
  assert.deepEqual([0, 11, 12, 24, 25, 49, 50].map(goal), [12, 12, 25, 25, 50, 50, undefined]);
});

test("thinking advice stays within a single model's direct comparisons", () => {
  const within = { "sol:medium": score(.64), "sol:high": score(.36), "gpt:high": score(.8) };
  assert.equal(effortLeader(within, "sol"), "medium");
  assert.equal(effortLeader(within, "gpt"), undefined);
});

test("an updated model roster cannot reuse a cached cohort's scores", () => {
  assert.equal(sameRoster({ versions: { ...versions, newModel: "future" }, insights: {} }), false);
});

test("a saved report needs a usable breakdown, while the community can have no votes", () => {
  const base = { versions, insights: {} };
  const empty = { ...base, total: 0, updated: 1, objects: { all: { title: "All" } } };
  assert.equal(compatible(empty, "results"), true);
  assert.equal(compatible(empty, "profile"), false);
  const profile = { ...base, favorites: [], count: 12 };
  assert.equal(compatible(profile, "profile"), false);
  const all = { models: {}, configs: {}, direct: {}, within: {} };
  assert.equal(compatible({ ...profile, insights: { all } }, "profile"), true);
});

test("resuming after a lost acknowledgement reveals each milestone once", () => {
  for (const n of [12, 25, 50]) {
    assert.equal(reachedGoal(n - 1, n), true);
    assert.equal(reachedGoal(n - 1, n + 1), true);
    assert.equal(reachedGoal(n, n), false);
    assert.equal(reachedGoal(n, n + 1), false);
  }
  assert.equal(reachedGoal(11, 0), false);
});

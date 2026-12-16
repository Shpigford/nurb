import { strict as assert } from "node:assert";
import test from "node:test";
import { compatible, effortLeader, goal, leader, modelKey, reachedGoal, sameRoster } from "../src/study/evidence.ts";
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

test("badge requires a lead with enough histories and comparisons", () => {
  const other = score(.56);
  assert.equal(leader({ other, gpt: score(.59) }), undefined);
  assert.equal(leader({ other, gpt: score(.8, 9, 300) }), undefined);
  assert.equal(leader({ other, gpt: score(.8, 25, 30) }), undefined);
  assert.equal(leader({ other, gpt: score(.61) }), "gpt");
  assert.equal(leader({ other, gpt: score(.8, 199, 500) }, "default"), undefined);
  assert.equal(leader({ other, gpt: score(.8, 200, 500) }, "default"), "gpt");
});

test("personal favorites need repeat exposure and breakable ties", () => {
  const other = score(.6, 1, 5);
  assert.equal(leader({ other, sol: score(1, 1, 2) }, "personal"), undefined);
  assert.equal(leader({ other, sol: score(.6, 1, 5) }, "personal"), undefined);
  assert.equal(leader({ other, sol: score(.8, 1, 5) }, "personal"), "sol");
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

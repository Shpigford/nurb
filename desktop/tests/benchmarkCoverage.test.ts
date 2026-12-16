import assert from "node:assert/strict";
import test from "node:test";
import { choices, counts, estimate, modelsFor, recommend, thinking } from "../src/benchmarkCoverage.ts";

function models(...values: string[]) {
  return [{ category: "model", id: "model", name: "Model", value: values[0],
    options: values.map((value) => ({ value, name: value })) }];
}

const catalog = { claude: models("default", "opus", "sonnet"), codex: models("gpt") };
const runs = [
  { agent: "claude", model: "claude-opus-5-5", effort: null, attempts: 3 },
  { agent: "codex", model: "gpt", effort: "medium", attempts: 1 },
  { agent: "codex", model: "gpt", effort: "medium", attempts: 2 },
  { agent: "codex", model: "gpt", effort: "low", attempts: 1 },
];

test("the least published model wins across agents, even if absent from the board", () => {
  assert.deepEqual(recommend(catalog, runs, 0), { agent: "claude", model: "sonnet" });
  const full = [...runs, { agent: "claude", model: "claude-sonnet-4", effort: "high", attempts: 5 }];
  assert.deepEqual(recommend(catalog, full, 0.99), { agent: "claude", model: "opus" });
  assert.equal(counts(full, "codex", "GPT"), 4);
  assert.equal(counts(full, "another", "gpt"), 0);
});

test("ties rotate among concrete models even when there are no published runs", () => {
  assert.equal(recommend(catalog, [], 0)?.model, "opus");
  assert.equal(recommend(catalog, [], 0.5)?.model, "sonnet");
  assert.equal(recommend(catalog, [], 0.99)?.model, "gpt");
  assert.equal(recommend({ own: models("/path/to/model"), codex: models("auto", "default", "unknown", "https://host") }, [], 0), undefined);
});

test("a pinned agent gets its own least-used model, with no automatic or chat placeholders", () => {
  assert.equal(recommend({ claude: catalog.claude }, runs, 0)?.model, "sonnet");
  assert.deepEqual(choices([], "model"), []);
  const rows = models("automatic", "low", "high", "default", "provider-auto", "from-chat");
  rows[0].category = "thought_level";
  rows[0].options[4].name = "Agent default";
  rows[0].options[5].name = "From chat";
  assert.deepEqual(choices(rows, "thought_level").map((o) => o.value), ["low", "high"]);
});

test("only offered levels compete, and an unreported level counts only for the model", () => {
  assert.equal(thinking(runs, "codex", "gpt", ["medium", "low"], 0), "low");
  assert.equal(thinking(runs, "codex", "gpt", ["low", "medium", "high"], 0), "high");
  assert.equal(thinking(runs, "codex", "gpt", [], 0), null);
  assert.equal(counts(runs, "claude", "opus", "high"), 0);
  assert.equal(counts(runs, "claude", "opus"), 3);
  assert.equal(counts(runs, "codex", "gpt", "medium"), 3);
});

test("ChatGPT names each family once and keeps the newest exact ID regardless of menu order", () => {
  const rows = models("gpt-6-sol", "gpt-6.3-astra", "gpt-6.2-astra", "gpt-6.1-terra", "gpt-6.1-sol",
    "gpt-6.2-sol", "gpt-6-astra", "gpt-5.6-luna", "gpt-6-luna");
  rows[0].options.forEach((option, i) => {
    option.name = ["6 Sol", "6.3 Astra", "6.2 Astra", "6.1 Terra", "6.1 Sol", "6.2 Sol", "6 Astra", "5.6 Luna", "6 Luna"][i];
  });
  assert.deepEqual(modelsFor("codex", rows), [
    { name: "Sol (6.2)", value: "gpt-6.2-sol" },
    { name: "Astra (6.3)", value: "gpt-6.3-astra" },
    { name: "Terra (6.1)", value: "gpt-6.1-terra" },
    { name: "Luna (6)", value: "gpt-6-luna" },
  ]);
  assert.equal(rows[0].options.length, 9);
  assert.equal(rows[0].options[1].name, "6.3 Astra");
});

test("numeric versions stay separate from other families, providers and non-versioned choices", () => {
  const rows = models("gpt-6.9-sol", "gpt-6.10-sol", "gpt-6-sol-mini", "local-model");
  assert.deepEqual(modelsFor("codex", rows).map((o) => o.value), ["gpt-6.10-sol", "gpt-6-sol-mini", "local-model"]);
  assert.deepEqual(modelsFor("own", rows), rows[0].options);
  assert.deepEqual(modelsFor("claude", catalog.claude).map((o) => o.value), ["opus", "sonnet"]);
  const older = [{ agent: "codex", model: "gpt-6.9-sol", effort: "low", attempts: 12 }];
  assert.equal(recommend({ codex: rows }, older, 0)?.model, "gpt-6.10-sol");
  assert.equal(counts(older, "codex", "gpt-6.10-sol"), 0);
  const current = [{ ...older[0], model: "gpt-6.10-sol" }];
  assert.equal(recommend({ codex: rows }, current, 0)?.model, "gpt-6-sol-mini");
});

test("pace estimates require an unambiguous, measured model and effort", () => {
  const target = { agent: "claude", model: "opus", effort: "medium" };
  const row = { ...runs[0], effort: "medium", timeSeconds: 720 };
  assert.equal(estimate([row], target, 18, 6), 4);
  assert.equal(estimate([row], { ...target, effort: "low" }, 18, 6), null);
  assert.equal(estimate([{ ...row, fast: true }], target, 18, 6), null);
  assert.equal(estimate([row, { ...row, model: "claude-opus-5-4" }], target, 18, 6), null);
  assert.equal(estimate(runs, target, 18, 6), null);
});

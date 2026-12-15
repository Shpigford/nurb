import assert from "node:assert/strict";
import test from "node:test";
import { choices, counts, recommend, thinking } from "../src/benchmarkCoverage.ts";

function models(...values: string[]) {
  return [{ category: "model", id: "model", name: "Model", value: values[0],
    options: values.map((value) => ({ value, name: value })) }];
}

const catalog = { claude: models("default", "opus", "sonnet"), codex: models("gpt") };
const runs = [
  { agent: "claude", model: "claude-opus-5-5", effort: null, runs: 3 },
  { agent: "codex", model: "gpt", effort: "medium", runs: 1 },
  { agent: "codex", model: "gpt", effort: "medium", runs: 2 },
  { agent: "codex", model: "gpt", effort: "low", runs: 1 },
];

test("the least published model wins across agents, even if absent from the board", () => {
  assert.deepEqual(recommend(catalog, runs, 0), { agent: "claude", model: "sonnet" });
  const full = [...runs, { agent: "claude", model: "claude-sonnet-4", effort: "high", runs: 5 }];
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

import assert from "node:assert/strict";
import test from "node:test";
import { comparable, settings, tally, type Summary } from "../src/benchmarkResults.ts";

const a = { id: "a", suite: "standard-1", running: false, cases: [
  { id: "plate", state: "passed" }, { id: "tray", state: "failed" },
] };
const b = { ...a, id: "b" };

test("only different finished runs with matching suites and challenges compare", () => {
  assert.equal(comparable(a, b), true);
  assert.equal(comparable(a, a), false);
  assert.equal(comparable(a, { ...b, suite: "standard-2" }), false);
  assert.equal(comparable(a, { ...b, cases: b.cases.slice(1) }), false);
  assert.equal(comparable(a, { ...b, cases: b.cases.toReversed() }), true);
  assert.equal(comparable(a, { ...b, running: true }), false);
  for (const state of ["stopped", "interrupted", "timeout", "error", "grading", ""]) {
    const cases = [...b.cases, { id: "bracket", state }];
    assert.deepEqual(tally(cases), { passed: 1, scored: 2, complete: false });
    assert.equal(comparable({ ...a, cases }, { ...b, cases }), false);
  }
});

test("history shows reported models including a change mid-run", () => {
  const run: Summary = { id: a.id, suite: a.suite, version: "1", started: 1, requested: [["model", "alias"]],
    actual: [], ids: ["plate", "tray"], total: 2, passed: 1, complete: true, agent: "claude" };
  assert.equal(settings(run), "alias");
  run.actual = [[["model", "model-1"]], [["model", "model-2"]]];
  assert.equal(settings(run), "model-1 / model-2");
});

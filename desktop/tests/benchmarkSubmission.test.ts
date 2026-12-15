import assert from "node:assert/strict";
import test from "node:test";
import { onRequestDelete, onRequestGet, onRequestPut } from "../../functions/api/benchmarks.js";
import cases from "../benchmarks/parts/cases.json" with { type: "json" };

const score = {
  suite: "standard-1", agent: "claude", model: "example-model", effort: "high", fast: null,
  version: "1.36.0", seconds: 240, results: Object.fromEntries(cases.map(({ id }) => [id, true])),
};

function bucket() {
  const objects = new Map<string, { customMetadata: { score: string } }>();
  return {
    head: (path: string) => objects.get(path),
    delete: (path: string) => objects.delete(path),
    put(path: string, body: string, options: { onlyIf: Headers; customMetadata: { score: string } }) {
      assert.ok(path.startsWith("benchmarks/results/"));
      assert.equal(options.onlyIf.get("If-None-Match"), "*");
      if (objects.has(path)) return null;
      assert.equal(options.customMetadata.score, body);
      objects.set(path, { customMetadata: options.customMetadata });
      return objects.get(path);
    },
    list({ prefix, cursor = "0", include }: { prefix: string; cursor?: string; include: string[] }) {
      assert.equal(prefix, "benchmarks/results/");
      assert.deepEqual(include, ["customMetadata"]);
      const i = Number(cursor);
      return { objects: [...objects.values()].slice(i, i + 1), truncated: objects.size > i + 1, cursor: String(i + 1) };
    },
  };
}

function service() {
  const env = { SHARES: bucket() };
  const write = (secret: string, data?: unknown) => {
    const body = JSON.stringify(data);
    const headers = { Authorization: "Bearer " + secret, "Content-Type": "application/json", "Content-Length": String(body?.length || 0) };
    const request = new Request("https://example.com/api/benchmarks", { method: data ? "PUT" : "DELETE", headers, body });
    return data ? onRequestPut({ request, env }) : onRequestDelete({ request, env });
  };
  return { write, board: async () => (await onRequestGet({ env })).json() };
}

const a = "a".repeat(32), b = "b".repeat(32), c = "c".repeat(32);

test("a submission cannot carry private data, omit a case or invent a score", async () => {
  const { write, board } = service();
  assert.equal((await write("", score)).status, 401);
  assert.equal((await write(a, { ...score, log: "x".repeat(3000) })).status, 413);
  for (const fields of [
    { suite: "quick-1" }, { agent: "other" }, { model: "auto" }, { model: "a@b" }, { effort: "<script>" },
    { model: "http://private" }, { seconds: 0 }, { seconds: 9001 }, { version: "local" }, { fast: "yes" },
    { preview: "data" }, { id: a }, { passed: 15 }, { results: { plate: true } },
    { results: { ...score.results, tray: 1 } }, { results: { ...score.results, extra: false } },
  ]) {
    assert.equal((await write(a, { ...score, ...fields })).status, 400, JSON.stringify(fields));
  }
  assert.deepEqual((await board()).rows, []);
});

test("immutable, retryable submissions pool failures and times without revealing keys", async () => {
  const { write, board } = service();
  const other = { ...score, seconds: 360, results: { ...score.results, plate: false } };
  assert.equal((await write(a, score)).status, 201);
  assert.equal((await write(a, Object.fromEntries(Object.entries(score).reverse()))).status, 200);
  assert.equal((await write(a, other)).status, 409);
  await write(b, other);
  await write(c, { ...score, effort: null });
  const result = await board();
  assert.equal(result.cases.length, 15);
  assert.equal(result.rows.length, 2);
  assert.equal(result.rows[0].effort, null);
  assert.equal(result.rows[1].runs, 2);
  assert.equal(result.rows[1].passed, 29);
  assert.equal(result.rows[1].seconds, 600);
  assert.equal(result.rows[1].passes[0], 1);
  assert.ok(!JSON.stringify(result).includes(a));
  await write("d".repeat(32));
  assert.deepEqual(await board(), result);
  await write(b);
  await write(b);
  assert.equal((await board()).rows.reduce((n, row) => n + row.runs, 0), 2);
  await write(a);
  await write(c);
  assert.deepEqual((await board()).rows, []);
});

test("different agents, versions, fast mode and models get independent rows", async () => {
  const { write, board } = service();
  const changes = [{}, { agent: "own" }, { version: "1.37.0" }, { fast: true }, { model: "example-b" }];
  for (const [i, change] of changes.entries()) await write(String(i).repeat(32), { ...score, ...change });
  assert.equal((await board()).rows.length, changes.length);
});

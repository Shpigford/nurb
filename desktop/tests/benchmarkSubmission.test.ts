import assert from "node:assert/strict";
import test from "node:test";
import { onRequestDelete, onRequestGet, onRequestPut } from "../../functions/api/benchmarks.js";
import cases from "../benchmarks/parts/cases.json" with { type: "json" };
import advanced from "../benchmarks/parts/advanced.json" with { type: "json" };

const score = {
  suite: "standard-1", agent: "claude", model: "example-model", effort: "high", fast: null,
  version: "1.36.0", seconds: 240, results: Object.fromEntries(cases.map(({ id }) => [id, true])),
};

function bucket() {
  const objects = new Map<string, { etag: string; customMetadata: Record<string, string> }>();
  return {
    head: (path: string) => objects.get(path),
    delete: (path: string) => objects.delete(path),
    put(path: string, body: string, options: { onlyIf: Headers | { etagMatches: string }; customMetadata: Record<string, string> }) {
      if (options.onlyIf instanceof Headers) {
        assert.equal(options.onlyIf.get("If-None-Match"), "*");
        if (objects.has(path)) return null;
      } else if (options.onlyIf.etagMatches !== objects.get(path)?.etag) {
        return null;
      }
      if (path.startsWith("benchmarks/limits/")) {
        assert.match(path, /^benchmarks\/limits\/[0-9a-f]{4}$/);
        assert.deepEqual(Object.keys(options.customMetadata).sort(), ["count", "hour"]);
      } else {
        assert.ok(path.startsWith("benchmarks/results/"));
        assert.equal(options.customMetadata.score, body);
      }
      objects.set(path, { etag: body, customMetadata: options.customMetadata });
      return objects.get(path);
    },
    list({ prefix, cursor = "0", include }: { prefix: string; cursor?: string; include: string[] }) {
      assert.equal(prefix, "benchmarks/results/");
      assert.deepEqual(include, ["customMetadata"]);
      const i = Number(cursor);
      const rows = [...objects].filter(([path]) => path.startsWith(prefix)).map(([, row]) => row);
      return { objects: rows.slice(i, i + 1), truncated: rows.length > i + 1, cursor: String(i + 1) };
    },
  };
}

function service() {
  const env = { SHARES: bucket() };
  const url = "https://example.com/api/benchmarks";
  const write = (secret: string, data?: unknown, ip = "192.0.2.1", query = "") => {
    const body = JSON.stringify(data);
    const headers = { "CF-Connecting-IP": ip, Authorization: "Bearer " + secret, "Content-Type": "application/json", "Content-Length": String(body?.length || 0) };
    const request = new Request(url + query, { method: data ? "PUT" : "DELETE", headers, body });
    return data ? onRequestPut({ request, env }) : onRequestDelete({ request, env });
  };
  return { write, board: async (query = "") => (await onRequestGet({ env, request: new Request(url + query) })).json() };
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

test("changing keys cannot bypass the limit, but retries and withdrawal stay available", async () => {
  const { write, board } = service();
  const ip = "2001:db8:1:2::";
  for (let i = 1; i <= 6; i++) {
    assert.equal((await write(String(i).repeat(32), score, ip + i)).status, 201);
  }
  assert.equal((await write(a, score, ip + "7")).status, 429);
  assert.equal((await write("1".repeat(32), score, ip + "8")).status, 200);
  assert.equal((await write("1".repeat(32), undefined, ip + "9")).status, 200);
  assert.equal((await write(b, score, ip + "7")).status, 429);
  assert.equal((await write(c, score)).status, 201);
  assert.equal((await board()).rows[0].runs, 6);
});

test("changing IPv6 compression within a single network cannot reset the limit", async () => {
  const { write } = service();
  for (let i = 1; i <= 6; i++) {
    assert.equal((await write(String(i).repeat(32), score, "2001:db8:1::" + i)).status, 201);
  }
  assert.equal((await write(a, score, "2001:db8:1:0:1::1")).status, 429);
  assert.equal((await write(b, score, "2001:db8:1:1::1")).status, 201);
});

test("simultaneous admissions do not overwrite an in-flight counter", async () => {
  const { write, board } = service();
  const results = await Promise.all(Array.from({ length: 10 }, (_, i) => write(String(i).repeat(32), score)));
  assert.ok(results.some((r) => r.status === 429));
  assert.ok((await board()).rows[0].runs <= 6);
});

test("public data cannot create or modify verified results", async () => {
  const { write, board } = service();
  const query = "?source=verified";
  const snapshot = await board(query);
  assert.equal(snapshot.source, "verified");
  assert.equal(snapshot.suite, score.suite);
  for (const row of snapshot.rows) {
    assert.equal(row.passes.length, cases.length);
    assert.equal(row.passed, row.passes.reduce((a: number, b: number) => a + b, 0));
    assert.ok(row.passes.every((n: number) => n >= 0 && n <= row.runs));
  }
  assert.equal((await write(a, { ...score, verified: true })).status, 400);
  assert.equal((await write(b, score, "192.0.2.1", query)).status, 400);
  assert.equal((await write(c, score)).status, 201);
  assert.equal((await board()).source, "community");
  assert.deepEqual(await board(query), snapshot);
  await write(c);
  assert.deepEqual(await board(query), snapshot);
});

test("Advanced results must match all three tasks and never pool with Standard or Quick", async () => {
  const { write, board } = service();
  const suite = "advanced-1";
  const results = Object.fromEntries(advanced.map(({ id }) => [id, true]));
  const run = { ...score, results, suite };
  assert.equal((await write(a, score)).status, 201);
  assert.equal((await write(b, { ...score, suite })).status, 400);
  assert.equal((await write(b, { ...run, results: Object.fromEntries(Object.entries(score.results).slice(0, 3)) })).status, 400);
  assert.equal((await write(b, { ...run, seconds: 1801 })).status, 400);
  assert.equal((await write(b, run)).status, 201);
  assert.equal((await board()).rows[0].passed, 15);
  const data = await board("?suite=" + suite);
  assert.equal(data.cases.length, 3);
  assert.equal(data.rows[0].passed, 3);
  assert.equal(data.rows[0].runs, 1);
  assert.equal(data.source, "community");
  const reviewed = await board("?suite=advanced-1&source=verified");
  assert.equal(reviewed.source, "verified");
  assert.equal(reviewed.cases.length, 3);
  assert.ok(reviewed.rows.every((r) => r.passes.length === 3 && r.model !== run.model));
  assert.ok((await board("?suite=quick-1&source=verified")).error);
});

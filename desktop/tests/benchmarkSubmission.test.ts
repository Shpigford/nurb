import assert from "node:assert/strict";
import test from "node:test";
import { catalog, current, scoreboard } from "../../functions/_benchmarks.js";
import { revisions } from "../benchmarks/parts/revisions.mjs";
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
  assert.equal(result.cases.length, 18);
  assert.equal(result.rows.length, 2);
  assert.equal(result.rows[1].effort, null);
  assert.equal(result.rows[0].attempts, 30);
  assert.equal(result.rows[0].score, null);
  assert.equal(result.rows[0].passed, 29);
  assert.equal(result.rows[0].seconds, 600);
  assert.equal(result.rows[0].passes[0], 1);
  assert.ok(!JSON.stringify(result).includes(a));
  await write("d".repeat(32));
  assert.deepEqual(await board(), result);
  await write(b);
  await write(b);
  assert.equal((await board()).rows.reduce((n, row) => n + row.attempts, 0), 30);
  await write(a);
  await write(c);
  assert.deepEqual((await board()).rows, []);
});

test("agent, fast mode and model separate rows while app versions pool", async () => {
  const { write, board } = service();
  const changes = [{}, { agent: "own" }, { version: "1.37.0" }, { fast: true }, { model: "example-b" }];
  for (const [i, change] of changes.entries()) await write(String(i).repeat(32), { ...score, ...change });
  const { rows } = await board();
  assert.equal(rows.length, changes.length - 1);
  assert.equal(rows[0].attempts, 30);
  assert.ok(!("version" in rows[0]));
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
  assert.equal((await board()).rows[0].attempts, 90);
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
  assert.ok((await board()).rows[0].attempts <= 90);
});

test("public data cannot create or modify verified results", async () => {
  const { write, board } = service();
  const query = "?source=verified";
  const snapshot = await board(query);
  assert.equal(snapshot.source, "verified");
  assert.equal(snapshot.suite, current);
  assert.ok(!("measuredOn" in snapshot));
  assert.equal(snapshot.rows.length, 2);
  for (const row of snapshot.rows) {
    assert.equal(row.passes.length, 18);
    assert.equal(row.attempts, 48);
    assert.equal(row.score, 1);
    assert.equal(row.covered, 18);
    assert.deepEqual(row.totals, [...cases.map(() => 3), ...advanced.map(() => 1)]);
    assert.equal(row.passed, row.passes.reduce((a: number, b: number) => a + b, 0));
    assert.ok(row.passes.every((n: number, i: number) => n >= 0 && n <= row.totals[i]));
  }
  assert.equal((await write(a, { ...score, verified: true })).status, 400);
  assert.equal((await write(b, score, "192.0.2.1", query)).status, 400);
  assert.equal((await write(c, score)).status, 201);
  assert.equal((await board()).source, "community");
  assert.deepEqual(await board(query), snapshot);
  await write(c);
  assert.deepEqual(await board(query), snapshot);
});

test("legacy complete sets combine across all compatible tasks", async () => {
  const { write, board } = service();
  const suite = "advanced-1";
  const results = Object.fromEntries(advanced.map(({ id }) => [id, true]));
  const run = { ...score, results, suite };
  assert.equal((await write(a, score)).status, 201);
  assert.equal((await write(b, { ...score, suite })).status, 400);
  assert.equal((await write(b, { ...run, results: Object.fromEntries(Object.entries(score.results).slice(0, 3)) })).status, 400);
  assert.equal((await write(b, { ...run, seconds: 1801 })).status, 400);
  assert.equal((await write(b, run)).status, 201);
  const data = await board();
  assert.equal(data.cases.length, 18);
  assert.equal(data.rows[0].passed, 18);
  assert.equal(data.rows[0].score, 1);
  assert.equal(data.rows[0].attempts, 18);
  assert.equal(data.source, "community");
  assert.ok((await board("?suite=quick-1&source=verified")).error);
});

test("all prompts, fixtures and explicit grading revisions are registered in order", () => {
  const expected = revisions();
  assert.deepEqual(Object.entries(catalog.sets[current].parts), Object.entries(expected));
  assert.deepEqual(catalog.mix.flat().sort(), Object.keys(expected).sort());
  assert.ok(catalog.budgets.every((b) => b.turns > 0 && b.turns <= Object.keys(expected).length));
});

test("short runs add only graded challenges and score each part equally once covered", async () => {
  const { write, board } = service();
  const run = { ...score, suite: current, results: { plate: true } };
  for (const results of [{}, [], null, { extra: false }, { plate: 1 }, { plate: true, extra: false }]) {
    assert.equal((await write(a, { ...run, results })).status, 400);
  }
  assert.equal((await write(a, { ...run, seconds: 601 })).status, 400);
  assert.equal((await write(a, run)).status, 201);
  assert.equal((await write(b, { ...run, results: { plate: false } })).status, 201);
  const partial = (await board()).rows[0];
  assert.equal(partial.covered, 1);
  assert.equal(partial.attempts, 2);
  assert.equal(partial.score, null);
  const rest = Object.fromEntries([...cases.slice(1), ...advanced].map(({ id }) => [id, true]));
  assert.equal((await write(c, { ...run, results: rest })).status, 201);
  const full = (await board()).rows[0];
  assert.equal(full.covered, 18);
  assert.equal(full.attempts, 19);
  assert.equal(full.score, 17.5 / 18);
  assert.equal(full.timed, 19);
  await write(c);
  assert.equal((await board()).rows[0].score, null);
});

test("changing one part preserves all other results and requires only the new challenge", () => {
  const registry = structuredClone(catalog);
  const next = structuredClone(registry.sets[current]);
  registry.current = "parts-2";
  registry.sets[registry.current] = next;
  next.parts.plate = "changed";
  const board = scoreboard(registry);
  const results = Object.fromEntries([...cases, ...advanced].map(({ id }) => [id, true]));
  board.community({ ...score, suite: current, results });
  const prior = board.ranked()[0];
  assert.equal(prior.covered, 17);
  assert.equal(prior.attempts, 17);
  assert.equal(prior.timed, 0);
  assert.equal(prior.score, null);
  board.community({ ...score, suite: registry.current, results: { plate: false } });
  assert.equal(board.ranked()[0].score, 17 / 18);
  next.generation++;
  const incompatible = scoreboard(registry);
  incompatible.community({ ...score, suite: current, results });
  assert.deepEqual(incompatible.ranked(), []);
});

test("reviewed subsets follow IDs as parts are reordered, added and retired", () => {
  const registry = structuredClone(catalog);
  const { plate, tray } = catalog.sets[current].parts;
  registry.current = "parts-2";
  registry.sets[registry.current] = { generation: 1, incremental: true, parts: { tray, added: "new", plate } };
  const board = scoreboard(registry);
  const batch = { suite: current, caseIds: ["plate", "tray", "cap"], rows: [{ ...score, runs: 2, passes: [1, 2, 0] }] };
  board.reviewed({ suites: [batch] });
  assert.deepEqual(board.ranked()[0].totals, [2, 0, 2]);
  assert.deepEqual(board.ranked()[0].passes, [2, 0, 1]);
  assert.throws(() => board.reviewed({ suites: [{ ...batch, caseIds: ["plate", "plate", "cap"] }] }));
});

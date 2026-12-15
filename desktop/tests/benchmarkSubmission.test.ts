import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { catalog, current, scoreboard, valid } from "../../functions/_benchmarks.js";
import { revisions } from "../benchmarks/parts/revisions.mjs";
import { onRequestDelete, onRequestGet, onRequestPost, onRequestPut } from "../../functions/api/benchmarks.js";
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
        assert.match(path, /^benchmarks\/assigned\/[0-9a-f]{64}$/);
        assert.equal(options.customMetadata.score ?? options.customMetadata.ticket, body);
        assert.equal(Object.keys(options.customMetadata).length, 1);
      }
      objects.set(path, { etag: body, customMetadata: options.customMetadata });
      return objects.get(path);
    },
    list({ prefix, cursor = "0", include }: { prefix: string; cursor?: string; include: string[] }) {
      assert.equal(prefix, "benchmarks/assigned/");
      assert.deepEqual(include, ["customMetadata"]);
      const i = Number(cursor);
      const rows = [...objects].filter(([path]) => path.startsWith(prefix)).map(([key, row]) => ({ key, ...row }));
      return { objects: rows.slice(i, i + 1), truncated: rows.length > i + 1, cursor: String(i + 1) };
    },
  };
}

const plan = { suite: current, agent: score.agent, model: score.model, effort: score.effort, minutes: 5 };

function service(t: TestContext) {
  let now = 3600000;
  t.mock.method(Date, "now", () => now);
  const advance = (ms = 30000) => { now += ms; };
  const env = { SHARES: bucket() };
  const url = "https://example.com/api/benchmarks";
  const context = (method: string, token = "", data?: unknown, ip = "192.0.2.1") => {
    const body = JSON.stringify(data);
    const headers = { "CF-Connecting-IP": ip, Authorization: "Bearer " + token, "Content-Type": "application/json", "Content-Length": String(body?.length || 0) };
    return { request: new Request(url, { method, headers, body }), env, waitUntil: () => {} };
  };
  const start = (data: unknown = plan, ip?: string) => onRequestPost(context("POST", "", data, ip));
  return { start, advance,
    assign: async (overrides = {}) => {
      const response = await start({ ...plan, ...overrides });
      assert.equal(response.status, 201);
      return response.json();
    },
    write: (token: string, data: unknown) => onRequestPut(context("PUT", token, data)),
    withdraw: (token: string) => onRequestDelete(context("DELETE", token)),
    board: async () => (await onRequestGet(context("GET"))).json(),
  };
}

function report(parts: string[], overrides = {}) {
  return { summary: { ...score, suite: current, seconds: parts.length * 4,
    results: Object.fromEntries(parts.map((id) => [id, true])), ...overrides }, milliseconds: parts.map(() => 4000) };
}

test("an assignment is required and neither a free choice of parts nor a model change is accepted", async (t) => {
  const { start, assign, write, board, advance } = service(t);
  const original = await board();
  for (const bad of [{ minutes: 200 }, { model: "auto" }, { agent: "other" }, { parts: ["plate"] },
    { suite: "standard-1" }, { effort: "<script>" }, { key: "user" }]) {
    assert.equal((await start({ ...plan, ...bad })).status, 400);
  }
  const { token, parts } = await assign();
  assert.equal(parts.length, 3);
  assert.ok(parts.every((id: string, i: number) => catalog.mix[i].includes(id)));
  const run = report(parts);
  assert.equal((await write("", run)).status, 401);
  assert.equal((await write("a".repeat(64), run)).status, 403);
  assert.equal((await write(token, run)).status, 422);
  advance();
  for (const fields of [{ agent: "own" }, { model: "other" }, { effort: "low" }]) {
    assert.equal((await write(token, report(parts, fields))).status, 422);
  }
  assert.equal((await write(token, report([parts[1]]))).status, 422);
  assert.equal((await write(token, report([parts[0], parts[2]]))).status, 422);
  assert.equal((await write(token, report([...parts, ...advanced.map((c) => c.id)]))).status, 422);
  assert.deepEqual(await board(), original);
});

test("private fields and malformed scores stay out of storage", async (t) => {
  const { assign, write, advance } = service(t);
  const { token, parts } = await assign();
  advance();
  const run = report(parts);
  assert.equal((await write(token, { ...run, log: "x".repeat(3000) })).status, 413);
  assert.equal((await write(token, { ...run, preview: "data" })).status, 400);
  for (const fields of [
    { suite: "quick-1" }, { agent: "other" }, { model: "auto" }, { model: "a@b" }, { effort: "<script>" },
    { model: "http://private" }, { seconds: 0 }, { seconds: 1801 }, { version: "local" }, { fast: "yes" },
    { preview: "data" }, { id: token }, { passed: 15 }, { results: null }, { results: {} }, { results: [] },
    { results: { tray: 1 } }, { results: { extra: false } }, { verified: true },
  ]) {
    assert.equal((await write(token, report(parts, fields))).status, 400, JSON.stringify(fields));
  }
});

test("timings must fit each part, reported total, time since assignment and budget", async (t) => {
  const { assign, write, advance, board } = service(t);
  const { token, parts } = await assign();
  advance();
  const run = report(parts);
  for (const milliseconds of [[], null, [4000], [1, 5999, 6000], [5000, 5000, 5000]]) {
    assert.equal((await write(token, { ...run, milliseconds })).status, 422);
  }
  assert.equal((await write(token, { ...report(parts, { seconds: 45 }), milliseconds: parts.map(() => 15000) })).status, 422);
  advance(360000);
  assert.equal((await write(token, { ...report(parts, { seconds: 330 }), milliseconds: parts.map(() => 110000) })).status, 422);
  advance(86400000);
  assert.equal((await write(token, run)).status, 422);
  await board();
  assert.equal((await write(token, run)).status, 403);
});

test("stopping counts the graded prefix and the next assignment prioritizes untested parts", async (t) => {
  const { assign, advance, write, board, withdraw } = service(t);
  const original = await board();
  const { token, parts } = await assign();
  advance();
  const run = report(parts.slice(0, 2), { results: { [parts[0]]: false, [parts[1]]: true } });
  assert.equal((await write(token, run)).status, 201);
  assert.equal((await write(token, run)).status, 200);
  assert.equal((await write(token, report(parts))).status, 409);
  const data = await board();
  assert.ok(!JSON.stringify(data).includes(token));
  const row = data.rows.find((r) => r.model === score.model);
  assert.deepEqual([row.attempts, row.passed, row.covered, row.score], [2, 1, 2, null]);
  assert.ok((await assign()).parts.every((id: string) => !parts.slice(0, 2).includes(id)));
  assert.equal((await withdraw(token)).status, 200);
  assert.equal((await withdraw(token)).status, 200);
  assert.equal((await write(token, run)).status, 403);
  assert.deepEqual(await board(), original);
});

test("accepted attempts join calibration on one board across app versions", async (t) => {
  const { assign, advance, write, board } = service(t);
  const snapshot = await board();
  assert.equal(snapshot.suite, current);
  assert.equal(snapshot.rows.length, 2);
  assert.ok(!("source" in snapshot || "measuredOn" in snapshot));
  for (const row of snapshot.rows) {
    assert.ok(!("version" in row));
    assert.equal(row.attempts, 48);
    assert.equal(row.score, 1);
    assert.equal(row.covered, 18);
    assert.deepEqual(row.totals, [...cases.map(() => 3), ...advanced.map(() => 1)]);
  }
  const { token, parts } = await assign({ model: "opus", effort: null });
  assert.deepEqual([...parts].sort(), advanced.map((c) => c.id).sort());
  const run = report(parts, { model: "claude-opus-5-5", effort: null, version: "1.37.0" });
  run.summary.results[parts[0]] = false;
  advance();
  assert.equal((await write(token, run)).status, 201);
  const { rows } = await board();
  assert.equal(rows.length, 2);
  assert.equal(rows[1].attempts, 51);
  assert.equal(rows[1].score, 17.5 / 18);
  assert.equal(rows[1].passed, 50);
});

test("start limits group IPv6 networks, never block retries or withdrawal", async (t) => {
  const { start, advance, write, withdraw } = service(t);
  const first = await (await start(plan, "2001:db8:1::1")).json();
  for (let i = 2; i <= 6; i++) assert.equal((await start(plan, "2001:db8:1::" + i)).status, 201);
  assert.equal((await start(plan, "2001:db8:1:0:1::1")).status, 429);
  assert.equal((await start(plan, "2001:db8:1:1::1")).status, 201);
  advance();
  assert.equal((await write(first.token, report(first.parts))).status, 201);
  assert.equal((await write(first.token, report(first.parts))).status, 200);
  assert.equal((await withdraw(first.token)).status, 200);
});

test("concurrent requests cannot overwrite an admission or a score", async (t) => {
  const { start, advance, write, board } = service(t);
  const results = await Promise.all(Array.from({ length: 10 }, () => start()));
  assert.ok(results.some((r) => r.status === 429));
  const { token, parts } = await results.find((r) => r.status === 201).json();
  advance();
  const replies = await Promise.all([write(token, report(parts)), write(token, report(parts.slice(0, 1)))]);
  assert.deepEqual(replies.map((r) => r.status).sort(), [201, 409]);
  assert.equal((await board()).rows.length, 3);
});

test("legacy sets require complete results and only matching settings pool", () => {
  const board = scoreboard();
  assert.ok(!valid({ ...score, results: { plate: true } }));
  const harder = { ...score, suite: "advanced-1", results: Object.fromEntries(advanced.map(({ id }) => [id, true])) };
  assert.ok(!valid({ ...harder, seconds: 1801 }));
  for (const change of [{}, { agent: "own" }, { fast: true }, { model: "example-b" }, { effort: null }]) {
    board.community({ ...score, ...change });
  }
  board.community(harder);
  assert.equal(board.ranked().length, 5);
  assert.equal(board.ranked()[0].score, 1);
  assert.equal(board.ranked()[0].attempts, 18);
});

test("all prompts, fixtures and explicit grading revisions are registered in order", () => {
  const expected = revisions();
  assert.deepEqual(Object.entries(catalog.sets[current].parts), Object.entries(expected));
  assert.deepEqual(catalog.mix.flat().sort(), Object.keys(expected).sort());
  assert.ok(catalog.budgets.every((b) => b.turns > 0 && b.turns <= Object.keys(expected).length));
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

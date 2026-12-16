import assert from "node:assert/strict";
import { createHash, createPrivateKey, sign } from "node:crypto";
import { verificationKey } from "../scripts/benchmark-keys.mjs";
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
        assert.match(path, /^benchmarks\/(local|published)\/[0-9a-f]{64}$/);
        assert.equal(options.customMetadata.score ?? options.customMetadata.ticket, body);
        assert.equal(Object.keys(options.customMetadata).length, options.customMetadata.buildKey ? 3 : options.customMetadata.score ? 2 : 1);
      }
      objects.set(path, { etag: body, customMetadata: options.customMetadata });
      return objects.get(path);
    },
    list({ prefix, cursor = "0", include }: { prefix: string; cursor?: string; include: string[] }) {
      assert.match(prefix, /^benchmarks\/(local|published)\/$/);
      assert.deepEqual(include, ["customMetadata"]);
      const i = Number(cursor);
      const rows = [...objects].filter(([path]) => path.startsWith(prefix)).map(([key, row]) => ({ key, ...row }));
      return { objects: rows.slice(i, i + 1), truncated: rows.length > i + 1, cursor: String(i + 1) };
    },
  };
}

const plan = { suite: current, agent: score.agent, model: score.model, effort: score.effort, minutes: 5 };

function service(t: TestContext, local = true) {
  let now = 1800000000000;
  t.mock.method(Date, "now", () => now);
  const advance = (ms = 30000) => { now += ms; };
  const env = { SHARES: bucket(), NURB_LOCAL_BENCHMARKS: local ? "1" : "" };
  const url = (local ? "http://127.0.0.1:8788" : "https://nurb.app") + "/api/benchmarks";
  const context = (method: string, token = "", data?: unknown, ip = "192.0.2.1") => {
    const body = JSON.stringify(data);
    const headers = { "CF-Connecting-IP": ip, Authorization: "Bearer " + token, "Content-Type": "application/json", "Content-Length": String(body?.length || 0) };
    return { request: new Request(url, { method, headers, body }), env, waitUntil: () => {} };
  };
  const start = (data: unknown = plan, ip?: string) => onRequestPost(context("POST", "", data, ip));
  return { start, advance, context,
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

function executable(name: string) {
  const bytes = Buffer.from(name);
  const seed = createHash("sha256").update("nurb benchmark executable v1\n").update(bytes).digest();
  const key = createPrivateKey({ key: Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), seed]), format: "der", type: "pkcs8" });
  const id = verificationKey(bytes);
  const proof = (context: string, body: string) => sign(null, Buffer.from("nurb benchmark v1\n" + context + "\n" + body), key).toString("base64url");
  return { id, proof, async authorize(ctx: ReturnType<ReturnType<typeof service>["context"]>, version = score.version) {
    const { request } = ctx;
    const time = String(Math.floor(Date.now() / 1000));
    const start = request.method === "POST";
    if (start) {
      request.headers.set("X-Nurb-Version", version);
      request.headers.set("X-Nurb-Time", time);
      request.headers.set("X-Nurb-Key", id);
    }
    const context = start ? "start\n" + version + "\n" + time : "score\n" + request.headers.get("Authorization");
    request.headers.set("X-Nurb-Proof", proof(context, await request.clone().text()));
    return ctx;
  } };
}

test("only a loopback server with the local binding can issue unsigned assignments", async (t) => {
  const { context } = service(t);
  const ctx = context("POST", "", plan);
  assert.equal((await onRequestPost({ ...ctx, env: { SHARES: ctx.env.SHARES } })).status, 403);
  const hosted = context("POST", "", plan);
  hosted.request = new Request("https://nurb.app/api/benchmarks", hosted.request);
  assert.equal((await onRequestPost(hosted)).status, 403);
  const { token } = await (await onRequestPost(context("POST", "", plan))).json();
  const del = context("DELETE", token);
  assert.equal((await onRequestDelete({ ...del, env: { SHARES: del.env.SHARES } })).status, 200);
  assert.equal(del.env.SHARES.list({ prefix: "benchmarks/local/", include: ["customMetadata"] }).objects.length, 1);
});

test("a published executable signs the assignment and each exact result with the same key", async (t) => {
  const { context, start, advance, write, board, withdraw } = service(t, false);
  const app = executable("test executable");
  const other = executable("other build");
  // Also checked by the Rust client against the same byte sequence.
  assert.equal(app.id, "nE40iDgXgonHxSxwPSgLxk5YGonwz-Bm-TYFWdGyhrA");
  assert.equal(app.proof("score\nBearer fixture", "{}"), "QVmx6NbSdzaN3N4_gt_GehEH7VN9kW6unc0Q9vlqkX-vtUtCqy9u4_tmW1471OAgmdznoNbBpyaCDtxfHTTPDw");
  const fetchKeys = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "https://github.com/Shpigford/nurb/releases/download/v1.36.0/benchmark-keys.json");
    return Response.json([app.id]);
  });
  const initial = await board();
  assert.equal((await start()).status, 403);
  const post = () => context("POST", "", plan);
  const stale = await app.authorize(post());
  advance(301000);
  assert.equal((await onRequestPost(stale)).status, 403);
  assert.equal((await onRequestPost(await app.authorize(post(), "../test"))).status, 403);
  const changed = await app.authorize(post());
  changed.request = new Request(changed.request.url, { method: "POST", headers: changed.request.headers, body: JSON.stringify({ ...plan, minutes: 15 }) });
  assert.equal((await onRequestPost(changed)).status, 403);
  assert.equal(fetchKeys.mock.callCount(), 0);
  assert.equal((await onRequestPost(await other.authorize(post()))).status, 403);
  const accepted = await onRequestPost(await app.authorize(post()));
  assert.equal(accepted.status, 201);
  const { parts, token } = await accepted.json();
  const run = report(parts);
  const put = () => context("PUT", token, run);
  advance();
  assert.equal((await write(token, run)).status, 403);
  assert.equal((await onRequestPut(await other.authorize(put()))).status, 403);
  assert.equal((await onRequestPut(await app.authorize(context("PUT", token, report(parts, { version: "1.36.1" }))))).status, 403);
  const replay = await app.authorize(context("PUT", "a".repeat(64), run));
  replay.request.headers.set("Authorization", "Bearer " + token);
  assert.equal((await onRequestPut(replay)).status, 403);
  const altered = await app.authorize(put());
  const edited = report(parts);
  edited.summary.results[parts[0]] = false;
  altered.request = new Request(altered.request.url, { method: "PUT", headers: altered.request.headers, body: JSON.stringify(edited) });
  assert.equal((await onRequestPut(altered)).status, 403);
  assert.deepEqual(await board(), initial);
  assert.equal((await onRequestPut(await app.authorize(put()))).status, 201);
  assert.equal((await write(token, run)).status, 403);
  assert.equal((await onRequestPut(await app.authorize(put()))).status, 200);
  const scores = await board();
  assert.ok(!JSON.stringify(scores).includes(app.id));
  assert.equal(scores.rows.find((r) => r.model === score.model).attempts, 3);
  assert.equal((await withdraw(token)).status, 200);
  assert.deepEqual(await board(), initial);
});

test("missing, malformed and unreachable release files fail closed", async (t) => {
  const { context } = service(t, false);
  const app = executable("test executable");
  const responses = [new Response(null, { status: 404 }), Response.json([app.id, ""]), new Response(null, { status: 503 })];
  const urls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url) => { urls.push(url); return responses.shift(); });
  for (const status of [403, 403, 503]) {
    const ctx = await app.authorize(context("POST", "", plan), "1.37.0-beta.2");
    assert.equal((await onRequestPost(ctx)).status, status);
    assert.equal(urls.at(-1), "https://github.com/Shpigford/nurb/releases/download/v1.37.0b2/benchmark-keys.json");
  }
});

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
  assert.equal(prior.timeSeconds, null);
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

test("submission timings follow the assignment even when result keys are sorted", async (t) => {
  const { assign, write, board, advance, withdraw } = service(t);
  const { token, parts } = await assign();
  const results = Object.fromEntries([...parts].reverse().map((id) => [id, id !== parts[1]]));
  const run = report(parts, { results });
  run.milliseconds = [2000, 3000, 7000];
  advance();
  assert.equal((await write(token, run)).status, 201);
  const data = await board();
  const row = data.rows.find((r) => r.model === score.model);
  assert.deepEqual(parts.map((id) => row.partMs[data.cases.findIndex((c) => c.id === id)]), [2000, null, 7000]);
  assert.equal(row.timeSeconds, null);
  assert.equal(row.rank, null);
  assert.ok(!("durations" in row));
  await withdraw(token);
  assert.ok(!(await board()).rows.some((r) => r.model === score.model));
});

test("accuracy leads, then the sum of successful per-part medians, with true ties sharing rank", () => {
  const board = scoreboard();
  const ids = Object.keys(catalog.sets[current].parts);
  function add(model: string, time: number, parts = ids, pass = true) {
    const results = Object.fromEntries(parts.map((id) => [id, pass]));
    const ms = Object.fromEntries(parts.map((id) => [id, time]));
    board.community({ ...score, suite: current, model, seconds: time * parts.length / 1000, results }, ms);
  }
  add("slow", 30000);
  add("fast", 10000);
  add("tie", 10000);
  add("fast", 600000, ["tray"]);
  add("fast", 10000, ["tray"]);
  add("inaccurate", 4000);
  add("inaccurate", 1000, ["plate"], false);
  add("partial", 1000, ["plate"]);
  const rows = board.ranked();
  assert.deepEqual(rows.map((r) => [r.model, r.rank, r.timeSeconds]), [
    ["fast", 1, 180], ["tie", 1, 180], ["slow", 3, 540], ["inaccurate", 4, 72], ["partial", null, null],
  ]);
  add("fast", 12000, ["plate"]);
  assert.equal(board.ranked().find((r) => r.model === "fast").timeSeconds, 181);
});

test("missing successful timings keep accuracy ties intact, and changed revisions lose their old time", () => {
  const registry = structuredClone(catalog);
  const results = Object.fromEntries(Object.keys(registry.sets[current].parts).map((key) => [key, true]));
  const timings = Object.fromEntries(Object.keys(results).map((key) => [key, 10000]));
  const run = { ...score, suite: current, results, seconds: 180 };
  const board = scoreboard(registry);
  board.community(run, timings);
  board.community({ ...run, model: "unmeasured" });
  assert.deepEqual(board.ranked().map((r) => r.rank), [1, 1]);
  registry.sets["next"] = structuredClone(registry.sets[current]);
  registry.current = "next";
  registry.sets.next.parts.plate = "changed";
  const updated = scoreboard(registry);
  updated.community(run, timings);
  const row = updated.ranked()[0];
  assert.equal(row.partMs[0], null);
  assert.equal(row.partMs[1], 10000);
  assert.equal(row.timeSeconds, null);
  updated.community({ ...run, suite: "next", seconds: 5, results: { plate: true } }, { plate: 5000 });
  assert.equal(updated.ranked()[0].timeSeconds, 175);
});

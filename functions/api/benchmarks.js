// No public report IDs. A random withdrawal key, kept by the contributor,
// addresses one immutable score. Retries always hit the same object.
import { cases, current, fields, idsFor, scoreboard, valid } from "../_benchmarks.js";
import data from "../_benchmarkData.cjs";
import { assign, budgetFor, lifetime, plausible } from "../_assignments.js";
import { localBoard, proof, published, signedResult } from "../_benchmarkBuilds.js";
import { digest, json, newToken } from "../_shares.js";

// Withdrawal keys must keep working when the board moves to a new suite.
const prefixFor = (request, env) => localBoard(request, env) ? "benchmarks/local/" : "benchmarks/published/";
const maxBytes = 2048;
const boardUrl = (request) => new URL("/api/benchmarks?ranking=time-" + current, request.url).href;

// One cached aggregate per edge location. Never cache individual submissions.
async function invalidate(request) {
  const cache = globalThis.caches?.default;
  if (cache) await cache.delete(boardUrl(request)).catch(() => {});
}

// Expand :: before taking the /64. Its position can vary within a subnet.
function networkOf(ip) {
  if (!ip.includes(":")) return ip;
  const [left, right] = ip.split("::").map((side) => side ? side.split(":") : []);
  const blocks = right ? [...left, ...Array(8 - left.length - right.length).fill("0"), ...right] : left;
  return blocks.slice(0, 4).map((v) => parseInt(v, 16)).join(":");
}

// Six starts per hour per network bucket. Rotate the coarse bucket
// every hour. No addresses or persistent client identifiers go into R2.
async function reserve(bucket, request) {
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const network = networkOf(ip);
  const hour = Math.floor(Date.now() / 3600000);
  const slot = (await digest(hour + "/" + network)).slice(0, 4);
  const path = "benchmarks/limits/" + slot;
  const last = await bucket.head(path);
  const record = last?.customMetadata;
  const count = Number(record?.hour) === hour ? Number(record.count) : 0;
  if (count >= 6) return false;
  // The condition also protects the limit when multiple uploads race.
  const onlyIf = last ? { etagMatches: last.etag } : new Headers({ "If-None-Match": "*" });
  const customMetadata = { hour: String(hour), count: String(count + 1) };
  return bucket.put(path, JSON.stringify(customMetadata), { onlyIf, customMetadata });
}

async function key(request, env) {
  const match = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("Authorization") || "");
  return match && prefixFor(request, env) + await digest(match[1]);
}

function checkRequest(request) {
  if (new URL(request.url).search) return json({ error: "Unexpected parameters." }, 400);
  if (request.headers.get("Content-Type") !== "application/json") return json({ error: "Expected JSON." }, 415);
  const length = Number(request.headers.get("Content-Length"));
  if (!length || length > maxBytes) return json({ error: "Expected a small benchmark request." }, 413);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const error = checkRequest(request);
  if (error) return error;
  const body = await request.text();
  const local = localBoard(request, env);
  const build = local ? null : await proof(request, body);
  if (!local && !build) return json({ error: "Official build required." }, 403);
  let plan;
  try { plan = JSON.parse(body); } catch { return json({ error: "Expected JSON." }, 400); }
  const budget = budgetFor(plan);
  if (!budget) return json({ error: "Unknown benchmark plan." }, 400);
  if (!await reserve(env.SHARES, request)) return json({ error: "Too many starts. Try again later." }, 429);

  if (build) {
    try {
      if (!await published(request, build)) return json({ error: "Unknown build." }, 403);
    } catch {
      return json({ error: "Release verification unavailable." }, 503);
    }
  }

  const board = await onRequestGet(context);
  if (!board.ok) return board;
  const parts = assign(plan, budget, (await board.json()).rows);
  const token = newToken();
  const ticket = JSON.stringify({ plan, parts, build, issued: Date.now() });
  const stored = await env.SHARES.put(prefixFor(request, env) + await digest(token), ticket, {
    onlyIf: new Headers({ "If-None-Match": "*" }),
    customMetadata: { ticket },
  });
  if (!stored) return json({ error: "Could not assign this run." }, 503);
  return json({ token, parts }, 201);
}

export async function onRequestPut({ request, env }) {
  const path = await key(request, env);
  if (!path) return json({ error: "Missing run token." }, 401);
  const error = checkRequest(request);
  if (error) return error;
  const raw = await request.text();
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "Expected JSON." }, 400); }
  if (!body || Object.keys(body).length !== 2 || !valid(body.summary)) {
    return json({ error: "Expected a benchmark result." }, 400);
  }
  const run = body.summary;
  const score = JSON.stringify(run, [...fields, ...idsFor(run.suite)]);
  const existing = (object) => object?.customMetadata?.score === score
    ? json({ published: true })
    : json({ error: "This run has already been used." }, 409);
  const prior = await env.SHARES.head(path);
  if (!prior) return json({ error: "Unknown run." }, 403);
  const { ticket: assignment, buildKey } = prior.customMetadata;
  const ticket = assignment && JSON.parse(assignment);
  const keyForRun = ticket ? ticket.build?.key : buildKey;
  if (!localBoard(request, env) && ((ticket && ticket.build?.version !== run.version) || !await signedResult(request, keyForRun, raw))) {
    return json({ error: "Invalid result signature." }, 403);
  }
  if (!ticket) return existing(prior);
  if (!plausible(ticket, run, body.milliseconds, Date.now())) {
    return json({ error: "This result did not match its assignment or timing limits." }, 422);
  }
  // Replace the assignment itself. Exactly one result can win a race, and
  // withdrawal removes both the score and the ability to submit it again.
  // The elapsed array is in assignment order. The results map is sorted by ID.
  const timings = JSON.stringify(Object.fromEntries(body.milliseconds.map((ms, i) => [ticket.parts[i], ms])));
  const stored = await env.SHARES.put(path, score, {
    onlyIf: { etagMatches: prior.etag },
    customMetadata: keyForRun ? { score, timings, buildKey: keyForRun } : { score, timings },
  });
  if (!stored) return existing(await env.SHARES.head(path));
  await invalidate(request);
  return json({ published: true }, 201);
}

export async function onRequestDelete({ request, env }) {
  if (new URL(request.url).search) return json({ error: "Unexpected parameters." }, 400);
  const path = await key(request, env);
  if (!path) return json({ error: "Missing submission key." }, 401);
  if (await env.SHARES.head(path)) {
    await env.SHARES.delete(path);
    await invalidate(request);
  }
  return json({ published: false });
}

export async function onRequestGet({ request, env, waitUntil }) {
  if (new URL(request.url).search) return json({ error: "Unknown leaderboard." }, 400);
  const cache = globalThis.caches?.default;
  const cached = await cache?.match(boardUrl(request));
  if (cached) return cached;
  const prefix = prefixFor(request, env);
  const scores = scoreboard();
  scores.reviewed(data.verified());
  let cursor;
  do {
    const page = await env.SHARES.list({ prefix, cursor, include: ["customMetadata"] });
    for (const item of page.objects) {
      if (item.customMetadata?.ticket) {
        const { issued } = JSON.parse(item.customMetadata.ticket);
        if (Date.now() - issued > lifetime) waitUntil(env.SHARES.delete(item.key));
        continue;
      }
      let run, timings;
      try {
        run = JSON.parse(item.customMetadata?.score);
        timings = JSON.parse(item.customMetadata?.timings ?? "{}");
      } catch {
        continue;
      }
      scores.community(run, timings);
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  const response = json({ suite: current,
    cases: cases.map(({ id, title, prompt }) => ({ id, title, prompt })), rows: scores.ranked() });
  if (cache) {
    response.headers.set("Cache-Control", "public, max-age=0, s-maxage=60");
    waitUntil(cache.put(boardUrl(request), response.clone()));
  }
  return response;
}

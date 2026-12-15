// No public report IDs. A random withdrawal key, kept by the contributor,
// addresses one immutable score. Retries always hit the same object.
import { add, advancedSuite, casesFor, fields, ranked, suite, valid } from "../_benchmarks.js";
import data from "../_benchmarkData.cjs";
import { digest, json } from "../_shares.js";

// Withdrawal keys must keep working when the board moves to a new suite.
const prefix = "benchmarks/results/";
const maxBytes = 2048;
const boardUrl = (request, id) => new URL("/api/benchmarks?suite=" + id, request.url).href;

// One cached aggregate per edge location. Never cache individual submissions.
async function invalidate(request) {
  const cache = globalThis.caches?.default;
  if (cache) await Promise.all([suite, advancedSuite].map((id) => cache.delete(boardUrl(request, id)).catch(() => {})));
}

// Expand :: before taking the /64. Its position can vary within a subnet.
function networkOf(ip) {
  if (!ip.includes(":")) return ip;
  const [left, right] = ip.split("::").map((side) => side ? side.split(":") : []);
  const blocks = right ? [...left, ...Array(8 - left.length - right.length).fill("0"), ...right] : left;
  return blocks.slice(0, 4).map((v) => parseInt(v, 16)).join(":");
}

// Six new results per hour per network bucket. Rotate the coarse bucket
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

async function key(request) {
  const match = /^Bearer ([a-f0-9]{32})$/.exec(request.headers.get("Authorization") || "");
  return match && prefix + await digest(match[1]);
}

export async function onRequestPut({ request, env }) {
  if (new URL(request.url).search) return json({ error: "Community submissions only." }, 400);
  const path = await key(request);
  if (!path) return json({ error: "Missing submission key." }, 401);
  if (request.headers.get("Content-Type") !== "application/json") return json({ error: "Expected JSON." }, 415);
  const length = Number(request.headers.get("Content-Length"));
  if (!length || length > maxBytes) return json({ error: "Expected a small score summary." }, 413);
  const run = await request.json().catch(() => null);
  if (!valid(run)) return json({ error: "Expected a complete Standard or Advanced result." }, 400);

  // The bounded score fits in metadata, so listing the board needs no
  // per-submission reads and never opens shared part files.
  const score = JSON.stringify(run, [...fields, ...casesFor(run.suite).map(({ id }) => id)]);
  const existing = (object) => object?.customMetadata?.score === score
    ? json({ published: true })
    : json({ error: "Withdraw the previous result before changing it." }, 409);
  const prior = await env.SHARES.head(path);
  if (prior) return existing(prior);
  if (!await reserve(env.SHARES, request)) {
    return json({ error: "Too many submissions. Try again later." }, 429);
  }
  const stored = await env.SHARES.put(path, score, {
    onlyIf: new Headers({ "If-None-Match": "*" }),
    customMetadata: { score },
  });
  if (!stored) return existing(await env.SHARES.head(path));
  await invalidate(request);
  return json({ published: true }, 201);
}

export async function onRequestDelete({ request, env }) {
  if (new URL(request.url).search) return json({ error: "Community submissions only." }, 400);
  const path = await key(request);
  if (!path) return json({ error: "Missing submission key." }, 401);
  if (await env.SHARES.head(path)) {
    await env.SHARES.delete(path);
    await invalidate(request);
  }
  return json({ published: false });
}

export async function onRequestGet({ request, env, waitUntil }) {
  const params = new URL(request.url).searchParams;
  const id = params.get("suite") ?? suite;
  const source = params.get("source") ?? "community";
  const cases = casesFor(id);
  if (!cases || !["community", "verified"].includes(source)) {
    return json({ error: "Unknown leaderboard." }, 400);
  }
  const tasks = cases.map(({ title, prompt }) => ({ title, prompt }));
  // Only a reviewed site change can update this snapshot. No public write
  // or R2 object participates, even if the model and settings are identical.
  if (source === "verified") {
    const verified = data.verified();
    const snapshot = verified.suites.find((s) => s.suite === id);
    if (!snapshot || snapshot.caseIds.length !== cases.length ||
        cases.some((c, i) => c.id !== snapshot.caseIds[i])) {
      return json({ error: "Verified scores are out of date." }, 503);
    }
    return json({ suite: id, cases: tasks, source, measuredOn: verified.measuredOn, rows: snapshot.rows });
  }
  const cache = globalThis.caches?.default;
  const cached = await cache?.match(boardUrl(request, id));
  if (cached) return cached;
  const groups = new Map();
  let cursor;
  do {
    const page = await env.SHARES.list({ prefix, cursor, include: ["customMetadata"] });
    for (const item of page.objects) {
      let run;
      try {
        run = JSON.parse(item.customMetadata?.score);
      } catch {
        continue;
      }
      if (run?.suite === id && valid(run)) add(groups, run);
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  const result = json({ suite: id, cases: tasks, source, rows: ranked(groups) });
  if (cache) {
    result.headers.set("Cache-Control", "public, max-age=0, s-maxage=60");
    waitUntil(cache.put(boardUrl(request, id), result.clone()));
  }
  return result;
}

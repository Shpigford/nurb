// No public report IDs. A random withdrawal key, kept by the contributor,
// addresses one immutable score. Retries always hit the same object.
import cases from "../../desktop/benchmarks/parts/cases.json" with { type: "json" };
import { digest, json } from "../_shares.js";

const suite = "standard-1";
// Withdrawal keys must keep working when the board moves to a new suite.
const prefix = "benchmarks/results/";
const agents = ["claude", "codex", "cursor", "grok", "opencode", "antigravity", "own"];
const fields = ["suite", "version", "agent", "model", "effort", "fast", "seconds", "results"];
const maxBytes = 2048;
const boardUrl = (request) => new URL("/api/benchmarks", request.url).href;

// One cached aggregate per edge location. Never cache individual submissions.
async function invalidate(request) {
  await globalThis.caches?.default.delete(boardUrl(request)).catch(() => {});
}
const validName = (s) => typeof s === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._:+/-]{0,95}$/.test(s)
  && !s.includes("//") && !s.includes("..") && !["auto", "default", "unknown"].includes(s.toLowerCase());

function valid(run) {
  return run?.suite === suite && Object.keys(run).length === fields.length && fields.every((f) => Object.hasOwn(run, f))
    && agents.includes(run.agent) && validName(run.model)
    && (run.effort === null || validName(run.effort) && run.effort.length <= 24)
    && (run.fast === null || typeof run.fast === "boolean")
    && typeof run.version === "string" && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(run.version)
    && Number.isInteger(run.seconds) && run.seconds > 0 && run.seconds <= cases.length * 600
    && run.results && Object.keys(run.results).length === cases.length
    && cases.every(({ id }) => typeof run.results[id] === "boolean");
}

async function key(request) {
  const match = /^Bearer ([a-f0-9]{32})$/.exec(request.headers.get("Authorization") || "");
  return match && prefix + await digest(match[1]);
}

export async function onRequestPut({ request, env }) {
  const path = await key(request);
  if (!path) return json({ error: "Missing submission key." }, 401);
  if (request.headers.get("Content-Type") !== "application/json") return json({ error: "Expected JSON." }, 415);
  const length = Number(request.headers.get("Content-Length"));
  if (!length || length > maxBytes) return json({ error: "Expected a small score summary." }, 413);
  const run = await request.json().catch(() => null);
  if (!valid(run)) return json({ error: "Expected a complete Standard result." }, 400);

  // The bounded score fits in metadata, so listing the board needs no
  // per-submission reads and never opens shared part files.
  const score = JSON.stringify(run, [...fields, ...cases.map(({ id }) => id)]);
  const stored = await env.SHARES.put(path, score, {
    onlyIf: new Headers({ "If-None-Match": "*" }),
    customMetadata: { score },
  });
  if (!stored && (await env.SHARES.head(path))?.customMetadata?.score !== score) {
    return json({ error: "Withdraw the previous result before changing it." }, 409);
  }
  await invalidate(request);
  return json({ published: true }, stored ? 201 : 200);
}

export async function onRequestDelete({ request, env }) {
  const path = await key(request);
  if (!path) return json({ error: "Missing submission key." }, 401);
  await env.SHARES.delete(path);
  await invalidate(request);
  return json({ published: false });
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = globalThis.caches?.default;
  const cached = await cache?.match(boardUrl(request));
  if (cached) return cached;
  const groups = new Map();
  let cursor;
  do {
    const page = await env.SHARES.list({ prefix, cursor, include: ["customMetadata"] });
    for (const item of page.objects) {
      const run = JSON.parse(item.customMetadata.score);
      if (run.suite !== suite) continue;
      const { agent, model, effort, fast, version } = run;
      const id = JSON.stringify([agent, model, effort, fast, version]);
      if (!groups.has(id)) {
        groups.set(id, {
          agent, model, effort, fast, version, runs: 0, passed: 0, seconds: 0,
          passes: cases.map(() => 0),
        });
      }
      const group = groups.get(id);
      group.runs++;
      group.seconds += run.seconds;
      cases.forEach(({ id }, i) => {
        if (run.results[id]) {
          group.passes[i]++;
          group.passed++;
        }
      });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  const rows = [...groups.values()].sort((a, b) =>
    b.passed / b.runs - a.passed / a.runs || b.runs - a.runs || a.model.localeCompare(b.model));
  const result = json({ suite, cases: cases.map(({ title, prompt }) => ({ title, prompt })), rows });
  if (cache) {
    result.headers.set("Cache-Control", "public, max-age=0, s-maxage=60");
    waitUntil(cache.put(boardUrl(request), result.clone()));
  }
  return result;
}

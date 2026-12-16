// Maintainer tool. Only run against manually reviewed local previews. No
// credentials, report IDs or per-run data belong in the site snapshot.
import { readFileSync, realpathSync } from "node:fs";
import { idsFor, valid } from "../../../functions/_benchmarks.js";

const [measuredOn, ...files] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(measuredOn) || files.length === 0) {
  throw new Error("Supply a measurement date (YYYY-MM-DD) and one reviewed bench summary export per run.");
}
const bySuite = new Map();
const seen = new Set();
for (const file of files) {
  const path = realpathSync(file);
  if (seen.has(path)) throw new Error("Each run can be included only once.");
  seen.add(path);
  const { summary, timings } = JSON.parse(readFileSync(path, "utf8"));
  if (!valid(summary)) throw new Error("Expected a benchmark summary.");
  const { agent, model, effort, fast, version, seconds, suite, results } = summary;
  const key = JSON.stringify([agent, model, effort, fast, version]);
  const ids = idsFor(suite).filter((id) => Object.hasOwn(results, id));
  const batch = JSON.stringify([suite, ids]);
  if (!bySuite.has(batch)) bySuite.set(batch, { suite, caseIds: ids, groups: new Map() });
  const { groups } = bySuite.get(batch);
  const row = groups.get(key) ?? { agent, model, effort, fast, version, runs: 0, passed: 0, seconds: 0, passes: ids.map(() => 0), samples: ids.map(() => []) };
  row.runs++;
  row.seconds += seconds;
  ids.forEach((id, i) => {
    const ms = timings?.[id];
    if (!Number.isInteger(ms) || ms < 1000 || ms > 600000) throw Error("Missing or invalid timing for " + id);
    if (results[id]) {
      row.samples[i].push(ms);
      row.passed++;
      row.passes[i]++;
    }
  });
  groups.set(key, row);
}
// Keep the distribution per part without linking times in run order.
for (const { groups } of bySuite.values()) {
  for (const { samples } of groups.values()) {
    for (const times of samples) times.sort((a, b) => a - b);
  }
}
const suites = [...bySuite.values()].map(({ suite, caseIds, groups }) => ({
  suite, caseIds, rows: [...groups.values()],
}));
console.log(JSON.stringify({ measuredOn, suites }, null, 2));

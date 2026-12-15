// Maintainer tool. Only run against manually reviewed local previews. No
// credentials, report IDs or per-run data belong in the site snapshot.
import { readFileSync, realpathSync } from "node:fs";
import { add, casesFor, ranked, valid } from "../../../functions/_benchmarks.js";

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
  const { summary } = JSON.parse(readFileSync(path, "utf8"));
  if (!valid(summary)) throw new Error("Expected a complete benchmark preview.");
  if (!bySuite.has(summary.suite)) bySuite.set(summary.suite, new Map());
  add(bySuite.get(summary.suite), summary);
}
const suites = [...bySuite].map(([suite, groups]) => ({
  suite, caseIds: casesFor(suite).map((c) => c.id), rows: ranked(groups),
}));
console.log(JSON.stringify({ measuredOn, suites }, null, 2));

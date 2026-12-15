import cases from "../desktop/benchmarks/parts/cases.json" with { type: "json" };
import advanced from "../desktop/benchmarks/parts/advanced.json" with { type: "json" };

export { cases };
export const suite = "standard-1";
export const advancedSuite = "advanced-1";
export const casesFor = (id) => id === suite ? cases : id === advancedSuite ? advanced : null;
export const fields = ["suite", "version", "agent", "model", "effort", "fast", "seconds", "results"];
const agents = ["claude", "codex", "cursor", "grok", "opencode", "antigravity", "own"];

const validName = (s) => typeof s === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._:+/-]{0,95}$/.test(s)
  && !s.includes("//") && !s.includes("..") && !["auto", "default", "unknown"].includes(s.toLowerCase());

export function valid(run) {
  const tasks = casesFor(run?.suite);
  return !!tasks && Object.keys(run).length === fields.length && fields.every((f) => Object.hasOwn(run, f))
    && agents.includes(run.agent) && validName(run.model)
    && (run.effort === null || validName(run.effort) && run.effort.length <= 24)
    && (run.fast === null || typeof run.fast === "boolean")
    && typeof run.version === "string" && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(run.version)
    && Number.isInteger(run.seconds) && run.seconds > 0 && run.seconds <= tasks.length * 600
    && run.results && Object.keys(run.results).length === tasks.length
    && tasks.every(({ id }) => typeof run.results[id] === "boolean");
}

// Rank only within one suite and source.
export function add(groups, run) {
  const { agent, model, effort, fast, version } = run;
  const tasks = casesFor(run.suite);
  const id = JSON.stringify([run.suite, agent, model, effort, fast, version]);
  if (!groups.has(id)) {
    groups.set(id, {
      agent, model, effort, fast, version, runs: 0, passed: 0, seconds: 0,
      passes: tasks.map(() => 0),
    });
  }
  const group = groups.get(id);
  group.runs++;
  group.seconds += run.seconds;
  tasks.forEach(({ id }, i) => {
    if (run.results[id]) {
      group.passes[i]++;
      group.passed++;
    }
  });
}

export function ranked(groups) {
  return [...groups.values()].sort((a, b) =>
    b.passed / b.runs - a.passed / a.runs || b.runs - a.runs || a.model.localeCompare(b.model));
}

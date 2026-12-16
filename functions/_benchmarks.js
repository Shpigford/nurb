import data from "./_benchmarkData.cjs";

export const { catalog } = data;
export const current = catalog.current;
export const cases = [...data.cases, ...data.advanced];
export const idsFor = (id, registry = catalog) => typeof id === "string" && Object.hasOwn(registry.sets, id)
  ? Object.keys(registry.sets[id].parts) : null;
export const fields = ["suite", "version", "agent", "model", "effort", "fast", "seconds", "results"];
const agents = ["claude", "codex", "cursor", "grok", "opencode", "antigravity", "own"];

const validName = (s) => typeof s === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._:+/-]{0,95}$/.test(s)
  && !s.includes("//") && !s.includes("..") && !["auto", "default", "unknown"].includes(s.toLowerCase());

export function validSettings(run) {
  return agents.includes(run.agent) && validName(run.model)
    && (run.effort === null || validName(run.effort) && run.effort.length <= 24);
}

function matchingIds(ids, suite, registry) {
  const tasks = idsFor(suite, registry);
  return !!tasks && ids.length > 0 && new Set(ids).size === ids.length
    && (registry.sets[suite].incremental === true || ids.length === tasks.length)
    && ids.every((id) => tasks.includes(id));
}

export function valid(run, registry = catalog) {
  if (!run?.results || typeof run.results !== "object" || Array.isArray(run.results)) return false;
  const ids = Object.keys(run.results);
  return matchingIds(ids, run.suite, registry) && Object.keys(run).length === fields.length && fields.every((f) => Object.hasOwn(run, f))
    && validSettings(run)
    && (run.fast === null || typeof run.fast === "boolean")
    && typeof run.version === "string" && /^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-(?:alpha|beta|rc)\.\d{1,4})?$/.test(run.version)
    && Number.isInteger(run.seconds) && run.seconds > 0 && run.seconds <= ids.length * 600
    && ids.every((id) => typeof run.results[id] === "boolean");
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Project old submissions and reviewed counts onto the active challenges by
// identity, never by array position or by the desktop release that ran them.
export function scoreboard(registry = catalog) {
  const active = registry.sets[registry.current];
  const ids = Object.keys(active.parts);
  const groups = new Map();

  function add(run, caseIds, passes, count, samples) {
    const set = registry.sets[run.suite];
    if (!set || set.generation !== active.generation) return;
    const { agent, model, effort, fast } = run;
    const key = JSON.stringify([agent, model, effort, fast]);
    let row = groups.get(key);
    caseIds.forEach((id, index) => {
      const i = ids.indexOf(id);
      if (i < 0 || active.parts[id] !== set.parts[id]) return;
      if (!row) {
        row = { agent, model, effort, fast, attempts: 0, passed: 0, durations: ids.map(() => []),
          totals: ids.map(() => 0), passes: ids.map(() => 0) };
        groups.set(key, row);
      }
      row.totals[i] += count;
      row.passes[i] += passes[index];
      row.attempts += count;
      row.passed += passes[index];
      for (const ms of samples?.[index] ?? []) {
        if (Number.isInteger(ms) && ms >= 1000 && ms <= 600000) row.durations[i].push(ms);
      }
    });
  }

  function community(run, timings = {}) {
    if (!valid(run, registry)) return;
    const keys = Object.keys(run.results);
    add(run, keys, keys.map((key) => Number(run.results[key])), 1,
      keys.map((key) => run.results[key] ? [timings[key]] : []));
  }

  function reviewed(snapshot) {
    for (const { suite, caseIds, rows } of snapshot.suites) {
      if (!matchingIds(caseIds, suite, registry)) {
        throw Error("Reviewed challenge IDs do not match the recorded set.");
      }
      for (const row of rows) {
        if (row.passes.length !== caseIds.length || !Number.isInteger(row.runs) || row.runs <= 0 ||
          !row.passes.every((n) => Number.isInteger(n) && n >= 0 && n <= row.runs)) {
          throw Error("Invalid reviewed results.");
        }
        if (row.samples && (row.samples.length !== caseIds.length ||
          row.samples.some((series, i) => !Array.isArray(series) || series.length !== row.passes[i]))) {
          throw Error("Reviewed times do not match successful attempts.");
        }
        add({ ...row, suite }, caseIds, row.passes, row.runs, row.samples);
      }
    }
  }

  function ranked() {
    const rows = [...groups.values()].map(({ durations, ...row }) => {
      const covered = row.totals.filter(Boolean).length;
      const score = covered === ids.length
        ? row.passes.reduce((sum, n, i) => sum + n / row.totals[i], 0) / ids.length : null;
      const partMs = durations.map(median);
      const timeSeconds = partMs.every((ms) => ms != null)
        ? Math.round(partMs.reduce((a, b) => a + b, 0) / 1000) : null;
      return { ...row, score, covered, partMs, timeSeconds, rank: null };
    });
    // No timing advantage for failing fast, missing a hard part or repeating easy ones.
    // Only compare speed when every model tied on accuracy has a full set of pass times.
    const accuracy = (r) => Math.round((r.score ?? -1) * 1e12);
    const untimed = new Set(rows.filter((r) => r.timeSeconds == null).map(accuracy));
    const compare = (a, b) => accuracy(b) - accuracy(a) ||
      (untimed.has(accuracy(a)) ? 0 : a.timeSeconds - b.timeSeconds);
    rows.sort((a, b) => compare(a, b) || b.covered - a.covered || b.attempts - a.attempts || a.model.localeCompare(b.model));
    rows.forEach((row, i) => {
      if (row.score != null) row.rank = i && !compare(rows[i - 1], row) ? rows[i - 1].rank : i + 1;
    });
    return rows;
  }

  return { community, reviewed, ranked };
}

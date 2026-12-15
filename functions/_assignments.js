// Only IDs travel to the runner. It always uses its own bundled prompts,
// fixtures and graders, even if the response is malformed.
import { catalog, current, idsFor, validSettings } from "./_benchmarks.js";

export const lifetime = 24 * 60 * 60 * 1000;

export function budgetFor(plan) {
  if (!plan || Object.keys(plan).length !== 5 || plan.suite !== current || !validSettings(plan)) return;
  return catalog.budgets.find((b) => b.minutes === plan.minutes);
}

// Claude resolves a family alias to the version reported by the session.
// Other agents select the actual ID in their config menu.
function matches(plan, row) {
  if (row.agent !== plan.agent || (plan.effort !== null && row.effort !== plan.effort)) return false;
  if (row.model === plan.model) return true;
  return plan.agent === "claude" && ["opus", "sonnet", "fable"].includes(plan.model)
    && row.model.startsWith("claude-" + plan.model + "-");
}

export function assign(plan, budget, rows) {
  const totals = new Map(idsFor(current).map((id) => [id, 0]));
  for (const row of rows) {
    if (!matches(plan, row)) continue;
    let index = 0;
    for (const id of totals.keys()) {
      totals.set(id, totals.get(id) + row.totals[index++]);
    }
  }
  // Interleave difficulty groups. Equal counts keep this mixed order.
  const offsets = crypto.getRandomValues(new Uint32Array(catalog.mix.length));
  const ids = [];
  const longest = Math.max(...catalog.mix.map((group) => group.length));
  for (let i = 0; i < longest; i++) {
    catalog.mix.forEach((group, j) => {
      if (i < group.length) ids.push(group[(i + offsets[j]) % group.length]);
    });
  }
  return ids.sort((a, b) => totals.get(a) - totals.get(b)).slice(0, budget.turns);
}

export function plausible(ticket, run, milliseconds, now) {
  const { plan, issued, parts } = ticket;
  if (!matches(plan, run) || plan.suite !== run.suite || now - issued > lifetime) return false;

  // A stopped run can only report a prefix. It cannot omit a failure in
  // the middle or swap a hard part for a different one.
  const n = Object.keys(run.results).length;
  if (n > parts.length || !parts.slice(0, n).every((id) => Object.hasOwn(run.results, id))) return false;
  if (!Array.isArray(milliseconds) || milliseconds.length !== n ||
      !milliseconds.every((t) => Number.isInteger(t) && t >= 1000 && t <= 600000)) return false;
  const spent = milliseconds.reduce((sum, ms) => sum + ms, 0);
  return Math.floor(spent / 1000) === run.seconds && spent <= plan.minutes * 60000
    && now - issued >= n * 1000 && spent <= now - issued + 1000;
}

const board = document.getElementById("scores");
const agents = { claude: "Claude", codex: "Codex", cursor: "Cursor", own: "Own model", grok: "Grok", antigravity: "Antigravity", opencode: "OpenCode" };

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function entry(row, rank, cases) {
  const out = el("details", null, "entry");
  const summary = el("summary");
  const model = el("span", row.model, "model");
  const fast = row.fast == null ? null : row.fast ? "Fast on" : "Fast off";
  const settings = [agents[row.agent], row.effort && row.effort + " effort", fast, "nurb " + row.version];
  model.append(el("small", settings.filter(Boolean).join(" · ")));
  const total = cases.length * row.runs;
  const percentage = (100 * row.passed / total).toFixed(1).replace(/\.0$/, "") + "%";
  const rate = el("span", null, "rate");
  const track = el("span", null, "track");
  const fill = el("span");
  fill.style.width = percentage;
  track.append(fill);
  rate.append(track, el("b", percentage));
  const seconds = Math.round(row.seconds / row.runs);
  const duration = Math.floor(seconds / 60) + "m " + String(seconds % 60).padStart(2, "0") + "s";
  summary.append(el("span", String(rank).padStart(2, "0"), "rank"), model,
    el("span", row.runs, row.runs === 1 ? "runs single" : "runs"), rate, el("span", duration, "time"));
  const details = el("div", null, "breakdown");
  const list = el("ol");
  cases.forEach(({ title }, i) => {
    const li = el("li", title);
    const passes = row.passes[i];
    li.append(el("span", passes + "/" + row.runs, "part-score" + (passes === row.runs ? " perfect" : "")));
    list.append(li);
  });
  details.append(el("p", row.passed + " of " + total + " parts passed. Each row shows passes across all runs."), list);
  out.append(summary, details);
  return out;
}

async function load() {
  try {
    const response = await fetch("/api/benchmarks");
    if (!response.ok) throw new Error();
    const { cases, rows } = await response.json();
    const tasks = document.getElementById("tasks");
    for (const { title, prompt } of cases) {
      const item = el("li");
      item.append(el("strong", title), prompt);
      tasks.querySelector("ol").append(item);
    }
    tasks.hidden = false;
    if (!rows.length) {
      const first = el("p", "No Standard runs have been shared yet.", "notice");
      const link = el("a", "Contribute the first run", "link");
      link.href = "#contribute";
      first.append(link);
      board.replaceChildren(first);
      return;
    }
    const runs = rows.reduce((sum, row) => sum + row.runs, 0);
    document.getElementById("count").textContent = runs + (runs === 1 ? " run" : " runs") + " · " + runs * cases.length + " parts";
    const header = el("div", null, "columns mono-cap");
    for (const label of ["#", "Model and settings", "Runs", "Pass rate", "Avg. time", ""]) header.append(el("span", label));
    board.replaceChildren(header);
    let rank = 1;
    rows.forEach((row, i) => {
      const prev = rows[i - 1];
      if (prev && prev.passed * row.runs !== row.passed * prev.runs) rank = i + 1;
      board.append(entry(row, rank, cases));
    });
  } catch {
    const error = el("p", "Couldn’t load the leaderboard.", "notice");
    const link = el("a", "Reload", "link");
    link.href = "/benchmarks";
    error.append(link);
    board.replaceChildren(error);
  }
}

load();

const board = document.getElementById("scores");
const agents = { claude: "Claude", codex: "Codex", cursor: "Cursor", own: "Own model", grok: "Grok", antigravity: "Antigravity", opencode: "OpenCode" };

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function time(seconds) {
  if (seconds == null) return "–";
  const minutes = Math.floor(seconds / 60);
  return minutes ? minutes + "m " + String(seconds % 60).padStart(2, "0") + "s" : seconds + "s";
}

function entry(row, cases) {
  const out = el("details", null, "entry");
  const summary = el("summary");
  const model = el("span", row.model, "model");
  const fast = row.fast == null ? null : row.fast ? "Fast on" : "Fast off";
  const settings = [agents[row.agent], row.effort && row.effort + " effort", fast];
  model.append(el("small", settings.filter(Boolean).join(" · ")));
  const rate = el("span", null, "rate");
  if (row.score == null) {
    rate.append(el("span", "Collecting", "pending"));
  } else {
    const rounded = (100 * row.score).toFixed(1).replace(/\.0$/, "");
    const percentage = rounded === "100" && row.passed < row.attempts ? ">99.9%" : rounded + "%";
    const track = el("span", null, "track");
    const fill = el("span");
    fill.style.width = row.score * 100 + "%";
    track.append(fill);
    rate.append(track, el("b", percentage));
  }
  summary.append(el("span", row.score == null ? "" : String(row.rank).padStart(2, "0"), "rank"), model,
    el("span", row.attempts, row.attempts === 1 ? "attempts single" : "attempts"), rate,
    el("span", time(row.timeSeconds), "time"),
    el("span", row.covered + "/" + cases.length, "coverage"));
  const details = el("div", null, "breakdown");
  const list = el("ol");
  cases.forEach(({ title }, i) => {
    const li = el("li", title);
    const passes = row.passes[i];
    const total = row.totals[i];
    const ms = row.partMs[i];
    li.append(el("span", ms == null ? "" : time(Math.round(ms / 1000)), "part-time"));
    li.append(el("span", total ? passes + "/" + total : "Untested", "part-score" + (total && passes === total ? " perfect" : "")));
    list.append(li);
  });
  const explanation = row.timeSeconds == null
    ? "The time estimate needs a successful attempt on every part."
    : "Times below are the median for each part’s successful attempts.";
  details.append(el("p", row.passed + " of " + row.attempts + " attempts passed. " + explanation), list);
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
    tasks.querySelector("summary").textContent = "Read the " + cases.length + " requests";
    tasks.hidden = false;
    if (!rows.length) {
      const first = el("p", "No results yet.", "notice");
      const link = el("a", "Contribute the first run", "link");
      link.href = "#contribute";
      first.append(link);
      board.replaceChildren(first);
      return;
    }
    const attempts = rows.reduce((sum, row) => sum + row.attempts, 0);
    document.getElementById("count").textContent = attempts + (attempts === 1 ? " attempt" : " attempts") + " · " + cases.length + " parts";
    const header = el("div", null, "columns mono-cap");
    for (const label of ["#", "Model and settings", "Attempts", "Accuracy", "Est. time", "Parts tested", ""]) header.append(el("span", label));
    board.replaceChildren(header);
    for (const row of rows) board.append(entry(row, cases));
  } catch {
    const error = el("p", "Couldn’t load the leaderboard.", "notice");
    const link = el("a", "Reload", "link");
    link.href = location.href;
    error.append(link);
    board.replaceChildren(error);
  }
}

load();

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
  const params = new URLSearchParams(location.search);
  const advanced = params.get("suite") === "advanced";
  const community = params.get("source") === "community";
  const source = community ? "community" : "verified";
  const suite = advanced ? "advanced" : "standard";
  const label = advanced ? "Advanced" : "Standard";
  for (const link of document.querySelectorAll(".sources a")) {
    if (link.dataset.source === source || link.dataset.suite === suite) link.setAttribute("aria-current", "page");
    const url = new URL(link.href);
    if (community && link.dataset.suite) url.searchParams.set("source", "community");
    if (advanced && link.dataset.source) url.searchParams.set("suite", "advanced");
    link.href = url.href;
  }
  const note = document.getElementById("source-note");
  note.textContent = community
    ? "Contributors choose which results to publish. These scores are self-reported."
    : "We ran these models in nurb and reviewed the results.";

  try {
    const query = new URLSearchParams({ source, suite: suite + "-1" });
    const response = await fetch("/api/benchmarks?" + query);
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (data.source !== source || data.suite !== query.get("suite")) throw new Error();
    const { cases, rows } = data;
    if (!community && data.measuredOn) {
      const date = new Date(data.measuredOn + "T12:00:00").toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
      const sample = rows.length && rows.every((r) => r.runs === 1) ? "One run per model. " : "";
      note.textContent = "Run by nurb on " + date + " using a development build. " + sample +
        (rows.length > 1 && rows.every((r) => r.passed === r.runs * cases.length)
          ? "All models passed every part. Accuracy was tied."
          : "Small samples can be misleading.");
    }
    const tasks = document.getElementById("tasks");
    for (const { title, prompt } of cases) {
      const item = el("li");
      item.append(el("strong", title), prompt);
      tasks.querySelector("ol").append(item);
    }
    tasks.querySelector("summary").textContent = "Read the " + cases.length + " requests";
    tasks.hidden = false;
    if (!rows.length) {
      const first = el("p", community ? "No " + label + " runs have been shared yet." : "No verified scores yet.", "notice");
      const link = el("a", community ? "Contribute the first run" : "View community results", "link");
      link.href = community ? "#contribute" : "/benchmarks?source=community";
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
    link.href = location.href;
    error.append(link);
    board.replaceChildren(error);
  }
}

load();

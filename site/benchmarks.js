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
  summary.append(el("span", row.score == null ? "" : String(rank).padStart(2, "0"), "rank"), model,
    el("span", row.attempts, row.attempts === 1 ? "attempts single" : "attempts"), rate,
    el("span", row.covered + "/" + cases.length, "coverage"));
  const details = el("div", null, "breakdown");
  const list = el("ol");
  cases.forEach(({ title }, i) => {
    const li = el("li", title);
    const passes = row.passes[i];
    const total = row.totals[i];
    li.append(el("span", total ? passes + "/" + total : "Untested", "part-score" + (total && passes === total ? " perfect" : "")));
    list.append(li);
  });
  const speed = row.timed ? " Averaged " + Math.round(row.seconds / row.timed) + " seconds per timed attempt." : "";
  details.append(el("p", row.passed + " of " + row.attempts + " attempts passed." + speed), list);
  out.append(summary, details);
  return out;
}

async function load() {
  const params = new URLSearchParams(location.search);
  const community = params.get("source") === "community";
  const source = community ? "community" : "verified";
  document.querySelector('[data-source="' + source + '"]').setAttribute("aria-current", "page");
  const note = document.getElementById("source-note");
  note.textContent = community
    ? "Community contributions. Models earn a rank once every part has been tested."
    : "We ran and reviewed these tests. Each part counts equally.";

  try {
    const response = await fetch("/api/benchmarks?source=" + source);
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (data.source !== source) throw new Error();
    const { cases, rows } = data;
    const tasks = document.getElementById("tasks");
    for (const { title, prompt } of cases) {
      const item = el("li");
      item.append(el("strong", title), prompt);
      tasks.querySelector("ol").append(item);
    }
    tasks.querySelector("summary").textContent = "Read the " + cases.length + " requests";
    tasks.hidden = false;
    if (!rows.length) {
      const first = el("p", community ? "No community results yet." : "No verified scores yet.", "notice");
      const link = el("a", community ? "Contribute the first run" : "View community results", "link");
      link.href = community ? "#contribute" : "/benchmarks?source=community";
      first.append(link);
      board.replaceChildren(first);
      return;
    }
    const attempts = rows.reduce((sum, row) => sum + row.attempts, 0);
    document.getElementById("count").textContent = attempts + (attempts === 1 ? " attempt" : " attempts") + " · " + cases.length + " parts";
    const header = el("div", null, "columns mono-cap");
    for (const label of ["#", "Model and settings", "Attempts", "Score", "Parts tested", ""]) header.append(el("span", label));
    board.replaceChildren(header);
    let rank = 1;
    rows.forEach((row, i) => {
      const prev = rows[i - 1];
      if (prev && row.score != null && Math.abs(prev.score - row.score) > 1e-12) rank = i + 1;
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

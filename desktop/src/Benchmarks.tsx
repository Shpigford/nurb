import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { Button } from "@nurb/ui";
import { AGENT_LABEL } from "./Chat";
import BenchmarkSetup from "./BenchmarkSetup";
import type { Target } from "./benchmarkCoverage";
import { comparable, settings, tally, type Report, type Summary } from "./benchmarkResults";
import BenchmarkReport from "./BenchmarkReport";
import { LeaderboardLink } from "./BenchmarkShare";

type Agent = { id: string };
const field = "h-9 min-w-0 truncate rounded-[3px] border border-line bg-ground px-2 text-[14px] text-ink";

function useSaved(id?: string) {
  const [data, setData] = useState<Report>();
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    setError("");
    if (id) void invoke<Report>("benchmark_report", { id }).then((r) => {
      if (current) setData(r);
    }).catch((e) => { if (current) setError(String(e)); });
    return () => { current = false; };
  }, [id]);
  return { report: data?.id === id ? data : undefined, error };
}

function option(row: Summary) {
  const when = new Date(row.started).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const model = settings(row);
  const suite = row.suite.split("-")[0];
  return <option key={row.id} value={row.id}>
    {when} · {suite[0].toUpperCase() + suite.slice(1)} · {row.complete ? row.passed + "/" + row.total : "Incomplete"} · {model === "Agent default" ? AGENT_LABEL[row.agent] : model}
  </option>;
}

function Results({ latest }: { latest?: Report }) {
  const [history, setHistory] = useState<Summary[]>([]);
  const [selected, setSelected] = useState<string>();
  const [baselineId, setOther] = useState<string>();
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    void invoke<Summary[]>("benchmark_history").then((rows) => {
      if (current) setHistory(rows);
    }).catch((e) => { if (current) setError(String(e)); });
    return () => { current = false; };
  }, []);
  const id = selected ?? latest?.id ?? history[0]?.id;
  const saved = useSaved(id === latest?.id ? undefined : id);
  const report = id === latest?.id ? latest : saved.report;
  const matches = report && tally(report.cases).complete
    ? history.filter((h) => h.complete && h.suite === report.suite && h.id !== id) : [];
  const base = useSaved(baselineId);
  const baseline = report && base.report && comparable(report, base.report) ? base.report : undefined;
  const failure = error || saved.error || base.error || (base.report && !baseline && "These runs have different challenges.");

  return (
    <>
      {history.length > 0 && (
        <div className={matches.length ? "grid grid-cols-2 gap-4" : ""}>
          <label className="flex min-w-0 flex-col gap-1">
            <span className="mono-caption uppercase text-muted">Saved run</span>
            <select aria-label="Saved run" className={field} value={id} onChange={(e) => { setSelected(e.target.value); setOther(undefined); }}>
              {latest && !history.some((h) => h.id === latest.id) && <option value={latest.id}>Latest run</option>}
              {history.map(option)}
            </select>
          </label>
          {matches.length > 0 && (
            <label className="flex min-w-0 flex-col gap-1">
              <span className="mono-caption uppercase text-muted">Compare with</span>
              <select aria-label="Compare with" className={field} value={baselineId ?? ""} onChange={(e) => setOther(e.target.value)}>
                <option value="">Select another run…</option>
                {matches.map(option)}
              </select>
            </label>
          )}
        </div>
      )}
      {failure && <p role="alert" className="text-fail">{failure}</p>}
      {report ? <BenchmarkReport report={report} baseline={baseline} /> : !history.length && !failure &&
        <p className="text-[14px] text-muted">Saved runs will appear here.</p>}
    </>
  );
}

export default function Benchmarks({ agents, initial, local, onSetup }: {
  agents: Agent[]; initial?: string; local: boolean; onSetup: () => void;
}) {
  const [suite, setSuite] = useState("standard");
  const [live, setLive] = useState<Report>();
  const [results, setResults] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let closed = false;
    let received = false;
    const off = listen<Report>("benchmark", ({ payload }) => {
      received = true;
      if (!closed) { setLive(payload); setResults(true); }
    });
    void off.then(() => invoke<Report | null>("benchmark_status")).then((r) => {
      if (r && !closed && !received) { setLive(r); setResults(r.running || !initial); }
    }).catch((e) => setError(String(e)));
    return () => { closed = true; void off.then((stop) => stop()); };
  }, [initial]);

  async function toggle(target?: Target) {
    setBusy(true);
    setError("");
    try {
      if (target) await invoke("benchmark_start", { suite, target });
      else await invoke("benchmark_stop");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  const running = live?.running;
  const submitting = running && tally(live.cases).complete;
  return (
    <section className="flex flex-col gap-4 px-7 pb-5">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-ground pt-5 pb-1">
        <h2 className="font-display text-[20px] tracking-tight text-ink">
          {submitting ? "Adding score to leaderboard" : running ? "Running benchmark"
            : results ? "Benchmark history" : "Run a benchmark"}
        </h2>
        {!running && <span className="ml-auto mr-2"><LeaderboardLink suite={suite} /></span>}
        {submitting ? null : running ? <Button onClick={() => toggle()} disabled={busy}>Stop</Button>
          : <Button onClick={() => { setError(""); setResults(!results); }}>{results ? "New run" : "History"}</Button>}
      </div>
      {error && <p role="alert" className="text-fail">{error}</p>}
      {running ? <BenchmarkReport report={live} /> : results ? <Results latest={live} />
        : agents.length && local ? <BenchmarkSetup agents={agents} initial={initial} suite={suite} setSuite={setSuite} onStart={toggle} disabled={busy} />
        : <div><Button onClick={onSetup}>{local ? "Set up an agent" : "Switch to a local engine"}</Button></div>}
    </section>
  );
}

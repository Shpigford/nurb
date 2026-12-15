import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { Button } from "@nurb/ui";
import { AGENT_LABEL } from "./Chat";
import type { ConfigRow } from "./useModelPicker";
import { comparable, picks, settings, tally, type Challenge, type Report, type Summary } from "./benchmarkResults";
import BenchmarkReport from "./BenchmarkReport";
import { LeaderboardLink } from "./BenchmarkShare";

type Agent = { id: string; account: string | null };
type Target = { agent: string; model: string | null };
const field = "h-9 min-w-0 truncate rounded-[3px] border border-line bg-ground px-2 text-[14px] text-ink";
const suites = { quick: "Quick · 3 parts", standard: "Standard · 15 parts", advanced: "Advanced · 3 parts" };

function Model({ agents, target, onChange, label }: {
  agents: Agent[]; target: Target; onChange: (target: Target) => void; label: string;
}) {
  const [config, setConfig] = useState<ConfigRow[]>([]);
  const { agent, model } = target;
  useEffect(() => {
    let current = true;
    setConfig([]);
    void invoke<ConfigRow[]>("chat_config", { agent, sessionId: null })
      .then((rows) => { if (current) setConfig(rows); })
      .catch(() => { /* An agent without a catalog can still use its chat settings. */ });
    return () => { current = false; };
  }, [agent]);

  const row = config.find((r) => r.category === "model");
  return (
    <div className="grid min-w-0 grid-cols-[35%_1fr] items-center gap-2">
      <select className={field} aria-label={label + " agent"} value={agent}
        onChange={(e) => onChange({ agent: e.target.value, model: null })}>
        {agents.map((a) => <option key={a.id} value={a.id}>{AGENT_LABEL[a.id]}</option>)}
      </select>
      {agent !== "own" && row?.options.length ? (
        <select className={field} aria-label={label + " model"} value={model ?? ""}
          onChange={(e) => onChange({ agent, model: e.target.value || null })}>
          <option value="">Chat settings · {picks(config.map((r) => [r.category, r.value]))}</option>
          {row.options.map((o) => <option key={o.value} value={o.value}>{o.name}</option>)}
        </select>
      ) : <span className="mono-caption truncate text-muted">
        {agent === "own" ? agents.find((a) => a.id === agent)?.account : "Chat settings"}
      </span>}
    </div>
  );
}

function Setup({ agents, initial, onStart, disabled }: {
  agents: Agent[]; initial: string; onStart: (suite: string, targets: Target[]) => void; disabled: boolean;
}) {
  const [suite, setSuite] = useState<keyof typeof suites>("quick");
  const [first, setFirst] = useState<Target>({ agent: initial, model: null });
  const [second, setSecond] = useState<Target>();
  const [cases, setCases] = useState<Challenge[]>([]);
  const [error, setError] = useState("");
  const target = agents.some((a) => a.id === first.agent) ? first : { agent: agents[0].id, model: null };

  useEffect(() => {
    let current = true;
    setCases([]);
    setError("");
    void invoke<Challenge[]>("benchmark_cases", { suite })
      .then((rows) => { if (current) setCases(rows); }).catch((e) => { if (current) setError(String(e)); });
    return () => { current = false; };
  }, [suite]);

  const targets = second ? [target, second] : [target];
  const duplicate = second && second.agent === target.agent && second.model === target.model;
  return (
    <>
      <p className="text-[13.5px] leading-[18px] text-muted">
        Keep working while your agent builds parts in a temporary library. Results stay local unless you choose to share them.
      </p>
      <div className="flex flex-col gap-2">
        <Model agents={agents} target={target} label="First" onChange={setFirst} />
        {second && <Model agents={agents} target={second} label="Second" onChange={setSecond} />}
        <div className="flex items-center justify-between gap-2">
          <select className={field} value={suite} aria-label="Suite"
            onChange={(e) => setSuite(e.target.value as keyof typeof suites)}>
            {Object.entries(suites).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <Button variant="ghost" onClick={() => setSecond(second ? undefined
            : { agent: agents.find((a) => a.id !== target.agent)?.id ?? target.agent, model: null })}>
            {second ? "Remove second" : "Compare models"}
          </Button>
          <Button variant="accent" size="md" disabled={disabled || !cases.length || duplicate}
            onClick={() => onStart(suite, targets)}>Run {cases.length * targets.length} parts</Button>
        </div>
        <p className="text-[12.5px] leading-4 text-muted">
          {second && "Models run one after the other. "}Up to 10 minutes per part. Provider charges or usage limits may apply.
        </p>
        {error && <p role="alert" className="text-fail">{error}</p>}
      </div>
      <ol>
        {cases.map((item, index) => (
          <li key={item.id} className="flex items-start gap-4 border-t border-line-soft py-3">
            <span className="font-display text-[24px] leading-7 text-muted/60">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="font-display text-[16px] text-ink">{item.title}</h3>
              <p className="mt-1 text-[13px] leading-[18px] text-muted">{item.prompt}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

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
  return <option key={row.id} value={row.id}>
    {when} · {row.suite[0].toUpperCase() + row.suite.split("-")[0].slice(1)} · {row.complete ? row.passed + "/" + row.total : "Incomplete"} · {model === "Agent default" ? AGENT_LABEL[row.agent] : model}
  </option>;
}

function Results({ latest }: { latest?: Report }) {
  const [history, setHistory] = useState<Summary[]>([]);
  const [selected, setSelected] = useState<string>();
  const [other, setOther] = useState<string>();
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
  const baselineId = other ?? matches.find((m) => m.id === report?.baseline)?.id;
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

export default function Benchmarks({ agents, initial, startNew, local, onSetup }: {
  agents: Agent[]; initial: string; startNew: boolean; local: boolean; onSetup: () => void;
}) {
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
      if (r && !closed && !received) { setLive(r); setResults(r.running || !startNew); }
    }).catch((e) => setError(String(e)));
    return () => { closed = true; void off.then((stop) => stop()); };
  }, [startNew]);

  async function toggle(suite?: string, targets?: Target[]) {
    setBusy(true);
    setError("");
    try {
      if (suite) await invoke("benchmark_start", { suite, targets });
      else await invoke("benchmark_stop");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  const running = live?.running;
  return (
    <section className="flex flex-col gap-4 px-7 pb-5">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-ground pt-5 pb-1">
        <h2 className="font-display text-[20px] tracking-tight text-ink">
          {running ? (live.paired ? "Model " + (live.baseline ? "2" : "1") + " of 2" : "Running benchmark")
            : results ? "Benchmark history" : "Benchmark models"}
        </h2>
        {!running && <span className="ml-auto mr-2"><LeaderboardLink /></span>}
        {running ? <Button onClick={() => toggle()} disabled={busy}>Stop</Button>
          : <Button onClick={() => { setError(""); setResults(!results); }}>{results ? "New run" : "History"}</Button>}
      </div>
      {error && <p role="alert" className="text-fail">{error}</p>}
      {running ? <BenchmarkReport report={live} /> : results ? <Results latest={live} />
        : agents.length && local ? <Setup agents={agents} initial={initial} onStart={toggle} disabled={busy} />
        : <div><Button onClick={onSetup}>{local ? "Set up an agent" : "Switch to a local engine"}</Button></div>}
    </section>
  );
}

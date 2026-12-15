import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button } from "@nurb/ui";
import { AGENT_LABEL } from "./Chat";
import { choices, counts, modelsFor, recommend, thinking, type Catalog, type Coverage, type Target } from "./benchmarkCoverage";
import type { Challenge } from "./benchmarkResults";
import type { ConfigRow } from "./useModelPicker";

const suites = [
  { id: "standard", name: "Standard", parts: 15, help: "Build, edit and repair everyday parts like brackets and trays." },
  { id: "advanced", name: "Advanced", parts: 3, help: "Build a controller enclosure, adjustable hinge mount and hollow elbow." },
];
const field = "mt-1 h-9 w-full min-w-0 truncate rounded-[3px] border border-line bg-ground px-2 text-[14px] text-ink disabled:text-muted";

async function config(agent: string, model: string | null) {
  return invoke<ConfigRow[]>("benchmark_config", { agent, model });
}

function useCatalog(ids: string) {
  const [data, setData] = useState<{ ids: string; catalog: Catalog }>();
  useEffect(() => {
    let current = true;
    const load = async (id: string) => [id, await config(id, null).catch(() => [])] as const;
    void Promise.all(ids.split(",").map(load)).then((pairs) => {
      if (current) setData({ ids, catalog: Object.fromEntries(pairs) });
    });
    return () => { current = false; };
  }, [ids]);
  return data?.ids === ids ? data.catalog : undefined;
}

// The model menu can come from cache. Thinking options can change on every
// model switch, so only use a reply for the exact selection still on screen.
function useLevels(agent: string, model: string | null) {
  const [data, setData] = useState<{ agent: string; model: string; rows: ConfigRow[] | null }>();
  useEffect(() => {
    if (!model) return;
    let current = true;
    void config(agent, model).catch(() => null).then((rows) => {
      if (current) setData({ agent, model, rows });
    });
    return () => { current = false; };
  }, [agent, model]);
  if (!model) return [];
  return data?.agent === agent && data.model === model ? data.rows : undefined;
}

function useCoverage(suite: string) {
  const [data, setData] = useState<{ suite: string; rows: Coverage[] | null }>();
  useEffect(() => {
    let current = true;
    void invoke<Coverage[]>("benchmark_coverage", { suite }).catch(() => null).then((rows) => {
      if (current) setData({ suite, rows });
    });
    return () => { current = false; };
  }, [suite]);
  return data?.suite === suite ? data.rows : undefined;
}

export default function BenchmarkSetup({ agents, initial, suite, setSuite, onStart, disabled }: {
  agents: { id: string }[]; initial?: string; suite: string; setSuite: (id: string) => void;
  onStart: (target: Target) => void; disabled: boolean;
}) {
  const [manual, setManual] = useState<Partial<Target> | undefined>(initial ? { agent: initial } : undefined);
  const [modelDraw] = useState(Math.random);
  const [levelDraw] = useState(Math.random);
  const [cases, setCases] = useState<Challenge[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    setCases([]);
    setError("");
    void invoke<Challenge[]>("benchmark_cases", { suite })
      .then((rows) => { if (current) setCases(rows); }).catch((e) => { if (current) setError(String(e)); });
    return () => { current = false; };
  }, [suite]);

  const catalog = useCatalog(agents.map((a) => a.id).join(","));
  const coverage = useCoverage(suite);
  const available = agents.filter(({ id }) => choices(catalog?.[id] ?? [], "model").length);
  const override = available.some((a) => a.id === manual?.agent) ? manual : undefined;
  const pinned = override?.agent;
  const candidates = pinned && catalog ? { [pinned]: catalog[pinned] } : catalog;
  const pick = candidates && coverage !== undefined ? recommend(candidates, coverage ?? [], modelDraw) : undefined;
  const agent = pick?.agent ?? "";
  const models = modelsFor(agent, catalog?.[agent] ?? []);
  const model = models.find((o) => o.value === override?.model)?.value ?? pick?.model ?? null;
  const options = useLevels(agent, model);
  const levels = choices(options ?? [], "thought_level");
  const effort = levels.find((o) => o.value === override?.effort)?.value
    ?? (model && thinking(coverage ?? [], agent, model, levels.map((o) => o.value), levelDraw));
  const selected = suites.find((s) => s.id === suite)!;
  const runs = model && coverage ? counts(coverage, agent, model, effort) : null;
  const loading = !catalog || coverage === undefined || options === undefined;

  return (
    <>
      <p className="text-[14px] leading-5 text-ink-soft">
        Help build the community leaderboard. Each completed run automatically adds its model, settings and score to nurb.app.
      </p>
      <fieldset className="flex flex-col divide-y divide-line-soft rounded-[5px] border border-line" aria-label="Benchmark">
        {suites.map(({ id, name, parts, help }) => (
          <label key={id} className={"flex cursor-pointer items-center gap-3 px-3.5 py-2.5 " +
            (suite === id ? "bg-accent-wash" : "hover:bg-raised/60")}>
            <input type="radio" name="suite" className="accent-accent" value={id} checked={suite === id} onChange={() => setSuite(id)} />
            <span className="grow">
              <span className="block text-[15px] font-medium text-ink">{name}</span>
              <span className="block text-[13px] leading-[18px] text-muted">{help}</span>
            </span>
            <span className="mono-caption shrink-0 text-ink-soft">{parts} parts</span>
          </label>
        ))}
      </fieldset>
      <div className="flex min-h-[96px] flex-col gap-2">
        <div className="flex min-h-6 items-center justify-between gap-2 text-[13px] text-muted" aria-live="polite">
          <span>{!catalog || coverage === undefined ? "Checking available models…"
            : !model ? "No specific models available. Check your agent connection and try again."
            : options === undefined ? "Checking thinking levels…"
            : options === null ? "Couldn’t check thinking levels. Choose another model."
            : runs === null ? "Published run counts unavailable."
            : <>
              {!override && <strong className="mr-2 font-medium text-accent-ink">Most needed</strong>}
              {runs} published {selected.name} {runs === 1 ? "run" : "runs"} with {effort ? "these settings" : "this model"}.
            </>}</span>
          {override && coverage && <button type="button" className="shrink-0 font-medium text-accent-ink hover:underline" onClick={() => setManual(undefined)}>Use most needed</button>}
        </div>
        {model && (
          <div className={"grid gap-3 " + (levels.length || options === undefined ? "grid-cols-[1fr_1.65fr_1fr]" : "grid-cols-[1fr_2fr]")}>
            <label className="min-w-0"><span className="mono-caption uppercase text-muted">Agent</span>
              <select className={field} aria-label="Agent" value={agent} onChange={(e) => setManual({ agent: e.target.value })}>
                {available.map((a) => <option key={a.id} value={a.id}>{AGENT_LABEL[a.id]}</option>)}
              </select>
            </label>
            <label className="min-w-0"><span className="mono-caption uppercase text-muted">Model</span>
              <select className={field} aria-label="Model" value={model} onChange={(e) => setManual({ agent, model: e.target.value })}>
                {models.map((o) => <option key={o.value} value={o.value}>{o.name}</option>)}
              </select>
            </label>
            {effort && (
              <label className="min-w-0"><span className="mono-caption uppercase text-muted">Thinking</span>
                <select className={field} aria-label="Thinking" value={effort} onChange={(e) => setManual({ agent, model, effort: e.target.value })}>
                  {levels.map((o) => <option key={o.value} value={o.value}>{o.name}</option>)}
                </select>
              </label>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-6 border-t border-line-soft pt-4">
        <p className="text-[13px] leading-[18px] text-muted">
          {selected.parts} agent turns · Up to 10 minutes per part. Provider limits or charges may apply. You can keep working during the run.
        </p>
        <Button variant="accent" size="md" disabled={disabled || loading || !model || options === null || cases.length !== selected.parts}
          onClick={() => model && onStart({ agent, model, effort })}>Run {selected.parts} parts</Button>
      </div>
      {error && <p role="alert" className="text-fail">{error}</p>}
      <details key={suite}>
        <summary className="mb-2 cursor-pointer text-[14px] font-medium text-ink-soft">Preview requests</summary>
        <ol>
          {cases.map((item, index) => (
            <li key={item.id} className="flex items-start gap-4 border-t border-line-soft py-3">
              <span className="font-display text-[24px] leading-7 text-muted">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-[16px] text-ink">{item.title}</h3>
                <p className="mt-1 text-[13px] leading-[18px] text-muted">{item.prompt}</p>
              </div>
            </li>
          ))}
        </ol>
      </details>
    </>
  );
}

import { useEffect, useState } from "react";
import { useIsDark } from "@nurb/ui";
import BenchmarkShare from "./BenchmarkShare";
import { AGENT_LABEL } from "./Chat";
import { picks, settings, tally, type Challenge, type Report } from "./benchmarkResults";

function duration(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function Result({ item, index, now, paired }: { item: Challenge; index: number; now: number; paired: boolean }) {
  const dark = useIsDark();
  const active = item.state === "running" || item.state === "grading";
  const color = active ? "text-accent-ink" : item.state === "passed" ? "text-pass"
    : ["failed", "error", "timeout"].includes(item.state) ? "text-fail" : "text-muted";
  const checks = Object.entries(item.checks);
  const errors = checks.filter(([, pass]) => !pass);
  return (
    <div className={"flex min-w-0 gap-3 " + (paired ? "items-start" : "items-center")}>
      <div className={"flex shrink-0 items-center justify-center rounded-[3px] bg-raised/60 " + (paired ? "h-[72px] w-[94px]" : "h-[86px] w-[116px]")}>
        {item.preview ? (
          <img className="size-full object-contain" alt={item.title} src={"data:image/png;base64," + (dark ? item.preview.dark : item.preview.light)} />
        ) : (
          <span className={"font-display text-[32px] " + (active ? "animate-pulse text-accent-ink" : "text-muted/50")}>
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!paired && <h3 className="font-display text-[16px] text-ink">{item.title}</h3>}
          <span className={"mono-caption uppercase " + color}>
            {item.state || "Waiting"} {item.started > 0 && duration(active ? now - item.started : item.elapsed)}
          </span>
        </div>
        {paired ? (
          <div className="mt-1 text-[12px] leading-4 text-muted">
            {errors.length === 0 ? checks.length + (checks.length === 1 ? " check passed" : " checks passed") : errors.map(([label]) => <p key={label}>{label}</p>)}
          </div>
        ) : checks.length ? (
          <>
            <details className="mt-1 text-[13px] leading-[18px] text-muted">
              <summary className="mono-caption cursor-pointer">Show request</summary>
              {item.prompt}
            </details>
            <ul className="mt-1 text-[13px] leading-[18px] text-ink-soft">
              {checks.map(([label, pass]) => (
                <li key={label}>
                  <span className={"mono-caption mr-2 " + (pass ? "text-pass" : "text-fail")}>{pass ? "PASS" : "FAIL"}</span>
                  {label}
                </li>
              ))}
            </ul>
          </>
        ) : <p className="mt-1 text-[13px] leading-[18px] text-muted">{item.prompt}</p>}
        {item.error && <p role="alert" className="mt-1 text-[13px] break-words text-fail">{item.error}</p>}
      </div>
    </div>
  );
}

function Score({ run }: { run: Report }) {
  const { passed, scored, complete } = tally(run.cases);
  return (
    <div className="min-w-0 grow basis-0 rounded-[3px] bg-raised px-3 py-2.5">
      <p className="break-words text-[14px] font-medium text-ink">{AGENT_LABEL[run.agent]} · {settings(run)}</p>
      <div className="mono-caption mt-1 flex flex-wrap justify-between gap-1 text-muted">
        <span className="text-ink">{passed}{complete && "/" + run.cases.length} passed · {complete ? duration(run.cases.reduce((sum, c) => sum + c.elapsed, 0)) : scored + " of " + run.cases.length + " checked"}</span>
      </div>
      {!!run.requested.length && picks(run.requested) !== settings(run) && (
        <p className="mono-caption mt-1 break-words text-muted">Requested {picks(run.requested)}</p>
      )}
      {!run.suite.startsWith("calibration-") && !run.running && !run.saveError && scored > 0 && <BenchmarkShare run={run} />}
    </div>
  );
}

export default function BenchmarkReport({ report, baseline }: { report: Report; baseline?: Report }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!report.running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [report.running]);
  const runs = baseline ? [report, baseline] : [report];
  return (
    <>
      {report.saveError && <p role="alert" className="text-fail">{report.saveError}</p>}
      <div className="flex gap-4">{runs.map((r) => <Score key={r.id} run={r} />)}</div>
      <ol>
        {report.cases.filter((c) => report.running || c.state).map((item, i) => (
          <li className="border-t border-line-soft py-3" key={item.id}>
            {baseline && (
              <details className="mb-2 text-[13px] text-muted">
                <summary className="cursor-pointer font-display text-[15px] text-ink">{item.title}</summary>
                {item.prompt}
              </details>
            )}
            <div className={baseline ? "grid grid-cols-2 gap-4" : ""}>
              {runs.map((r) => <Result key={r.id} item={r.cases.find((c) => c.id === item.id)!} index={i} now={now} paired={!!baseline} />)}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

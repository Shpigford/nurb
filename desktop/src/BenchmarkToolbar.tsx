import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, HeaderDivider } from "@nurb/ui";
import BenchmarkSetup from "./BenchmarkSetup";
import { useBenchmark } from "./BenchmarkSession";
import { tally } from "./benchmarkResults";

export default function BenchmarkToolbar({ agents, local, onDetails, onSetup }: {
  agents: { id: string }[]; local: boolean; onDetails: () => void; onSetup: () => void;
}) {
  const { live, toggle, busy, error } = useBenchmark();
  const [anchor, setAnchor] = useState<DOMRect>();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const running = live?.running;
  useEffect(() => {
    if (!anchor) return;
    const close = () => setAnchor(undefined);
    if (running) return close();
    function outside(e: PointerEvent) {
      const node = e.target as Node;
      if (!panel.current?.contains(node) && !trigger.current?.contains(node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close();
        trigger.current?.focus();
      }
    }
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    panel.current?.focus();
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
    };
  }, [anchor, running]);

  const action = "chrome flex h-full shrink-0 items-center gap-2 px-3 text-[14px] font-medium text-muted hover:text-ink";
  const total = live?.cases.length ?? 0;
  const done = live ? tally(live.cases).scored : 0;
  const finishing = running && (done === total || live.cases.some((c) => c.state === "stopped" || c.error));
  const failed = live?.saveError || live?.cases.find((c) => c.error)?.error || live?.submissionError;
  return (
    <>
      {running ? (
        <>
          <button type="button" className={action} onClick={onDetails} title="View benchmark progress">
            <span className="size-2 rounded-full bg-accent motion-safe:animate-pulse" />
            <span className="max-[1150px]:hidden">Benchmarks</span>
            <span className="mono-value text-ink">{finishing ? "Finishing…" : done + "/" + total}</span>
          </button>
          {!finishing && <button type="button" aria-label="Stop benchmark" title="Stop benchmark"
            className={action + " hover:text-fail"} onClick={() => toggle()} disabled={busy}>
            <span className="size-2.5 rounded-[1px] bg-current" />
            <span className="max-[1150px]:hidden">Stop</span>
          </button>}
        </>
      ) : (
        <button type="button" ref={trigger} className={action} aria-expanded={!!anchor} aria-haspopup="dialog"
          aria-label="Benchmarks" title="Benchmarks"
          onClick={(e) => setAnchor(anchor ? undefined : e.currentTarget.getBoundingClientRect())}>
          <span className="border-y-[5px] border-l-[8px] border-y-transparent border-l-current" />
          <span className="max-[1000px]:hidden">Benchmarks</span>
          {failed && <span className="size-1.5 rounded-full bg-fail" />}
        </button>
      )}
      <HeaderDivider />
      {anchor && !running && createPortal(
        <div ref={panel} role="dialog" aria-label="Benchmarks" tabIndex={-1}
          className="panel fixed z-50 flex w-[440px] max-w-[calc(100vw-24px)] flex-col gap-4 overflow-auto bg-ground p-5 outline-none"
          style={{ top: anchor.bottom + 8, left: Math.max(12, Math.min(anchor.left, innerWidth - 452)), maxHeight: innerHeight - anchor.bottom - 20 }}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[20px] tracking-tight text-ink">Benchmarks</h2>
            <button type="button" onClick={() => { setAnchor(undefined); onDetails(); }}
              className="text-[13px] font-medium text-accent-ink hover:underline">{live ? "View results" : "Details"}</button>
          </div>
          {failed && <p role="alert" className="text-[13px] text-fail">{failed}</p>}
          {error && <p role="alert" className="text-[13px] text-fail">{error}</p>}
          {agents.length && local ? <BenchmarkSetup agents={agents} compact />
            : <Button onClick={() => { setAnchor(undefined); onSetup(); }}>{local ? "Set up an agent" : "Switch to a local engine"}</Button>}
        </div>, document.body)}
    </>
  );
}

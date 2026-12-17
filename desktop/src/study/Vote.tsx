import { useEffect, useRef, useState } from "react";
import { Button, IconButton } from "@nurb/ui";
import { rotation } from "../../../study/public/rotate.mjs";
import { useStudy } from "./context";
import { goal, type Card } from "./evidence";
import { host } from "./session";

function Design({ id, view, onLoad, onError, compact, disabled, pick, side }: {
  id: string; view: number; compact: boolean; disabled: boolean; side: string;
  onLoad: () => void; onError: () => void; pick: () => void;
}) {
  const element = useRef<HTMLSpanElement>(null);
  const [turned, setTurned] = useState(false);
  const renderer = useRef<ReturnType<typeof rotation> | null>(null);
  useEffect(() => {
    if (compact) return;
    const viewer = rotation(element.current!, () => setTurned(true));
    renderer.current = viewer;
    viewer.show(host + "/rotation/" + id + "-" + view + ".bin");
    return () => viewer.destroy();
  }, [id, compact, view]);
  return (
    <div className="study-option">
      <button type="button" className="study-plate" aria-label={"Pick " + side} disabled={disabled} onClick={pick}>
        <span className="study-frame" ref={element}>
          <img draggable={false} referrerPolicy="no-referrer" src={host + "/models/" + id + "-" + view + ".webp?v=2"}
            alt="" onLoad={onLoad} onError={onError} />
        </span>
        <span className="study-letter">{side}</span>
      </button>
      {turned && <Button className="absolute top-2 right-2" onClick={() => {
        renderer.current?.reset();
        setTurned(false);
      }}>Reset view</Button>}
    </div>
  );
}

function Pair({ card, compact = false }: { card: Card; compact?: boolean }) {
  const { play, open, busy, offline } = useStudy();
  const [view, setView] = useState(0);
  const [attempt, retry] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [error, setError] = useState(false);
  const disabled = loaded < 2 || error || busy || offline;
  function reload(next: number) {
    setLoaded(0);
    setError(false);
    retry(attempt + 1);
    setView(next);
  }
  return (
    <>
      <div className="study-pair">
        {(["A", "B"] as const).map((side, i) => {
          const id = i ? card.b : card.a;
          return <Design key={id + "-" + view + "-" + attempt} id={id} side={side} view={view} compact={compact}
            disabled={disabled} onLoad={() => setLoaded(n => n + 1)} onError={() => setError(true)}
            pick={() => {
              if (compact) open("vote");
              void play(side);
            }} />;
        })}
      </div>
      {compact && error && <button className="study-link shrink-0 text-xs" onClick={() => reload(view)}>Try again</button>}
      {!compact && <div className="flex shrink-0 items-center gap-3">
        <Button onClick={() => reload(1 - view)}>{card.views[1 - view]}</Button>
        {error
          ? <button className="study-link mr-auto" onClick={() => reload(view)}>The pictures didn’t load. Try again</button>
          : <span className="mono-caption mr-auto text-muted">Drag to rotate · Click to pick</span>}
        <Button disabled={disabled} onClick={() => void play("neither")}>Neither</Button>
        <Button disabled={busy || offline} onClick={() => void play("skip")}>Skip</Button>
      </div>}
    </>
  );
}

export function StudyCard() {
  const { card, open, dismiss, dismissed, count, offline, outdated, failed, start, tab } = useStudy();
  useEffect(() => { if (!dismissed && !tab && count < 12) start(); }, [dismissed, count, start, tab]);
  if (dismissed || offline || outdated || failed || !card || count >= 12) return null;
  const left = 12 - count;
  return (
    <aside className="study-invite mr-4 mb-3 flex shrink-0 items-center gap-4 rounded-[6px] border border-panel-edge bg-ground py-2.5 pr-2.5 pl-4 text-ink">
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <h2 className="font-display text-[15px] leading-5 font-bold tracking-[-0.02em]">Which AI matches your taste?</h2>
        <p className="mt-0.5 max-w-full truncate text-[13px] leading-[18px] text-muted" title={card.prompt}>
          Which {card.title.toLowerCase()} would you print?
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Button onClick={() => open("vote")}>Compare in 3D</Button>
          <span className="mono-caption whitespace-nowrap text-muted">{left} {left === 1 ? "pick" : "picks"} left · Anonymous</span>
        </div>
      </div>
      <Pair compact key={card.a + card.b} card={card} />
      <IconButton icon="xmark" label="Dismiss" className="self-start" onClick={dismiss} />
    </aside>
  );
}

// A short message with one way forward, centered where the pair would be.
function Notice({ children, action, onAction }: { children: string; action?: string; onAction?: () => void }) {
  return (
    <div className="m-auto flex max-w-[44ch] flex-col items-center gap-3 text-center">
      <p className="text-muted">{children}</p>
      {action && <Button onClick={onAction}>{action}</Button>}
    </div>
  );
}

const unlocks: Record<number, string> = { 12: "your breakdown", 25: "your thinking levels", 50: "your model results" };

export function Vote() {
  const { card, count, start, offline, failed, play } = useStudy();
  useEffect(start, [start]);
  if (offline) return <Notice>Voting needs a connection. Your saved results are still in the other tabs.</Notice>;
  if (failed) return <Notice action="Check your last pick and resume" onAction={() => void play()}>The study didn’t answer, so your last pick may not have been saved.</Notice>;
  if (!card) return <Notice>Loading designs…</Notice>;
  const next = goal(count);
  return (
    <div className="study-vote flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 items-end justify-between gap-8">
        <div className="min-w-0">
          <p className="mono-caption text-muted">{card.title}</p>
          <h2 className="mt-1 font-display text-[18px] leading-6 font-bold tracking-[-0.02em] text-balance">{card.prompt}</h2>
        </div>
        <div className="flex w-40 shrink-0 flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="mono-value text-ink">{count}{next && " / " + next}</span>
            <span className="mono-caption text-muted">picks</span>
          </div>
          {next && <div className="study-meter" role="progressbar" aria-label={"Picks until " + unlocks[next]}
            aria-valuemin={0} aria-valuemax={next} aria-valuenow={count}>
            <span style={{ width: (count / next) * 100 + "%" }} />
          </div>}
          <p className="text-xs leading-4 text-muted">{next ? "Until " + unlocks[next] : "Every result is unlocked"}</p>
        </div>
      </div>
      <Pair key={card.a + card.b} card={card} />
      <p className="shrink-0 border-t border-line-soft pt-3 text-xs leading-4 text-muted">
        Only A and B count toward your result. Votes are anonymous. Your parts and chats stay private.
      </p>
    </div>
  );
}

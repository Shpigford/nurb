import { useEffect, useState } from "react";
import { Button, Icon } from "@nurb/ui";
import { link } from "@nurb/workbench/ToolFields";
import { Drawing } from "./JoinQuestion";
import { many, publicSystems, type PublicSystem } from "./joining";

const PAUSE_MS = 200;

/** Beside the chat of a new system: the ones that are there, to make parts for instead. Nothing while there are none, or no connection. */
export default function SystemsThere({ onMake }: { onMake: (system: PublicSystem) => Promise<void> }) {
  const [found, setFound] = useState<{ systems: PublicSystem[]; all: number } | null>(null);
  const [typed, setTyped] = useState("");
  const [every, setEvery] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    const timer = setTimeout(() => void publicSystems({ words: typed.trim(), few: !every && !typed.trim() }).then((now) => live && setFound(now), () => {}), found ? PAUSE_MS : 0);
    return () => { live = false; clearTimeout(timer); };
  }, [typed, every]);
  if (!found?.all) return null;
  const make = (system: PublicSystem) => {
    setOpening(system.id);
    setError(null);
    onMake(system).catch((e) => setError((e as { says?: string })?.says ?? "That didn’t work. Try again.")).finally(() => setOpening(null));
  };
  return (
    <div className="absolute inset-0 overflow-y-auto overscroll-contain">
      <section aria-label="Systems that are there" className="mx-auto flex min-h-full max-w-[1000px] flex-col justify-center gap-[22px] px-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-balance text-ink">Or make parts for one that’s there</h2>
          <p className="text-[15px] leading-[22px] text-ink-soft">Everything other people made for it fits yours, too.</p>
        </div>
        {error ? <p role="alert" className="text-[14px] leading-5 text-fail">{error}</p> : null}
        {found.systems.length ? (
          <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
            {found.systems.map((system) => (
              <li key={system.id} className="flex max-w-[330px] min-w-0 flex-col overflow-hidden rounded-[8px] border border-panel-edge bg-ground">
                <span className="grid h-[200px] place-items-center border-b border-line-soft"><Drawing of={system.id} name={system.picture} className="max-h-[168px] max-w-[84%] object-contain" /></span>
                <span className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-5">
                  <span className="flex flex-col gap-px">
                    <span className="truncate text-[16px] leading-[22px] font-semibold text-ink">{system.title}</span>
                    <span className="truncate text-[13px] leading-[19px] text-muted">By {system.by.shown}</span>
                  </span>
                  {system.about ? <span className="line-clamp-2 text-[14px] leading-5 text-pretty wrap-anywhere text-ink-soft">{system.about}</span> : null}
                </span>
                <span className="flex items-center justify-between gap-3 px-4 pb-4">
                  <span className="text-[13px] leading-[18px] text-muted tabular-nums">{many(system.parts, "part")}</span>
                  <Button variant="ink" size="md" disabled={opening !== null} onClick={() => make(system)}>{opening === system.id ? "One moment…" : "Make a part"}</Button>
                </span>
              </li>
            ))}
          </ul>
        ) : <p role="status" className="text-[15px] leading-[22px] text-ink">{`No system here is called “${typed.trim()}”.`}</p>}
        {found.all > 3 ? (
          <div className="flex items-center gap-[18px]">
            <label className="flex h-10 w-[300px] items-center gap-2.5 rounded-[5px] border border-panel-edge bg-ground px-3 focus-within:border-accent">
              <Icon name="search" className="shrink-0 text-muted" />
              <input type="search" aria-label="Find a system" placeholder="Find a system" value={typed} onChange={(e) => setTyped(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[14px] leading-5 text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:appearance-none" />
            </label>
            {every || typed.trim() ? null : <button type="button" className={`${link} text-[14px]! text-ink!`} onClick={() => setEvery(true)}>All {found.all} systems</button>}
          </div>
        ) : null}
      </section>
    </div>
  );
}

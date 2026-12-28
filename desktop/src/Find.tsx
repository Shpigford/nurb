import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, FloatingHeader, HeaderCell, HeaderDivider, Icon, Lockup, PRINTER, Stage, StageWaiting } from "@nurb/ui";
import { drawingOf } from "@nurb/workbench/toolKinds";
import { haveOf } from "@nurb/workbench/starterPicks";
import { link, Tick } from "@nurb/workbench/ToolFields";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { useOwned } from "@nurb/workbench/useOwned";
import WindowControls, { TrafficLights } from "./WindowControls";
import OtherProjectPage from "./OtherProjectPage";
import Tile from "./Tile";
import { findOthers, otherPicture, whyNot, type OtherProject } from "./others";

const MINE = "nurb.find.my-tools";
const PAUSE_MS = 250;

type Found = { projects: OtherProject[]; next: string | null };

/** Other people's projects, newest first, and the page of each one before somebody opens it. */
export default function Find({ hidden, tabs, onHome, onNewPart, onTaken, onTools, onDesign }: {
  hidden: boolean;
  /** What is open, the same cells as on every other screen. */
  tabs: ReactNode;
  onHome: () => void;
  onNewPart: () => void;
  /** The copy is in the library. */
  onTaken: (projectId: string, part: string) => Promise<void>;
  /** Opens the tools in Settings. */
  onTools: () => void;
  /** Starts a new part with this in its chat's box. */
  onDesign: (word: string) => void;
}) {
  const [owned] = useOwned();
  const have = owned ? Object.keys(haveOf(owned)) : [];
  const equipped = have.length > 0 || Boolean(owned?.tools.length);
  const [wish, setWish] = useState(() => {
    try {
      return localStorage.getItem(MINE) !== "no";
    } catch {
      return true;
    }
  });
  const mine = equipped && wish;
  const only = (on: boolean) => {
    setWish(on);
    try {
      localStorage.setItem(MINE, on ? "yes" : "no");
    } catch {
      // Remembered for this session only.
    }
  };
  const [typed, setTyped] = useState("");
  const [words, setWords] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setWords(typed.trim()), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [typed]);

  const [found, setFound] = useState<Found | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<OtherProject | null>(null);
  const asked = useRef(0);
  // The tools as they are now decide what fits, so a new one asks again.
  const tools = mine ? JSON.stringify([owned?.tools.map((tool) => tool.name), owned?.printers.length, owned?.has_printer]) : "";
  const search = useCallback((after?: Found) => {
    const turn = ++asked.current;
    setBusy(true);
    setError("");
    findOthers({ words, mine, next: after?.next })
      .then(
        ({ projects, next }) => {
          if (turn !== asked.current) return;
          // One that came out meanwhile moves the pages on, and the same project can come twice.
          const before = after?.projects ?? [];
          setFound({ projects: [...before, ...projects.filter((one) => !before.some((had) => had.id === one.id))], next });
        },
        (e) => {
          if (turn !== asked.current) return;
          setError(whyNot(e));
          // What is on screen would be the answer to another question.
          if (!after) setFound(null);
        },
      )
      .finally(() => { if (turn === asked.current) setBusy(false); });
  }, [words, mine, tools]);
  // Undefined until the tools are known, which decides what is asked for.
  const known = owned !== undefined;
  useEffect(() => { if (!hidden && known) search(); }, [hidden, known, search]);

  const nothing = found && !found.projects.length;
  return (
    <Stage
      dragRegion
      header={
        <FloatingHeader
          dragRegion
          start={
            <>
              <TrafficLights />
              <HeaderCell>
                <Lockup onNavigate={onHome} />
              </HeaderCell>
              <HeaderDivider />
              {tabs}
            </>
          }
          end={
            <div className="flex h-full shrink-0 items-center">
              <div className="px-3">
                {/* On a project's own page, the one thing to press is Open. */}
                <Button variant={open ? "outline" : "accent"} size="md" icon="plus" onClick={onNewPart}>New part</Button>
              </div>
              <WindowControls />
            </div>
          }
        />
      }
    >
      {open ? <OtherProjectPage key={open.id} project={open} onBack={() => setOpen(null)} onTaken={onTaken} /> : null}
      {/* Kept while a project is looked at, so Back is where they were. */}
      <div hidden={open !== null} className={open ? undefined : "@container -mr-4 -mb-4 min-w-0 flex-1 overflow-y-auto pr-8 pb-8 pl-4"}>
        <div className="flex items-end justify-between gap-6 pt-4">
          <div className="min-w-0">
            <h1 className="font-display text-[30px] leading-9 font-bold tracking-[-0.03em] text-ink">Find something to make</h1>
            <p className="mt-1 text-[15px] leading-[22px] text-pretty text-ink-soft">By other people, free to build. Open one, and the copy is yours to change.</p>
          </div>
          <label className="flex h-11 w-[300px] shrink-0 items-center gap-2.5 rounded-[4px] border border-panel-edge bg-ground px-3.5 focus-within:border-accent">
            <Icon name="search" className="text-ink-soft" />
            <input
              type="search"
              aria-label="Search other people’s projects"
              placeholder="Bench, hook, lamp…"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[15px] leading-[22px] text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
          </label>
        </div>
        <div className="mt-5 mb-5 flex h-8 items-center gap-4">
          {equipped ? (
            <>
              <label className="flex items-center gap-2.5 text-[14px] leading-5 font-medium text-ink">
                <Tick checked={mine} onChange={only} />
                Only what I can make with my tools
              </label>
              <span className="flex items-center gap-2" title={have.join(", ")}>
                {[...new Set(have.map((tool) => (tool === PRINTER ? "3d-printer" : drawingOf(tool))))].map((tool) => <ToolPicture key={tool} tool={tool} size={28} />)}
              </span>
            </>
          ) : known ? (
            <button type="button" className={link} onClick={onTools}>Add your tools to see only what you can make</button>
          ) : null}
          <span className="ml-auto text-[14px] leading-5 text-on-stage-muted">Newest first</span>
        </div>
        {error ? (
          <div role="alert" className="flex items-center gap-4 pb-6">
            <p className="text-[15px] leading-[22px] text-ink">{error}</p>
            <Button onClick={() => search()}>Try again</Button>
          </div>
        ) : null}
        {!found ? (
          error ? null : <StageWaiting title="Looking for projects" doing="Getting the newest ones" />
        ) : nothing ? (
          error || busy ? null : (
            <div className="flex flex-col items-start gap-4 pt-6">
              <h2 role="status" className="font-display text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-balance wrap-anywhere text-ink">
                {`Nothing here yet${words ? ` for “${words}”` : ""}${mine ? " with your tools" : ""}.`}
              </h2>
              <div className="flex gap-2">
                {mine ? <Button variant="ink" size="md" onClick={() => only(false)}>Show it for all tools</Button> : null}
                {words ? <Button size="md" onClick={() => onDesign(words)}>Ask nurb to design one</Button> : null}
              </div>
            </div>
          )
        ) : (
          <>
            <ul className="grid grid-cols-3 gap-x-6 gap-y-[26px] @min-[1000px]:grid-cols-4">
              {found.projects.map((one) => (
                <li key={one.id} className="flex min-w-0">
                  <Tile title={one.title} picture={one.picture ? otherPicture(one.id, one.picture) : null} photo={one.photo} lines={[one.made_with, `By ${one.by.shown}`]} onOpen={() => setOpen(one)} />
                </li>
              ))}
            </ul>
            {found.next ? (
              <div className="flex justify-center pt-8">
                <Button size="md" disabled={busy} onClick={() => search(found)}>{busy ? "Getting more…" : "Show more"}</Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </Stage>
  );
}

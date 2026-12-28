import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { Button, duration, ease, Icon, StageWaiting, useIsDark } from "@nurb/ui";
import type { Owned, PrinterProfile } from "@nurb/workbench/api";
import type { Have, Reach, StarterPick } from "@nurb/workbench/starterPicks";
import { link } from "@nurb/workbench/ToolFields";
import { answered, type Draft } from "@nurb/workbench/toolsDraft";
import { pictureOf, useStarters } from "@nurb/workbench/useStarters";
import { findOthers, otherPicture, type OtherProject } from "./others";
import Tile from "./Tile";
import { MachineRows, tilesOf, ToolTiles } from "./ToolWall";

const OUT = ease.out as [number, number, number, number];

/** The library before its first part: what somebody makes things with, while nurb doesn't know, and finished parts to start from. */
export default function EmptyLibrary({ question, have, reach, onPick, onDescribe, hidden, onFind }: {
  /** Absent once nurb knows a tool. */
  question?: QuestionProps;
  /** Null while nobody knows, for something of everything. */
  have: Have | null;
  /** How far their machines reach, so nothing is offered that doesn't fit. */
  reach: Reach;
  onPick: (pick: StarterPick) => Promise<void>;
  /** Puts the cursor in the chat. */
  onDescribe: () => void;
  hidden: boolean;
  /** Opens other people's projects, or one of them. Absent while there is no site with projects. */
  onFind?: (project?: OtherProject) => void;
}) {
  // Until the question is answered nurb knows no tool, so there is something of everything.
  const others = useOthers(Boolean(onFind) && !hidden, !question && have !== null, JSON.stringify(have));
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(768);
  const still = useReducedMotion() === true;
  useLayoutEffect(() => {
    const node = box.current!;
    // The right gutter is the scrollbar's. Hidden behind another screen there is no width, and the last one stands.
    const measure = () => { if (node.offsetWidth) setRoom(node.offsetWidth - 16); };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(node);
    return () => watch.disconnect();
  }, []);
  const width = Math.min(768, room);
  const picks = useStarters(have, reach, true);
  return (
    <div ref={box} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-4">
      <div style={{ width, marginLeft: (room - width) / 2 }} className="flex flex-col">
        {onFind && others === undefined ? null : onFind && others?.length ? (
          <div className="flex flex-col items-center gap-1 pt-3 pb-6 text-center">
            <h2 className="font-display text-[30px] leading-9 font-bold tracking-[-0.03em] text-ink">What could you make?</h2>
            <p className="max-w-[660px] text-[15px] leading-[22px] text-balance text-ink-soft">Made by other people{question || have === null ? "" : ", with the tools you have"}. Open one and change it, or describe your own in the chat.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-[3px] pt-1.5 pb-[18px] text-center">
            <h2 className="font-display text-[20px] leading-[26px] text-ink">Empty shelf. What’s rattling around your bench?</h2>
            <p className="text-[13px] leading-[19px] text-ink-soft">{picks && !picks.length ? "Describe a part in the chat." : "Describe a part in the chat, or start from a finished one."}</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {question ? (
            <motion.div key="question" exit={still ? undefined : { height: 0, opacity: 0 }} transition={{ duration: still ? 0 : duration.settle, ease: OUT }} className="overflow-hidden">
              <Question {...question} follow={onFind && others?.length ? "Tick what you have, and nurb shows what you can make with it." : "Tick what you have. The parts below follow."} onDone={async () => {
                await question.onDone();
                // The question goes, so the keyboard goes on at the parts.
                box.current?.querySelector<HTMLElement>("ul button")?.focus({ preventScroll: true });
              }} narrow={width < 652} />
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="pt-4">
          {onFind && others === undefined ? (
            <StageWaiting title="Looking for projects" doing="Getting the newest ones" />
          ) : onFind && others?.length ? (
            <>
              <ul className="grid grid-cols-3 gap-x-4 gap-y-6">
                {others.map((one) => (
                  <li key={one.id} className="flex min-w-0">
                    <Tile title={one.title} picture={one.picture ? otherPicture(one.id, one.picture) : null} photo={one.photo} lines={[one.made_with, `By ${one.by.shown}`]} onOpen={() => onFind(one)} />
                  </li>
                ))}
              </ul>
              <div className="flex justify-center pt-7"><Button size="md" onClick={() => onFind()}>Show all of them</Button></div>
            </>
          ) : picks ? <Cards picks={picks} width={width} four={Boolean(question)} onPick={onPick} onDescribe={onDescribe} /> : null}
        </div>
      </div>
    </div>
  );
}

const SHOWN = 6;

/** The newest projects of other people for the empty library. Undefined while nurb asks, and none when the site doesn't
 *  answer or nothing fits: then the finished parts that come with nurb stand there. */
function useOthers(asks: boolean, mine: boolean, tools: string): OtherProject[] | undefined {
  const [others, setOthers] = useState<OtherProject[]>();
  useEffect(() => {
    if (!asks) return;
    let live = true;
    findOthers({ mine }).then(({ projects }) => { if (live) setOthers(projects.slice(0, SHOWN)); }, () => { if (live) setOthers((had) => had ?? []); });
    return () => { live = false; };
  }, [asks, mine, tools]);
  return others;
}

type QuestionProps = {
  owned: Owned;
  printers: PrinterProfile[];
  draft: Draft;
  setDraft: (draft: Draft) => void;
  /** Rejects with what to say. */
  onDone: () => Promise<void>;
  onFind: () => void;
  onManage: () => void;
};

function Question({ owned, printers, draft, setDraft, onDone, onFind, onManage, narrow, follow }: QuestionProps & { narrow: boolean; /** What ticking does. */ follow: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const still = useReducedMotion() === true;
  const change = (next: Partial<Draft>) => {
    setDraft({ ...draft, ...next });
    setError("");
  };
  // A tool that isn't on the wall gets its box from the link, or with the first machine's row.
  const [typing, setTyping] = useState(false);
  const section = useRef<HTMLElement>(null);
  useEffect(() => { if (typing) section.current?.querySelector<HTMLElement>('input[type="text"]')?.focus({ preventScroll: true }); }, [typing]);
  const rows = typing || draft.other !== "" || tilesOf(owned).some((tool) => tool.models && draft.ticked.includes(tool.name));
  const done = async () => {
    setBusy(true);
    try {
      await onDone();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <section ref={section} aria-label="What do you make things with?" className="overflow-hidden rounded-[6px] border border-panel-edge bg-ground">
      <div className="flex min-h-[65px] items-center justify-between gap-4 pr-3.5 pl-4">
        <div className="flex flex-col gap-px">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">What do you make things with?</h3>
          <p role={error ? "alert" : undefined} className={clsx("text-[13px] leading-[18px]", error ? "text-fail" : "text-ink-soft")}>{error || <>{follow}{rows ? null : <> <button type="button" className={link} onClick={() => setTyping(true)}>Add another tool</button></>}</>}</p>
        </div>
        {answered(draft) ? <Button size="md" variant="ink" className="h-8! px-3.5!" disabled={busy} onClick={() => void done()}>{busy ? "Saving…" : "Done"}</Button> : null}
      </div>
      <fieldset disabled={busy} className="min-w-0">
        <div className="border-t border-line"><ToolTiles owned={owned} draft={draft} change={change} small narrow={narrow} /></div>
        <AnimatePresence initial={false}>
          {rows ? (
            <motion.div key="rows" initial={still ? false : { height: 0 }} animate={{ height: "auto" }} exit={still ? undefined : { height: 0 }} transition={{ duration: still ? 0 : duration.settle, ease: OUT }} className="overflow-hidden">
              <div className="border-t border-line px-4 py-1">
                <MachineRows owned={owned} printers={printers} draft={draft} change={change} onFind={onFind} onManage={onManage} />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </fieldset>
    </section>
  );
}

function Cards({ picks, width, four, onPick, onDescribe }: { picks: StarterPick[]; width: number; four: boolean; onPick: (pick: StarterPick) => Promise<void>; onDescribe: () => void }) {
  const dark = useIsDark();
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState("");
  const columns = width >= 620 && (four || picks.length + 1 >= 8) ? 4 : 3;
  const left = columns - (picks.length % columns);
  const row = left === columns;
  const open = async (pick: StarterPick) => {
    setOpening(pick.starter.name);
    setError("");
    try {
      await onPick(pick);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    setOpening(null);
  };
  const card = "chrome flex min-w-0 rounded-[6px] border border-panel-edge text-left transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return (
    <section aria-label="Start from a finished part">
      {error ? <p role="alert" className="pb-3 text-center text-[13px] leading-[18px] text-fail">{error}</p> : null}
      <ul className={clsx("grid gap-3", columns === 4 ? "grid-cols-4" : "grid-cols-3")}>
        {picks.map((pick) => {
          const { name, title } = pick.starter;
          return (
            <li key={name} className="flex min-w-0">
              <button type="button" disabled={opening !== null} onClick={() => void open(pick)} className={clsx(card, "w-full flex-col disabled:hover:border-panel-edge")}>
                <img src={pictureOf(pick, dark)} alt="" draggable={false} className={clsx("mx-1.5 mt-1 aspect-[4/3] w-[calc(100%-12px)] object-contain transition-opacity", opening && opening !== name && "opacity-50")} />
                <span className="mt-1.5 flex h-[46px] w-full flex-col justify-end gap-px px-3 pb-2.5">
                  <span className="truncate text-[13px] leading-[18px] font-semibold text-ink">{opening === name ? "Opening…" : title}</span>
                  {pick.line ? <span title={pick.line} className="truncate text-[12px] leading-[17px] text-ink-soft">{pick.line}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
        <li style={{ gridColumn: `span ${left}` }} className="flex min-w-0">
          <button type="button" onClick={onDescribe} className={clsx(card, "w-full border-dashed", row ? "h-[60px] items-center gap-3 px-4" : "flex-col px-3 pb-2.5")}>
            <span className={clsx("flex text-muted", !row && "w-full flex-1 items-center justify-center pt-3.5")}><Icon name="plus" /></span>
            <span className="flex flex-col gap-px">
              <span className="text-[13px] leading-[18px] font-semibold text-ink">{picks.length ? "Something else" : "Describe a part"}</span>
              <span className="text-[12px] leading-[17px] text-ink-soft">{picks.length ? "Describe it in the chat, and nurb designs it with you." : "Say what you want in the chat, and nurb designs it with you."}</span>
            </span>
          </button>
        </li>
      </ul>
    </section>
  );
}

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { duration, ease, PRINTER, toolUnits, type CommonTool } from "@nurb/ui";
import type { Owned, PrinterProfile } from "@nurb/workbench/api";
import ModelPicker from "@nurb/workbench/ModelPicker";
import { Bit, field, link, Reach, Tick } from "@nurb/workbench/ToolFields";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { both, drawingOf } from "@nurb/workbench/toolKinds";
import { chose, isMore, NOT_LISTED, NONE, saved, type Choice, type Draft } from "@nurb/workbench/toolsDraft";

const OUT = ease.out as [number, number, number, number];

/** What each tool does when it is ticked, in the way its drawing stands: a saw goes along its cut, a drill down. Once, and never on its own. */
const along = (x: number, y: number) => ["translate(0, 0)", `translate(${x}px, ${y}px)`, `translate(${-x}px, ${-y}px)`, `translate(${x}px, ${y}px)`, "translate(0, 0)"];
const MOVES: Record<string, string[]> = {
  "hand-saw": along(5, 2.5),
  "circular-saw": along(-4, 2),
  jigsaw: along(4, 2),
  router: along(4, -2),
  "table-saw": along(3, -1.5),
  "cnc-machine": along(1.5, 0.75),
  "shaper-origin": along(4, -2),
  "3d-printer": along(1.5, 0),
  drill: ["rotate(0)", "rotate(-1.5deg)", "rotate(1.5deg)", "rotate(-1.5deg)", "rotate(1.5deg)", "rotate(0)"],
};
const HOP = ["translateY(0)", "translateY(-4px)", "translateY(0)"];
function use(tile: HTMLElement, tool: string) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  tile.querySelector("img")?.animate?.({ transform: MOVES[tool] ?? HOP }, { duration: MOVES[tool] ? 480 : 240, easing: "ease-in-out" });
}

/** What stands on the wall: the printer first, then the engine's list. */
export const tilesOf = (owned: Owned): CommonTool[] => [owned.printer, ...owned.common];

// The last tile, for what has none. With it there are twelve, which fill two rows or three.
const OTHER = "Other";

/** Every tool to tick, six in a row. `small` is the library's, where the box is beside the drawing so that the names fit, and `narrow` has four in a row. */
export function ToolTiles({ owned, draft, change, small = false, narrow = false }: {
  owned: Owned;
  draft: Draft;
  change: (next: Partial<Draft>) => void;
  small?: boolean;
  narrow?: boolean;
}) {
  const across = narrow ? 4 : 6;
  const corner = small && !narrow;
  const names = [...tilesOf(owned).map(({ name }) => name), OTHER];
  return (
    <div className={clsx("grid", narrow ? "grid-cols-4" : "grid-cols-6", !small && "overflow-hidden rounded-[6px] border border-line")}>
      {names.map((name, at) => {
        const ticked = name === OTHER ? isMore(draft) : draft.ticked.includes(name);
        const tick = <Tick checked={ticked} onChange={(on) => change(name === OTHER ? { more: on } : { ticked: on ? [...draft.ticked, name] : draft.ticked.filter((had) => had !== name) })} />;
        return (
          <label
            key={name}
            onChange={(event) => { if (event.target instanceof HTMLInputElement && event.target.checked) use(event.currentTarget, drawingOf(name)); }}
            className={clsx(
              "relative flex flex-col justify-between border-line has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent",
              // The lines between the tiles, which the box around them completes.
              small ? "h-[86px] pt-2 pr-[11px] pb-[9px] pl-3" : clsx("px-3 pt-2.5 pb-[11px]", at < across ? "h-[122px]" : "h-[121px]"),
              at < names.length - across && "border-b",
              (at + 1) % across !== 0 && "border-r",
              ticked ? "bg-picked" : "bg-ground hover:bg-raised",
            )}
          >
            <ToolPicture tool={drawingOf(name)} size={small ? 56 : 96} className={corner ? "self-start" : "self-center"} />
            <span className="flex items-center justify-between gap-1">
              <span className="text-[13px] leading-[18px] font-medium whitespace-nowrap text-ink">{name}</span>
              {corner ? <span className="absolute top-2.5 right-2.5 flex">{tick}</span> : tick}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function Row({ label, first, children }: { label: string; first: boolean; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={clsx("flex h-12 items-center gap-3.5", !first && "border-t border-line-soft")}>
      <span className="w-[118px] shrink-0 text-[13px] leading-[18px] font-medium text-ink">{label}</span>
      {children}
    </div>
  );
}

/** The tiles that ask for something once they are ticked. */
const asks = (tool: CommonTool) => Boolean(tool.models || tool.usual_bit);
export const hasRows = (owned: Owned, draft: Draft) => isMore(draft) || tilesOf(owned).some((tool) => asks(tool) && draft.ticked.includes(tool.name));

/** A row for each ticked machine with its model and how much it takes, and one to type what isn't on the wall. */
export function MachineRows({ owned, printers, draft, change, onFind, onManage, printerPicker }: {
  owned: Owned;
  printers: PrinterProfile[];
  draft: Draft;
  change: (next: Partial<Draft>) => void;
  /** Looks for a Bambu printer. */
  onFind: () => void;
  /** Opens the printers in Settings. */
  onManage: () => void;
  printerPicker?: (button: HTMLButtonElement | null) => void;
}) {
  const still = useReducedMotion() === true;
  const units = toolUnits(owned.unit);
  const { kept } = saved(owned);
  const choose = (tool: string, choice: Choice) => change(chose(draft, owned.common, tool, choice));
  const detail = (tool: CommonTool): ReactNode => {
    if (tool.name === PRINTER && printers.length) {
      return (
        <>
          <span className="min-w-0 truncate text-[13px] leading-[18px] text-ink-soft">
            {both(printers.map((printer) => printer.name))}
            {printers.length === 1 && owned.printers[0] ? `, prints up to ${owned.printers[0].reach[units]}` : ""}
          </span>
          <button type="button" className={link} onClick={onManage}>Manage printers</button>
        </>
      );
    }
    const choice = draft.choices[tool.name] ?? NONE;
    if (tool.usual_bit) return <Bit tool={tool} choice={choice} own={kept[tool.name]} units={units} onChange={(next) => choose(tool.name, next)} />;
    return (
      <>
        <ModelPicker
          label={tool.name}
          models={tool.models ?? []}
          value={choice.model}
          onChange={(next) => choose(tool.name, { model: next, size: choice.typing ? ["", ""] : choice.size })}
          buttonRef={tool.name === PRINTER ? printerPicker : undefined}
        />
        <Reach tool={tool} choice={choice} own={kept[tool.name]} units={units} onChange={(next) => choose(tool.name, next)} />
        {tool.name === PRINTER && (!choice.model || choice.model === NOT_LISTED) ? <button type="button" className={link} onClick={onFind}>Find a Bambu on your network</button> : null}
      </>
    );
  };
  const rows = tilesOf(owned).filter((tool) => asks(tool) && draft.ticked.includes(tool.name));
  return (
    <>
      <AnimatePresence initial={false}>
        {rows.map((tool, index) => (
          <motion.div
            key={tool.name}
            initial={still ? false : { height: 0 }}
            animate={{ height: "auto" }}
            exit={still ? undefined : { height: 0 }}
            transition={{ duration: still ? 0 : duration.settle, ease: OUT }}
            className="overflow-hidden"
          >
            <Row label={tool.name} first={index === 0}>{detail(tool)}</Row>
          </motion.div>
        ))}
      </AnimatePresence>
      {isMore(draft) ? (
        <Row label="Other" first={rows.length === 0}>
          <input
            type="text"
            // Only for somebody who just ticked it.
            autoFocus={draft.more === true}
            aria-label="Other"
            autoComplete="off"
            maxLength={200}
            placeholder="Band saw, sander, heat gun…"
            value={draft.other}
            onChange={(event) => change({ other: event.target.value })}
            className={clsx(field, "min-w-0 flex-1")}
          />
        </Row>
      ) : null}
    </>
  );
}

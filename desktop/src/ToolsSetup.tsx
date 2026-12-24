import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { Button, ConfirmDialog, duration, ease, Icon, PRINTER, toolUnits, type CommonTool } from "@nurb/ui";
import { addFirstPrinter, dismissTools, removePrinter, setUpTools, type Owned, type PrinterProfile } from "@nurb/workbench/api";
import ModelPicker from "@nurb/workbench/ModelPicker";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { drawingOf } from "@nurb/workbench/toolKinds";
import { NOT_LISTED, NONE, parts, rowsOf, saved, sides, type Choice, type Draft } from "@nurb/workbench/toolsDraft";

const OUT = ease.out as [number, number, number, number];

const both = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

function Tile({ name, at, ticked, onChange }: { name: string; at: number; ticked: boolean; onChange: (ticked: boolean) => void }) {
  return (
    <label
      className={clsx(
        "flex flex-col justify-between border-line px-3 pt-2.5 pb-[11px] has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent",
        // The lines between the tiles, which the box around them completes.
        at < 5 ? "h-[122px] border-b" : "h-[121px]",
        at % 5 < 4 && "border-r",
        ticked ? "bg-picked" : "bg-ground hover:bg-raised",
      )}
    >
      <ToolPicture tool={drawingOf(name)} size={96} className="self-center" />
      <span className="flex items-center justify-between gap-1">
        <span className="text-[13px] leading-[18px] font-medium whitespace-nowrap text-ink">{name}</span>
        {/* Drawn here, because macOS takes the box off a ticked one while the window is behind another. */}
        <span className="relative grid size-4 shrink-0 place-items-center text-ground">
          <input
            type="checkbox"
            checked={ticked}
            onChange={(event) => onChange(event.target.checked)}
            className="absolute inset-0 appearance-none rounded-[3px] bg-ground shadow-[inset_0_0_0_1.5px_var(--color-faint)] outline-none checked:bg-ink checked:shadow-none"
          />
          {ticked ? <Icon name="check" className="pointer-events-none relative size-2.5" /> : null}
        </span>
      </span>
    </label>
  );
}

const link = "chrome -mb-px shrink-0 border-b border-panel-edge text-[13px] leading-[18px] font-medium text-ink-soft hover:border-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const box = "h-8 rounded-[4px] border border-line bg-ground px-[11px] text-[13px] leading-[18px] text-ink placeholder:text-muted hover:border-panel-edge focus:border-accent focus:outline-none";

function Row({ label, first, children }: { label: string; first: boolean; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={clsx("flex items-center gap-3.5", "h-12", !first && "border-t border-line-soft")}>
      <span className="w-[118px] shrink-0 text-[13px] leading-[18px] font-medium text-ink">{label}</span>
      {children}
    </div>
  );
}

/** What somebody makes things with: every tool on one wall, and the model of a machine once it is ticked. */
export default function ToolsSetup({ owned, printers, draft, setDraft, atPrinter, onFind, onManage, take, close }: {
  owned: Owned;
  printers: PrinterProfile[];
  draft: Draft;
  setDraft: (draft: Draft) => void;
  /** Open with the printer's model in focus. */
  atPrinter: boolean;
  /** Looks for a Bambu printer. Absent where the engine can't. */
  onFind?: () => void;
  onManage: () => void;
  take: (owned: Owned) => void;
  /** `saved` is false when they left without saving. */
  close: (saved: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const save = useRef<HTMLButtonElement>(null);
  const printerPicker = useRef<HTMLButtonElement | null>(null);
  const [width, setWidth] = useState<number>();
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const still = useReducedMotion() === true;
  const busy = width !== undefined;
  // What it was opened on. A printer found from here doesn't turn it into another dialog.
  const [again] = useState(() => owned.tools.length > 0 || printers.length > 0 || owned.has_printer === true);
  const units = toolUnits(owned.units);
  const tiles: CommonTool[] = [owned.printer, ...owned.common];
  const ticked = (name: string) => draft.ticked.includes(name);
  const count = draft.ticked.length + parts(draft.other).length;
  const { kept } = saved(owned);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    if (atPrinter) printerPicker.current?.focus();
    return () => node.close();
  }, []);

  const change = (next: Partial<Draft>) => {
    setDraft({ ...draft, ...next });
    setError("");
  };
  const choose = (tool: string, choice: Choice) => change({ choices: { ...draft.choices, [tool]: choice } });
  const leave = () => {
    // The question about a printer is on top, and Escape answers that one.
    if (busy || removing) return;
    if (!again && !owned.dismissed) dismissTools().then(take, () => {});
    close(false);
  };
  const store = async () => {
    setWidth(save.current?.offsetWidth);
    setError("");
    try {
      if (!ticked(PRINTER)) for (const printer of printers) await removePrinter(printer.id ?? printer.name);
      const model = draft.choices[PRINTER]?.model;
      // The model alone. Its row in the rail offers the connection.
      if (ticked(PRINTER) && model && model !== NOT_LISTED) await addFirstPrinter(model);
      const { rows, other } = rowsOf(draft, owned);
      take(await setUpTools(rows, other));
      close(true);
    } catch (e) {
      // A lost connection has only the browser's words, which help nobody.
      setError(e instanceof Error && e.name === "ApiError" && !e.message.startsWith("/api/") ? e.message : "nurb couldn’t save your tools. Try again.");
      setWidth(undefined);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (printers.length && !ticked(PRINTER)) setRemoving(true);
    else void store();
  };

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
    const model = tool.models?.find((one) => one.name === choice.model);
    // A size somebody typed for this very model stays theirs.
    const own = kept[tool.name]?.model === choice.model && choice.model ? kept[tool.name] : undefined;
    const reach = (own ?? model)?.reach?.[units];
    const unsure = tool.name !== PRINTER && (own ?? model)?.sure === false;
    const boxes = (choice.model === NOT_LISTED || choice.typing) && tool.name !== PRINTER;
    return (
      <>
        <ModelPicker
          label={tool.name}
          models={tool.models ?? []}
          value={choice.model}
          onChange={(next) => choose(tool.name, { model: next, size: choice.typing ? ["", ""] : choice.size })}
          buttonRef={tool.name === PRINTER ? (button) => { printerPicker.current = button; } : undefined}
        />
        {reach && !boxes ? (
          <>
            <span className="min-w-0 truncate text-[13px] leading-[18px] text-ink-soft">
              {tool.name === PRINTER ? "Prints" : "Cuts"} up to {reach}
            </span>
            {unsure ? <button type="button" aria-label={`Change how much the ${tool.name} cuts`} className={link} onClick={() => choose(tool.name, { ...choice, size: sides(reach), typing: true })}>Change</button> : null}
          </>
        ) : null}
        {boxes ? (
          <span className="flex items-center gap-2 text-[13px] leading-[18px] text-ink-soft">
            Cuts up to
            {([0, 1] as const).map((side) => (
              <span key={side} className="contents">
                {side ? <span aria-hidden="true">×</span> : null}
                <input
                  aria-label={`${tool.name}, ${side ? "other side" : "one side"} in ${units === "in" ? "inches" : "millimeters"}`}
                  autoComplete="off"
                  autoFocus={choice.typing && !side}
                  maxLength={12}
                  value={choice.size[side]}
                  onChange={(event) => choose(tool.name, { ...choice, size: side ? [choice.size[0], event.target.value] : [event.target.value, choice.size[1]] })}
                  className={clsx(box, units === "in" ? "w-14" : "w-16")}
                />
              </span>
            ))}
            {units}
          </span>
        ) : null}
        {tool.name === PRINTER && !model && onFind ? <button type="button" className={link} onClick={onFind}>Find a Bambu on your network</button> : null}
      </>
    );
  };
  const rows = tiles.filter((tool) => tool.models && ticked(tool.name));

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tools-title"
      data-tauri-drag-region="false"
      className="panel m-auto max-h-[calc(100vh-32px)] w-[720px] max-w-[calc(100vw-32px)] flex-col overflow-hidden p-0 text-ink shadow-[0_2px_6px_#182a4a1f,0_24px_56px_#182a4a33] open:flex in-data-[theme=dark]:shadow-[0_2px_6px_#00000066,0_24px_56px_#00000099] backdrop:bg-scrim/25 in-data-[theme=dark]:backdrop:bg-scrim/50"
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
    >
      <form onSubmit={submit} className="flex min-h-0 flex-col">
        <div className="flex shrink-0 flex-col gap-1 px-[27px] pt-[25px] pb-[18px]">
          <h2 id="tools-title" className="font-display text-[20px] leading-[26px]">{again ? "Your tools" : "What do you make things with?"}</h2>
          {again ? null : <p className="text-[13px] leading-5 text-ink-soft">nurb designs for the tools you have, and combines them when that makes a better part.</p>}
        </div>
        {/* The content keeps its own width, so a scrollbar beside it moves nothing. */}
        <div className="tools-scroll min-h-0 overflow-y-auto pb-2 pl-[27px]">
          <fieldset disabled={busy} className="w-[664px] min-w-0">
            <div className="grid grid-cols-5 overflow-hidden rounded-[6px] border border-line">
              {tiles.map(({ name }, at) => (
                <Tile key={name} at={at} name={name} ticked={ticked(name)} onChange={(on) => change({ ticked: on ? [...draft.ticked, name] : draft.ticked.filter((had) => had !== name) })} />
              ))}
            </div>
            <div className="pt-2">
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
              <Row label="Something else" first={rows.length === 0}>
                <input
                  aria-label="Something else"
                  autoComplete="off"
                  maxLength={200}
                  placeholder="Band saw, sander, heat gun…"
                  value={draft.other}
                  onChange={(event) => change({ other: event.target.value })}
                  className={clsx(box, "min-w-0 flex-1")}
                />
              </Row>
            </div>
          </fieldset>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-t border-line px-[27px] py-3.5">
          <p role="alert" className="flex min-w-0 flex-1 items-center gap-2 text-[13px] leading-[18px] text-fail">
            {error ? <><Icon name="warning" />{error}</> : null}
          </p>
          <Button size="md" variant="ghost" className="px-2.5!" disabled={busy} onClick={leave}>{again ? "Cancel" : "Not now"}</Button>
          <Button ref={save} size="md" variant="ink" type="submit" className={clsx("px-3.5!", !busy && "disabled:bg-raised disabled:text-muted disabled:opacity-100", busy && "disabled:cursor-default disabled:opacity-100")} disabled={busy || (!again && !count)} style={{ minWidth: width }}>
            {busy ? "Saving…" : again ? "Save changes" : count ? `Save ${count} ${count === 1 ? "tool" : "tools"}` : "Save tools"}
          </Button>
        </div>
      </form>
      {removing ? (
        <ConfirmDialog
          title={`Remove ${both(printers.map((printer) => printer.name))}?`}
          confirmLabel="Remove"
          onCancel={() => setRemoving(false)}
          onConfirm={() => {
            setRemoving(false);
            void store();
          }}
        >
          This clears the printer selection for any parts assigned to it.
        </ConfirmDialog>
      ) : null}
    </dialog>
  );
}

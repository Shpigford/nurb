import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { Button, ConfirmDialog, Icon, PRINTER } from "@nurb/ui";
import { dismissTools, removePrinter, type Owned, type PrinterProfile } from "@nurb/workbench/api";
import { parts, saveTools, unsaved, type Draft } from "@nurb/workbench/toolsDraft";
import { both } from "@nurb/workbench/toolKinds";
import { MachineRows, ToolTiles } from "./ToolWall";

/** What somebody makes things with: every tool on one wall, and the model of a machine once it is ticked. */
export default function ToolsSetup({ owned, printers, draft, setDraft, atPrinter, onFind, onManage, take, close }: {
  owned: Owned;
  printers: PrinterProfile[];
  draft: Draft;
  setDraft: (draft: Draft) => void;
  /** Open with the printer's model in focus. */
  atPrinter: boolean;
  /** Looks for a Bambu printer. */
  onFind: () => void;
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
  const busy = width !== undefined;
  // What it was opened on. A printer found from here doesn't turn it into another dialog.
  const [again] = useState(() => owned.tools.length > 0 || printers.length > 0 || owned.has_printer === true);
  const ticked = (name: string) => draft.ticked.includes(name);
  const count = draft.ticked.length + parts(draft.other).length;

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
      take(await saveTools(draft, owned));
      close(true);
    } catch (e) {
      setError(unsaved(e));
      setWidth(undefined);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (printers.length && !ticked(PRINTER)) setRemoving(true);
    else void store();
  };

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
            <ToolTiles owned={owned} draft={draft} change={change} />
            <div className="pt-2">
              <MachineRows owned={owned} printers={printers} draft={draft} change={change} onFind={onFind} onManage={onManage} printerPicker={(button) => { printerPicker.current = button; }} />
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

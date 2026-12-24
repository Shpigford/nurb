import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Icon, Menu, NO_TOOLS, pickedPrinter, pickedTools, ToolPicker, type MenuItem } from "@nurb/ui";
import { addFirstPrinter, dismissTools, fetchOwned, setUpTools, type Owned } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";
import { usePrinters } from "@nurb/workbench/printerStatus";
import Printers, { row } from "./Printers";

/** The rail's tools: a row for each printer, with what it is doing, then the other tools in one line. "Set up"
 *  shows until somebody answers or closes it. */
export default function Tools({ here, onPrinters, onTools }: {
  /** Whether the library is on this computer, and not on another one's engine. */
  here: boolean;
  /** Opens the printers in Settings. */
  onPrinters: () => void;
  /** Opens the other tools in Settings. */
  onTools: () => void;
}) {
  const { printers, canDiscover } = usePrinters();
  const [connecting, setConnecting] = useState<string | null>(null);
  const [owned, setOwned] = useState<Owned | null>(null);
  const [open, setOpen] = useState(false);
  const load = useCallback(() => {
    // Without an answer the menu still opens Settings, which says what went wrong.
    fetchOwned().then(setOwned, () => {});
  }, []);
  useEffect(load, [load]);
  // A tool saved from a chat or Settings, and an engine that came back.
  useLive((event) => { if (event.kind === "tools" || !event.id) load(); });
  const tools = owned?.tools ?? [];
  const offer = owned && !tools.length && !owned.asked && !owned.dismissed;
  // Somebody has a printer and didn't know its model, so its row asks for one.
  const unnamed = owned?.has_printer && !printers.length;
  const add: MenuItem[] = [
    ...(canDiscover ? [{ label: "Find a Bambu printer", onSelect: () => setConnecting("new") }] : []),
    { label: "Add a printer by model", onSelect: onPrinters },
    { label: "Add other tools", onSelect: () => (owned && !tools.length ? setOpen(true) : onTools()) },
  ];
  return (
    <section aria-label="Tools" className="flex shrink-0 flex-col border-t border-line-soft pb-1.5">
      <div className="flex h-[30px] items-center gap-1 pr-2 pl-4">
        <span className="text-label flex-1 text-muted">Tools</span>
        {offer ? (
          <button
            type="button"
            aria-label="Set up tools"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className="chrome h-6 cursor-default rounded-[3px] px-1.5 text-[12px] leading-4 font-medium text-accent-ink hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
          >
            Set up
          </button>
        ) : null}
        {/* Before anything is saved, the setup does all the plus does. */}
        {offer && !printers.length ? null : <Menu above label="Add a printer or another tool" trigger={() => <Icon name="plus" />} triggerClassName="size-6 text-ink-soft" items={add} />}
      </div>
      <Printers printers={printers} editing={connecting} setEditing={setConnecting} onManage={onPrinters} />
      {unnamed || tools.length ? (
        <div className="flex flex-col px-1.5">
          {unnamed ? (
            <button type="button" title="Choose its model in Settings" onClick={onPrinters} className={row}>
              <span className="flex w-full items-baseline gap-2">
                <span className="text-label min-w-0 flex-1 truncate text-ink">3D printer</span>
                <span className="shrink-0 text-[12px] font-medium text-muted">Choose model</span>
              </span>
            </button>
          ) : null}
          {tools.length ? (
            <button type="button" title="See and change your tools and materials" onClick={onTools} className={row}>
              <span className="flex w-full items-baseline gap-2">
                <span className="text-label min-w-0 flex-1 truncate text-ink">{tools.map((tool) => tool.name).join(", ")}</span>
                {tools.length > 1 ? <span className="text-caption shrink-0 text-muted">{tools.length}</span> : null}
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
      {open && owned ? <SetupDialog owned={owned} printers={printers.map((p) => p.name)} here={here} onFind={canDiscover ? () => setConnecting("new") : undefined} take={setOwned} close={() => setOpen(false)} /> : null}
    </section>
  );
}

function SetupDialog({ owned, printers, here, onFind, take, close }: { owned: Owned; printers: string[]; here: boolean; onFind?: () => void; take: (owned: Owned) => void; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState(NO_TOOLS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  const leave = () => {
    if (busy) return;
    if (!owned.asked && !owned.dismissed) dismissTools().then(take, () => {});
    close();
  };
  const some = picked.ticked.length > 0 || Boolean(picked.other.trim());
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      // The model alone. Its row in the rail offers the connection.
      if (pickedPrinter(picked)) await addFirstPrinter(pickedPrinter(picked));
      take(await setUpTools(pickedTools(owned.common, picked), picked.other.trim()));
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tools-title"
      data-tauri-drag-region="false"
      className="panel m-auto max-h-[calc(100vh-32px)] w-[480px] max-w-[calc(100vw-32px)] flex-col overflow-hidden p-0 text-ink open:flex backdrop:bg-scrim/30"
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
    >
      <form onSubmit={(e) => void save(e)} className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pt-5.5 pb-5">
          <div className="flex flex-col gap-1.5">
            <h2 id="tools-title" className="font-display text-xl font-bold">What do you make things with?</h2>
            <p className="text-sm text-pretty text-ink-soft">nurb can then suggest designs that suit your tools, one at a time or combined.</p>
          </div>
          <ToolPicker
            common={printers.length ? owned.common : [owned.printer, ...owned.common]}
            printers={printers}
            onFindPrinter={onFind}
            units={owned.units}
            value={picked}
            onChange={(next) => {
              setPicked(next);
              setError("");
            }}
          />
          <p className="text-caption text-pretty text-muted">
            {here ? "Kept on this computer." : "Kept on the computer that has your library."} The AI sees your list only when it asks for it.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line-soft px-6 py-3.5">
          {error ? <p role="alert" className="text-label mr-auto w-full text-fail">{error}</p> : null}
          <Button size="md" variant="ghost" disabled={busy} onClick={leave}>Not now</Button>
          <Button size="md" variant="ink" type="submit" disabled={busy || (!some && !printers.length)}>
            {some || !printers.length ? "Save tools" : "I only have a printer"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

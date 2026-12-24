import { useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { searchNetwork } from "./printerSearch";
import { Button, ConfirmDialog, Icon, IconButton } from "@nurb/ui";
import { connectPrinter, discoverPrinters, fetchPrinters, removePrinter, type NearbyPrinter, type PrinterProfile, type PrinterCatalogueEntry, type PrinterStatus } from "@nurb/workbench/api";
import ToolPicture from "@nurb/workbench/ToolPicture";

/** What a printer is doing, as the rail says it. */
function doing({ state, percent, minutes_left: left }: PrinterStatus): string {
  if (state === "idle") return "Idle";
  if (state === "finished") return "Finished";
  if (state === "failed") return "Print failed";
  if (state === "not_reachable") return "Not reachable";
  const time = left == null ? "" : left < 60 ? `${left} min left` : `${Math.floor(left / 60)} h${left % 60 ? ` ${left % 60} min` : ""} left`;
  const first = state === "paused" ? "Paused" : percent == null ? "Printing" : `${Math.round(percent)}%`;
  return [first, time].filter(Boolean).join(", ");
}

/** One printer in the rail: always the strongest thing among the tools. Without a `line` it is its name alone. */
export function PrinterRow({ name, line, bar, dim, title, onClick, children }: {
  name: string;
  line?: ReactNode;
  bar?: { percent: number; paused: boolean } | null;
  dim?: boolean;
  title: string;
  onClick: () => void;
  /** Beside the row, over its right end. */
  children?: ReactNode;
}) {
  return (
    <div className="relative px-1.5">
      <button
        type="button"
        title={title}
        onClick={onClick}
        className="flex w-full cursor-default flex-col gap-2 rounded-[4px] px-2.5 pt-[5px] pb-[7px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <span className="flex w-full items-center gap-2.5">
          <ToolPicture tool="3d-printer" size={40} className={dim ? "opacity-45" : undefined} />
          <span className={clsx("flex min-w-0 flex-1 flex-col text-[13px] leading-[18px]", children && "pr-7")}>
            <span className="truncate font-semibold text-ink">{name}</span>
            {line ? <span className="flex min-w-0 items-center gap-1.5 text-ink-soft tabular-nums">{line}</span> : null}
          </span>
        </span>
        {bar ? (
          <span className="block h-[3px] w-full overflow-hidden rounded-[2px] bg-line">
            <span className={clsx("block h-full rounded-[2px]", bar.paused ? "bg-warn" : "bg-accent")} style={{ width: `${bar.percent}%` }} />
          </span>
        ) : null}
      </button>
      {children}
    </div>
  );
}

/** The rail's printers, first among the tools. One nurb can't watch has its name alone, and opens Settings. */
export default function Printers({ printers, onConnect, onManage }: {
  printers: PrinterProfile[];
  onConnect: (id: string) => void;
  onManage: () => void;
}) {
  return printers.map(({ id, name, status }) => {
    if (!id || status === undefined) return <PrinterRow key={id ?? name} name={name} title={`See ${name} in Settings`} onClick={onManage} />;
    if (!status) {
      return (
        <PrinterRow key={id} name={name} line={<span className="truncate text-accent-ink">Connect</span>} title={`Connect ${name}`} onClick={() => onConnect(id)}>
          <RemovePrinter id={id} name={name} />
        </PrinterRow>
      );
    }
    const { state, percent } = status;
    const words = <span className="truncate">{doing(status)}</span>;
    return (
      <PrinterRow
        key={id}
        name={name}
        line={state === "finished" ? <><Icon name="check" className="text-pass" />{words}</>
          : state === "failed" ? <span className="flex min-w-0 items-center gap-1.5 text-fail"><Icon name="warning" />{words}</span>
          : words}
        bar={(state === "printing" || state === "paused") && percent != null ? { percent, paused: state === "paused" } : null}
        dim={state === "not_reachable"}
        title={`Manage connection for ${name}`}
        onClick={() => onConnect(id)}
      />
    );
  });
}

function RemovePrinter({ id, name }: { id: string; name: string }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setConfirm(false);
    setBusy(true);
    setError("");
    try {
      await removePrinter(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <span className="absolute top-3 right-2">
        <IconButton icon="xmark" label={`Remove ${name}`} className="size-6 text-muted hover:text-fail"
          aria-haspopup="dialog" disabled={busy} onClick={() => setConfirm(true)} />
      </span>
      {confirm ? (
        <ConfirmDialog title={`Remove ${name}?`} confirmLabel="Remove" onCancel={() => setConfirm(false)} onConfirm={remove}>
          This clears the printer selection for any parts assigned to it.
        </ConfirmDialog>
      ) : null}
      {error ? <p role="alert" className="px-2.5 pb-1 text-xs text-fail">{error}</p> : null}
    </>
  );
}

const input = "h-9 rounded-[6px] border border-panel-edge bg-ground px-2.5 outline-none focus:border-accent";
const link = "text-[13px] font-medium text-ink-soft underline underline-offset-4 hover:text-ink focus-visible:outline-accent";

function codeLocation(profile: string) {
  if (profile === "bambu_p1s" || profile === "bambu_p1p") return "On the printer, open Settings → WLAN.";
  if (profile.startsWith("bambu_a1")) return "Check the printer’s network settings or the LAN Only Mode page. Leave the switch as it is.";
  return "Look for Access Code in the printer’s network settings.";
}

type Search = { devices: NearbyPrinter[]; note: string; searching: boolean };

export function ConnectDialog({ printer, printers, close }: {
  printer?: PrinterProfile;
  printers: PrinterProfile[];
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState<Search | null>(null);
  const [models, setModels] = useState<PrinterCatalogueEntry[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [choice, setChoice] = useState<NearbyPrinter | "manual" | null>(null);
  const [model, setModel] = useState("");
  const [target, setTarget] = useState("");
  const manual = choice === "manual";
  const device = choice && !manual ? choice : null;
  const profile = printer?.profile || device?.profile || model;
  const candidates = printers.filter((p) => p.profile === profile && !p.status);
  const id = printer?.id || (candidates.length === 1 ? candidates[0].id : target) || "new";
  const modelName = (p: NearbyPrinter) => models.find((m) => m.name === p.profile)?.label ?? "Bambu Lab";

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void fetchPrinters().then(({ catalogue }) => {
      if (!signal.aborted) setModels(catalogue.filter((p) => p.brand === "Bambu Lab"));
    }).catch(() => {});
    void searchNetwork(discoverPrinters, signal, ({ printers: found, busy, blocked }, searching) => {
      if (signal.aborted) return;
      const devices = found.filter((p) => (!p.machine_id || p.machine_id === printer?.id)
        && (!printer || !p.profile || p.profile === printer.profile));
      const note = devices.length
        ? (busy ? "Missing a printer? If Bambu Studio is open, quit it and search again." : "")
        : blocked ? "Allow local network access for nurb on the computer hosting your library and search again."
        : busy ? "Another app may be listening for printers. If Bambu Studio is open, quit it and search again."
        : "Check that your printer is on and shares a network with the computer hosting your library.";
      setSearch({ devices, note, searching });
    }).catch((e) => {
      if (!signal.aborted) setSearch((previous) => ({
        devices: previous?.devices ?? [], note: String(e.message || e), searching: false,
      }));
    });
    return () => controller.abort();
  }, [attempt, printer?.id, printer?.profile]);

  function choose(next: typeof choice) {
    setChoice(next);
    setError("");
    setModel("");
    setTarget("");
  }

  async function save(data?: FormData) {
    setBusy(data ? "Connecting…" : "Disconnecting…");
    setError("");
    try {
      await connectPrinter(id, data ? {
        host: device?.host ?? String(data.get("host")),
        serial: device?.serial ?? String(data.get("serial")),
        code: String(data.get("code")),
        profile,
      } : { disconnect: true });
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy("");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="connect-title" className="panel m-auto w-[400px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30"
      onCancel={(e) => { e.preventDefault(); if (!busy) close(); }}>
      <form className="flex flex-col gap-4 p-6 text-sm" onSubmit={(e) => {
        e.preventDefault();
        if (!busy && choice) void save(new FormData(e.currentTarget));
      }}>
        <h2 id="connect-title" className="wrap-anywhere font-display text-xl font-bold">
          {printer ? `${printer.status ? "Reconnect" : "Connect"} ${printer.name}` : choice ? "Connect printer" : "Find Bambu printers"}
        </h2>
        {printer?.status?.error ? <p className="text-fail">{printer.status.error}</p> : null}
        {!choice ? (
          <>
            <p className="text-pretty text-ink-soft">This list can include anyone’s printer on your network, even if it’s on another Bambu account.</p>
            {search?.devices.length ? (
              <div className="flex flex-col divide-y divide-line">
                {search.devices.map((p) => (
                  <button key={p.serial} type="button" className="flex items-center gap-3 py-3 text-left hover:text-accent-ink" onClick={() => choose(p)}>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate">{p.name || modelName(p)}</strong>
                      <span className="text-[13px] text-muted">{modelName(p)} · {p.serial.slice(-4)}</span>
                    </span>
                    Select
                  </button>
                ))}
              </div>
            ) : null}
            {!search || search.searching ? (
              <p role="status" className="text-ink-soft">{search?.devices.length ? "Looking for more printers…" : "Looking for printers…"}</p>
            ) : search.note ? (
              <p role="status" className="text-pretty">{!search.devices.length && `No ${printer?.label || "new Bambu"} printers found. `}{search.note}</p>
            ) : null}
            <div className="flex justify-between">
              <button disabled={!!busy} className={link} type="button" onClick={() => choose("manual")}>Enter details manually</button>
              {search && !search.searching ? <button className={link} type="button" onClick={() => { setSearch(null); setAttempt(attempt + 1); }}>Search again</button> : null}
            </div>
          </>
        ) : (
          <fieldset disabled={!!busy} className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              {device ? (
                <div className="min-w-0">
                  <strong className="block truncate">{device.name || modelName(device)}</strong>
                  <span className="text-[13px] text-muted">{modelName(device)} · {device.serial.slice(-4)}</span>
                </div>
              ) : <span>Manual setup</span>}
              <button type="button" className={link} onClick={() => choose(null)}>{manual ? "Find printers" : "Change"}</button>
            </div>
            {!printer && !device?.profile ? (
              <label className="flex flex-col gap-1.5">Printer model
                <select required className={input} value={model} onChange={(e) => { setModel(e.target.value); setTarget(""); }}>
                  <option value="">Choose a Bambu printer</option>
                  {models.map((m) => <option key={m.name} value={m.name}>{m.label}</option>)}
                </select>
              </label>
            ) : null}
            {!printer && candidates.length > 1 ? (
              <label className="flex flex-col gap-1.5">Library printer
                <select required className={input} value={target} onChange={(e) => setTarget(e.target.value)}>
                  <option value="">Choose a printer</option>
                  {candidates.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  <option value="new">Add a new printer</option>
                </select>
              </label>
            ) : null}
            {manual ? <>
              <label className="flex flex-col gap-1.5">IP address<input required className={input} name="host" autoComplete="off" /></label>
              <label className="flex flex-col gap-1.5">Serial number<input required className={input} name="serial" spellCheck={false} autoComplete="off" /></label>
            </> : null}
            <label className="flex flex-col gap-1.5">Access code
              <input autoFocus={!!device && !!profile} required name="code" type="text" autoComplete="off"
                autoCapitalize="none" autoCorrect="off" spellCheck={false} className={input} aria-describedby="code-help" />
              <span id="code-help" className="text-pretty text-[13px] text-ink-soft">{codeLocation(profile)}</span>
            </label>
            <p className="text-pretty text-[13px] text-muted">Bambu Cloud can stay on. The computer hosting your library saves the code and reads status over its local network.</p>
          </fieldset>
        )}
        {error ? <p role="alert" className="text-fail">{error}</p> : null}
        <div className="flex flex-wrap justify-end gap-2">
          {printer?.status ? <Button size="md" variant="ghost" disabled={!!busy} className="mr-auto" onClick={() => void save()}>Disconnect</Button> : null}
          <Button size="md" variant="ghost" disabled={!!busy} onClick={close}>Cancel</Button>
          {choice ? <Button size="md" variant="ink" type="submit" disabled={!!busy}>{busy || "Connect"}</Button> : null}
        </div>
      </form>
    </dialog>
  );
}

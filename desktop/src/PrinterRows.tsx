import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { openUrl } from "@tauri-apps/plugin-opener";
import { bedLine, Button, ConfirmDialog, Icon, toolUnits, type SlicerChoice } from "@nurb/ui";
import { addCustomSlicer, removeCustomSlicer, removePrinter, resetPrinter, setDefaultPrinter, slicerName, updateCustomSlicer, updatePrinter, type Owned, type PrinterProfile, type Slicer, type Workshop } from "@nurb/workbench/api";
import { field, Tick } from "@nurb/workbench/ToolFields";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { both } from "@nurb/workbench/toolKinds";
import { openFileDialog } from "./dialogs";
import { applicationFolder, desktopPlatform, isMac } from "./platform";
import { leaving, Line, line, openAt, RowAction, RowIcon, said, SelectField, TextField, type useOpenRow } from "./SettingRows";

export const idOf = (printer: PrinterProfile) => printer.id ?? printer.name;
const nameOf = (printer: PrinterProfile) => (printer.id ? printer.name : printer.label);
export const slicerChoices = (workshop: Workshop): SlicerChoice[] => workshop.slicers.filter((one) => !one.missing).map((one) => ({ name: one.name, label: slicerName(one.name, one.label) }));

function aboutPrinter(printer: PrinterProfile, workshop: Workshop, owned: Owned | null) {
  const name = nameOf(printer);
  const reach = owned?.printers.find((one) => one.name === name)?.reach[toolUnits(owned.unit)] ?? `${bedLine(printer.bed)} mm`;
  const what = [printer.label !== name && printer.label, printer.nozzle && `${printer.nozzle} mm nozzle`].filter(Boolean).join(", ");
  const slicer = printer.slicer_app && slicerName(printer.slicer_app, workshop.slicers.find((one) => one.name === printer.slicer_app)?.label);
  return [what, `Prints up to ${reach}`, slicer && `Opens in ${slicer}`].filter(Boolean).join(". ");
}

type Rows = Pick<ReturnType<typeof useOpenRow>, "open" | "setOpen" | "close"> & { workshop: Workshop; take: (workshop: Workshop) => void };

/** The printers, one row for each, and the slicers they open in. */
export default function PrinterRows({ workshop, owned, take, here, open, setOpen, close }: Rows & { owned: Owned | null; here: boolean }) {
  const printers = workshop.machines ?? workshop.printers;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const makeDefault = async (printer: PrinterProfile) => {
    setBusy(true);
    setError(null);
    try {
      take(await setDefaultPrinter(idOf(printer)));
    } catch (e) {
      setError(said(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {printers.map((printer) => {
        const key = `printer ${idOf(printer)}`;
        const name = nameOf(printer);
        if (open === key) return <PrinterForm key={key} printer={printer} workshop={workshop} take={take} onDone={() => close()} />;
        return (
          <Line key={key} picture="3d-printer" name={name} note={{ text: aboutPrinter(printer, workshop, owned) }}>
            {printers.length < 2 ? null : printer.default ? (
              <span className="flex items-center gap-2 text-[13px] leading-[18px] font-medium text-ink-soft"><Icon name="check" />Default</span>
            ) : (
              <RowAction disabled={busy} aria-label={`Make ${name} the default`} onClick={() => void makeDefault(printer)} className="not-focus-visible:not-group-hover:not-group-has-focus-visible:opacity-0">Make default</RowAction>
            )}
            <RowAction data-row={key} aria-label={`Change ${name}`} onClick={() => setOpen(key)}>Change</RowAction>
          </Line>
        );
      })}
      {error ? <p role="alert" className="py-2 pl-[52px] text-[13px] leading-[18px] text-fail">{error}</p> : null}
      <Slicers workshop={workshop} take={take} here={here} open={open} setOpen={setOpen} close={close} />
    </>
  );
}

function PrinterForm({ printer, workshop, take, onDone }: { printer: PrinterProfile; workshop: Workshop; take: (workshop: Workshop) => void; onDone: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [name, setName] = useState(nameOf(printer));
  const [nozzle, setNozzle] = useState(printer.nozzle);
  const [bed, setBed] = useState(printer.bed.map(String));
  const [profile, setProfile] = useState(printer.slicer ?? "");
  const [slicer, setSlicer] = useState(printer.slicer_app ?? "");
  const [first, setFirst] = useState(false);
  // nurb knows the size of a printer from its list, so it stays out of the way until somebody changed theirs.
  const [sizes, setSizes] = useState(Boolean(printer.custom || printer.customized));
  const [removing, setRemoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const others = (workshop.machines ?? workshop.printers).filter((one) => idOf(one) !== idOf(printer));
  const choices = slicerChoices(workshop);
  // One that isn't on this computer any more stays chosen until somebody picks another.
  const gone = slicer && !choices.some((one) => one.name === slicer) ? slicer : null;
  useEffect(() => openAt(form.current, form.current?.querySelector<HTMLElement>("input")), []);

  const run = async (work: () => Promise<Workshop>) => {
    setBusy(true);
    setError(null);
    try {
      take(await work());
      onDone();
    } catch (e) {
      setError(said(e));
      setBusy(false);
    }
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const label = name.trim();
    if (!label) return setError("Give this printer a name.");
    const size = bed.map((side) => (side.trim() ? Number(side.trim().replace(",", ".")) : NaN));
    if (size.some((side) => !(side >= 10 && side <= 2000))) return setError("Width, depth and height must each be between 10 and 2000 mm.");
    void run(async () => {
      const now = await updatePrinter(idOf(printer), {
        ...(printer.id ? { name: label, nozzle } : { label }),
        bed: size as [number, number, number],
        slicer: profile.trim(),
        slicer_app: slicer,
      });
      return first ? setDefaultPrinter(idOf(printer)) : now;
    });
  };
  const remark = [
    !printer.custom && printer.customized && printer.default_bed && `The ${printer.label} prints up to ${bedLine(printer.default_bed)} mm from the factory.`,
    printer.profile && others.some((one) => one.profile === printer.profile) && `The size and the slicer count for all your ${printer.label} printers.`,
  ].filter(Boolean).join(" ");
  const quiet = "px-0! text-ink-soft! hover:bg-transparent! hover:text-ink!";

  return (
    <form ref={form} onSubmit={save} onKeyDown={leaving(() => !removing && onDone())} aria-label={`Change ${nameOf(printer)}`} className={clsx("flex flex-col gap-3.5 py-3.5", line)}>
      <div className="flex items-start gap-3">
        <ToolPicture tool="3d-printer" size={40} />
        <div className="grid min-w-0 grid-cols-[190px_104px_190px] gap-x-2.5 gap-y-3.5">
          <TextField label="Name" maxLength={80} value={name} onChange={(event) => { setName(event.target.value); setError(null); }} />
          {printer.nozzles ? (
            <SelectField label="Nozzle" value={nozzle} onChange={(event) => setNozzle(event.target.value)}>
              {printer.nozzles.map((size) => <option key={size} value={size}>{size} mm</option>)}
            </SelectField>
          ) : <span />}
          <SelectField label="Slicer" value={slicer} onChange={(event) => setSlicer(event.target.value)}>
            <option value="">Automatic</option>
            {choices.map((one) => <option key={one.name} value={one.name}>{one.label}</option>)}
            {gone ? <option value={gone}>{slicerName(gone, workshop.slicers.find((one) => one.name === gone)?.label)}, not found</option> : null}
          </SelectField>
          {sizes ? (
            <>
              <div role="group" aria-label="Prints up to, in mm" className="col-span-2 flex min-w-0 flex-col gap-[5px]">
                <span className="text-[12px] leading-4 text-ink-soft">Prints up to, in mm</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {["Width", "Depth", "Height"].map((side, at) => (
                    <input key={side} aria-label={`${side} in mm`} title={`${side} in mm`} inputMode="decimal" autoComplete="off" value={bed[at] ?? ""} onChange={(event) => { setBed(bed.map((had, i) => (i === at ? event.target.value : had))); setError(null); }} className={clsx(field, "w-full tabular-nums")} />
                  ))}
                </div>
              </div>
              <TextField label="Slicer profile, if it has one" title="The printer’s exact name in your slicer. nurb needs it for print time and weight." placeholder="Voron 2.4 350" value={profile} onChange={(event) => setProfile(event.target.value)} />
            </>
          ) : null}
        </div>
      </div>
      {remark && sizes ? <p className="pl-[52px] text-[13px] leading-[18px] text-muted">{remark}</p> : null}
      {!printer.default ? (
        <label className="ml-[52px] flex items-center gap-2 self-start rounded-[2px] text-[13px] leading-[18px] font-medium text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent">
          <Tick checked={first} onChange={setFirst} />Default for new parts
        </label>
      ) : null}
      {error ? <p role="alert" className="pl-[52px] text-[13px] leading-[18px] text-fail">{error}</p> : null}
      <div className="flex items-center gap-2 pl-[52px]">
        <div className="flex items-center gap-5">
          <Button variant="ghost" className={quiet} aria-haspopup="dialog" disabled={busy} onClick={() => setRemoving(true)}>Remove</Button>
          {!printer.custom && printer.customized ? <Button variant="ghost" className={quiet} disabled={busy} onClick={() => void run(() => resetPrinter(idOf(printer)))}>Reset model settings</Button> : null}
          {sizes ? null : (
            <Button variant="ghost" className={quiet} disabled={busy} onClick={() => {
              setSizes(true);
              requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[role=group] input")?.focus());
            }}>Change its size</Button>
          )}
        </div>
        <span className="flex-1" />
        <Button disabled={busy} onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="ink" disabled={busy}>Save</Button>
      </div>
      {removing ? (
        <ConfirmDialog title={`Remove ${nameOf(printer)}?`} confirmLabel="Remove" onCancel={() => setRemoving(false)} onConfirm={() => { setRemoving(false); void run(() => removePrinter(idOf(printer))); }}>
          This clears the printer selection for any parts assigned to it.
        </ConfirmDialog>
      ) : null}
    </form>
  );
}

const SLICERS = {
  OrcaSlicer: "https://github.com/SoftFever/OrcaSlicer/releases",
  PrusaSlicer: "https://github.com/prusa3d/PrusaSlicer/releases",
};

function Slicers({ workshop, take, here, open, setOpen, close }: Rows & { here: boolean }) {
  const { slicers } = workshop;
  const printer = (workshop.machines ?? workshop.printers).find((one) => one.default);
  const name = (one: Slicer) => slicerName(one.name, one.label);
  const found = slicers.filter((one) => !one.missing);
  const gone = slicers.filter((one) => one.missing);
  const get = printer?.brand === "Prusa" ? "PrusaSlicer" : "OrcaSlicer";
  // Which one is being changed: null for a new one, and undefined for none.
  const [editing, setEditing] = useState<Slicer | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const opened = open === "slicers";
  useEffect(() => {
    if (!opened) return setEditing(undefined);
    if (slicers.length) box.current?.querySelector("button")?.focus();
    setError(null);
  }, [opened]);
  const run = async (work: () => Promise<Workshop>) => {
    setBusy(true);
    setError(null);
    try {
      take(await work());
      setEditing(undefined);
    } catch (e) {
      setError(said(e));
    } finally {
      setBusy(false);
    }
  };

  if (!opened) {
    if (!slicers.length) {
      return (
        <Line picture={<RowIcon name="warning" warn />} name="No slicer found" note={{ text: "Install one to see print time and weight. Downloads work without it." }}>
          <RowAction data-row="slicers" onClick={() => { setOpen("slicers"); setEditing(null); }}>Add another</RowAction>
          <RowAction wanted onClick={() => void openUrl(SLICERS[get]).catch(() => {})}>Get {get}</RowAction>
        </Line>
      );
    }
    const text = [found.length && `${both(found.map(name))}, found on ${here ? "this computer" : "the computer that has your library"}`, gone.length && `${both(gone.map(name))} not found`].filter(Boolean).join(". ");
    return (
      <Line picture={<RowIcon name={gone.length ? "warning" : "layers"} warn={gone.length > 0} />} name="Slicers" note={{ text }}>
        <RowAction data-row="slicers" aria-label="Change slicers" onClick={() => setOpen("slicers")}>Change</RowAction>
      </Line>
    );
  }
  const form = (one: Slicer | null) => (
    <SlicerForm key={one?.name ?? "new"} slicer={one} busy={busy} error={error} onCancel={() => (slicers.length ? (setEditing(undefined), setError(null)) : close())}
      onSave={(input) => void run(() => (one ? updateCustomSlicer(one.name, input) : addCustomSlicer(input)))} />
  );
  return (
    <div ref={box} role="group" aria-label="Slicers" onKeyDown={leaving(() => close())} className={line}>
      <div className="flex h-11 items-center gap-3">
        <RowIcon name="layers" />
        <span className="flex-1 text-[14px] leading-5 font-medium text-ink">Slicers</span>
        <RowAction onClick={() => close()}>Close</RowAction>
      </div>
      {slicers.map((one) => editing?.name === one.name ? <div key={one.name} className="border-t border-line-soft">{form(one)}</div> : (
        <div key={one.name + one.path} className="flex min-h-10 items-center gap-3 border-t border-line-soft">
          {one.missing ? <RowIcon name="warning" warn /> : <span className="w-10 shrink-0" />}
          <span className="flex min-w-0 flex-1 items-baseline gap-2.5 text-[13px] leading-[18px]">
            <span className="shrink-0 font-medium text-ink">{name(one)}</span>
            <span className="min-w-0 truncate text-muted" title={one.path}>{one.missing ? "Not found at " : ""}{applicationFolder(one.path)}{!one.missing && one.custom && !one.slices ? ". Opens 3MF" : ""}</span>
          </span>
          {one.custom ? (
            <span className="flex shrink-0 items-center gap-7">
              <RowAction disabled={busy} aria-label={`Change ${name(one)}`} onClick={() => { setError(null); setEditing(one); }}>Change</RowAction>
              <RowAction disabled={busy} aria-label={`Remove ${name(one)}`} onClick={() => void run(() => removeCustomSlicer(one.name))}>Remove</RowAction>
            </span>
          ) : null}
        </div>
      ))}
      {editing === null ? <div className={slicers.length ? "border-t border-line-soft" : undefined}>{form(null)}</div> : (
        <div className="flex items-center gap-4 pt-2.5 pb-3.5 pl-[52px]">
          <Button onClick={() => { setError(null); setEditing(null); }}>Add another slicer</Button>
          <span className="min-w-0 flex-1 text-[12px] leading-4 text-muted">On Automatic, a printer uses the one that has its profile. A Prusa uses PrusaSlicer.</span>
        </div>
      )}
      {error && editing === undefined ? <p role="alert" className="pb-3.5 pl-[52px] text-[13px] leading-[18px] text-fail">{error}</p> : null}
    </div>
  );
}

function SlicerForm({ slicer, busy, error, onSave, onCancel }: { slicer: Slicer | null; busy: boolean; error: string | null; onSave: (input: { label: string; path: string }) => void; onCancel: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [label, setLabel] = useState(slicer ? slicerName(slicer.name, slicer.label) : "");
  const [path, setPath] = useState(slicer?.path ?? "");
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => openAt(form.current, form.current?.querySelector("input")), []);
  const choose = async () => {
    setFailed(null);
    try {
      const picked = await openFileDialog({
        title: "Choose a slicer application",
        defaultPath: isMac ? "/Applications" : undefined,
        filters: isMac ? [{ name: "Applications", extensions: ["app"] }] : desktopPlatform === "windows" ? [{ name: "Executables", extensions: ["exe"] }] : undefined,
      });
      if (typeof picked !== "string" || !picked) return;
      setPath(picked);
      const file = picked.split(/[\\/]/).filter(Boolean).pop() ?? "";
      setLabel((had) => (had.trim() ? had : file.replace(/\.(app|exe|appimage)$/i, "")));
    } catch (e) {
      setFailed(said(e));
    }
  };
  return (
    <form ref={form} onKeyDown={leaving(onCancel)} aria-label={slicer ? `Change ${label}` : "Add another slicer"} className="flex flex-col gap-3.5 pt-2 pb-3.5 pl-[52px]" onSubmit={(event) => {
      event.preventDefault();
      if (!busy) onSave({ label: label.trim(), path: path.trim() });
    }}>
      <div className="flex items-end gap-2.5">
        <TextField label="Name" className="w-[190px] shrink-0" placeholder="Elegoo Slicer" value={label} onChange={(event) => setLabel(event.target.value)} />
        <TextField label="Where it is" className="min-w-0 flex-1" placeholder={isMac ? "/Applications/ElegooSlicer.app" : "Path to the slicer’s program"} value={path} onChange={(event) => setPath(event.target.value)} />
        <Button className="h-8!" onClick={() => void choose()}>Choose…</Button>
      </div>
      <p className="text-[13px] leading-[18px] text-muted">One made from OrcaSlicer also says print time and weight. Any other opens the 3MF files nurb makes.</p>
      {failed || error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{failed ?? error}</p> : null}
      <div className="flex justify-end gap-2">
        <Button disabled={busy} onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="ink" disabled={busy || !label.trim() || !path.trim()}>{slicer ? "Save" : "Add"}</Button>
      </div>
    </form>
  );
}

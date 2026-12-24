import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import clsx from "clsx";
import { Button, SegmentedControl, toolUnits } from "@nurb/ui";
import { changeOwned, setUnits, type Owned, type OwnedMaterial, type OwnedTool } from "@nurb/workbench/api";
import ModelPicker from "@nurb/workbench/ModelPicker";
import { field, Reach } from "@nurb/workbench/ToolFields";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { drawingOf, inOrder, materialOf, tileOf } from "@nurb/workbench/toolKinds";
import { choiceOf, rowsOf } from "@nurb/workbench/toolsDraft";
import ToolsSetupHost from "./ToolsSetupHost";

type Row = OwnedTool & OwnedMaterial;
type Key = "name" | "blade" | "bit" | "takes" | "thickness" | "sheet" | "kerf";
type Field = { key: Key; label: string; placeholder: string; width: string };

const NAME = "w-[190px]";

// Which sizes are worth keeping about a tool. One nurb doesn't know may have either.
function facts(row: Row, { common }: Owned): Field[] {
  const known = common.find((tool) => tool.name === tileOf(row, common));
  const takes = known ? known.takes : "Biggest piece";
  return [
    ...(known?.bit || row.bit ? [{ key: "bit" as const, label: "Bit width", placeholder: "1/4 in", width: "w-[120px]" }] : []),
    ...((known ? known.blade : /saw/i.test(row.name)) || row.blade ? [{ key: "blade" as const, label: "Blade width", placeholder: "1/8 in", width: "w-[120px]" }] : []),
    ...(!known?.models && (takes || row.takes) ? [{ key: "takes" as const, label: takes ?? "Biggest piece", placeholder: takes === "Widest cut" ? "24 in" : "12 x 24 in", width: "w-[120px]" }] : []),
  ];
}

const SHEET: Field[] = [
  { key: "thickness", label: "Measured thickness", placeholder: "0.703 in", width: "w-[140px]" },
  { key: "sheet", label: "Sheet size", placeholder: "4 x 8 ft", width: "w-[120px]" },
];
// Only worth asking for beside a laser, or where somebody already said it.
const CUT: Field = { key: "kerf", label: "Your laser cuts away", placeholder: "0.2 mm", width: "w-[140px]" };

/** What nurb keeps about a row, and whether that is a thing still missing. */
function about(row: Row, owned: Owned): { text: string; missing?: boolean } | null {
  const tile = owned.common.find((tool) => tool.name === tileOf(row, owned.common));
  if (tile?.models) {
    const reach = row.takes ?? row.reach?.[toolUnits(owned.unit)];
    const said = [
      row.name !== tile.name && tile.name,
      reach && `Cuts up to ${reach}${row.takes || row.sure || tile.name === "Cricut" ? "" : ", a guess"}`,
      row.bit && `Bit ${row.bit}`,
    ].filter(Boolean);
    return reach ? { text: said.join(". ") } : { text: "No model yet", missing: true };
  }
  const fields = facts(row, owned);
  const said = fields.filter(({ key }) => row[key]).map(({ key, label }) => `${key === "blade" ? "Blade" : label} ${row[key]}`).join(", ");
  if (said) return { text: said.charAt(0) + said.slice(1).replace(/, ([A-Z])/g, (_, letter: string) => `, ${letter.toLowerCase()}`) };
  return fields.some(({ key }) => key === "blade") ? { text: "No blade width yet", missing: true } : null;
}

function aboutSheet(row: Row): { text: string; missing?: boolean } {
  const day = row.measured && new Date(`${row.measured}T12:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const rest = [row.sheet && `${row.sheet} sheets`, row.kerf && `Your laser cuts away ${row.kerf}`].filter(Boolean);
  if (!row.thickness) return { text: ["Not measured yet", ...(rest.length ? rest : ["Joints fit only at the real thickness"])].join(". "), missing: true };
  return { text: [`${row.thickness} thick${day ? `, measured ${day}` : ""}`, ...rest].join(". ") };
}

const line = "border-line-soft not-first:border-t";

function Line({ picture, name, note, action, label, onAction }: { picture: string; name: string; note?: { text: string; missing?: boolean } | null; action: string; label: string; onAction: () => void }) {
  return (
    <div className={clsx("flex min-h-[60px] items-center gap-3", line)}>
      <ToolPicture tool={picture} size={40} />
      <div className="flex min-w-0 flex-1 flex-col gap-px py-2">
        <span className="text-[14px] leading-5 font-medium break-words text-ink">{name}</span>
        {note ? <span className={clsx("text-[13px] leading-[18px]", note.missing ? "text-muted" : "text-ink-soft")}>{note.text}</span> : null}
      </div>
      <button type="button" aria-label={label} onClick={onAction} className="chrome shrink-0 rounded-[2px] text-[13px] leading-[18px] font-medium text-ink-soft hover:text-ink hover:underline hover:decoration-panel-edge hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        {action}
      </button>
    </div>
  );
}

function Labelled({ label, width, children }: { label: string; width?: string; children: ReactNode }) {
  return (
    <div className={clsx("flex shrink-0 flex-col gap-[5px]", width)}>
      <span className="text-[12px] leading-4 text-ink-soft">{label}</span>
      {children}
    </div>
  );
}

function RowForm({ kind, row, owned, onDone, take }: { kind: "tools" | "materials"; /** Absent for a new material. */ row?: Row; owned: Owned; onDone: () => void; take: (owned: Owned) => void }) {
  const form = useRef<HTMLFormElement>(null);
  // The button that opened it is gone, so the keyboard goes on in the row.
  useEffect(() => {
    if (!form.current?.contains(document.activeElement)) form.current?.querySelector<HTMLElement>("button, input, select")?.focus();
  }, []);
  const units = toolUnits(owned.unit);
  const machine = kind === "tools" && row ? owned.common.find((tool) => tool.models && tool.name === tileOf(row, owned.common)) : undefined;
  const [values, setValues] = useState<Partial<Record<Key, string>>>(row ?? {});
  const [choice, setChoice] = useState(() => (row ? choiceOf(row, units) : { model: "", size: ["", ""] as [string, string] }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const laser = Boolean(row?.kerf) || (row && materialOf(row.name) !== "vinyl" && owned.tools.some((tool) => tool.is === "Laser cutter"));
  const fields = kind === "tools" ? facts(row!, owned) : laser ? [...SHEET, CUT] : SHEET;
  const name = values.name ?? "";

  const send = async (next: Row | null) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      take(await changeOwned(kind, row?.name ?? null, next, machine && next ? units : undefined));
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    const sizes = Object.fromEntries(fields.map(({ key }) => [key, values[key] ?? ""]));
    if (!machine) return void send({ ...sizes, name });
    const [said] = rowsOf({ ticked: [machine.name], choices: { [machine.name]: choice }, other: "" }, { tools: [row!], common: owned.common, unit: owned.unit }).rows;
    // Another model comes with its own size.
    void send({ ...sizes, ...(typeof said === "string" ? { name: said } : { name: said.name, takes: said.takes ?? "" }) });
  };
  const box = ({ key, label, placeholder, width }: Field, focus: boolean) => (
    <label key={key} className="contents">
      <Labelled label={label} width={width}>
        <input
          className={clsx(field, "w-full")}
          autoFocus={focus}
          autoComplete="off"
          maxLength={60}
          placeholder={placeholder}
          value={values[key] ?? ""}
          onChange={(event) => {
            setValues({ ...values, [key]: event.target.value });
            setError(null);
          }}
        />
      </Labelled>
    </label>
  );

  return (
    <form ref={form} onSubmit={save} aria-label={row ? `Change ${row.name}` : "Add a material"} className={clsx("flex flex-col gap-3.5 py-3.5", line)}>
      <div className="flex items-start gap-3">
        <ToolPicture tool={kind === "tools" ? drawingOf(row!.name) : materialOf(name)} size={40} />
        <div className="flex min-w-0 flex-1 flex-wrap items-start gap-2.5">
          {machine ? (
            <>
              <Labelled label={machine.name}>
                <ModelPicker label={machine.name} models={machine.models!} value={choice.model} onChange={(model) => setChoice({ model, size: choice.typing ? ["", ""] : choice.size })} />
              </Labelled>
              <Labelled label={machine.takes!}>
                <span className="flex h-8 items-center gap-3"><Reach tool={machine} choice={choice} own={row} units={units} onChange={setChoice} words={false} /></span>
              </Labelled>
            </>
          ) : box({ key: "name", label: kind === "tools" ? "Tool" : "Material", placeholder: kind === "tools" ? "Table saw" : "3/4 in plywood", width: NAME }, !row || !fields.length)}
          {fields.map((one, at) => box(one, Boolean(row) && !machine && !at))}
        </div>
      </div>
      {error ? <p role="alert" className="pl-[52px] text-[13px] leading-[18px] text-fail">{error}</p> : null}
      <div className="flex items-center gap-2 pl-[52px]">
        {row ? <Button variant="ghost" className="px-0! hover:bg-transparent!" disabled={busy} onClick={() => void send(null)}>Remove</Button> : null}
        <span className="flex-1" />
        <Button disabled={busy} onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="ink" className="px-3.5!" disabled={busy || (!machine && !name.trim())}>Save</Button>
      </div>
    </form>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <div className="flex h-7 shrink-0 items-center justify-between">
        <h3 className="text-[14px] leading-5 font-semibold text-ink">{title}</h3>
        {action}
      </div>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

const UNITS = [{ value: "as", label: "As I write them" }, { value: "in", label: "Inches" }, { value: "mm", label: "Millimeters" }];

/** Settings, Tools and materials: what somebody makes things with and what they keep around, for every project. */
export default function ToolsSetting({ owned, take, here, onPrinters }: {
  owned: Owned;
  take: (owned: Owned) => void;
  /** Whether the library is on this computer, and not on another one's engine. */
  here: boolean;
  /** Shows the printers' own page. */
  onPrinters: () => void;
}) {
  // One row at a time: "tools Drill", or "materials " for a new one.
  const [open, setOpen] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const units = toolUnits(owned.unit);
  const close = () => setOpen(null);
  const rows = (kind: "tools" | "materials", list: Row[]) =>
    list.map((row) =>
      open === `${kind} ${row.name}` ? (
        <RowForm key={row.name} kind={kind} row={row} owned={owned} onDone={close} take={take} />
      ) : (
        <Line
          key={row.name}
          picture={kind === "tools" ? drawingOf(row.name) : materialOf(row.name)}
          name={row.name}
          note={kind === "tools" ? about(row, owned) : aboutSheet(row)}
          action="Change"
          label={`Change ${row.name}`}
          onAction={() => setOpen(`${kind} ${row.name}`)}
        />
      ),
    );
  const adding = open === "materials ";
  const newOne = <RowForm key="new" kind="materials" owned={owned} onDone={close} take={take} />;

  return (
    <div className="flex flex-col gap-7">
      {owned.printers.length || owned.tools.length ? (
        <Section title="Tools" action={<Button aria-haspopup="dialog" onClick={() => setSetup(true)}>Add or change tools</Button>}>
          {owned.printers.map(({ name, reach }) => (
            <Line key={`printer ${name}`} picture="3d-printer" name={name} note={{ text: `3D printer. Prints up to ${reach[units]}` }} action="Manage" label={`Manage ${name}`} onAction={onPrinters} />
          ))}
          {rows("tools", inOrder(owned.tools, owned.common))}
        </Section>
      ) : (
        <section className="flex flex-col gap-3">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">Tools</h3>
          <div className="flex flex-col items-start gap-3.5 rounded-[6px] border border-line px-5 pt-[22px] pb-5">
            <div className="flex items-center gap-2.5">
              {["hand-saw", "circular-saw", "3d-printer", "laser-cutter", "cricut"].map((tool) => <ToolPicture key={tool} tool={tool} size={56} />)}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] leading-5 font-semibold text-ink">No tools yet</span>
              <span className="text-[13px] leading-[18px] text-ink-soft">Add what you have, and nurb designs for it.</span>
            </div>
            <Button variant="ink" aria-haspopup="dialog" className="h-8! px-3.5!" onClick={() => setSetup(true)}>Add your tools</Button>
          </div>
        </section>
      )}
      {owned.materials.length || adding ? (
        <Section title="Materials" action={adding ? null : <Button onClick={() => setOpen("materials ")}>Add a material</Button>}>
          {rows("materials", owned.materials)}
          {adding ? newOne : null}
        </Section>
      ) : (
        <section className="flex flex-col gap-3">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">Materials</h3>
          <div className="flex items-center gap-3 rounded-[6px] border border-line px-5 py-4">
            <ToolPicture tool="plywood" size={40} />
            <div className="flex min-w-0 flex-1 flex-col gap-px">
              <span className="text-[14px] leading-5 font-semibold text-ink">No materials yet</span>
              <span className="text-[13px] leading-[18px] text-ink-soft">Save the plywood or other sheet you keep around.</span>
            </div>
            <Button className="h-8! px-3.5!" onClick={() => setOpen("materials ")}>Add a material</Button>
          </div>
        </section>
      )}
      <section className="flex flex-col items-start gap-2.5">
        <h3 className="text-[14px] leading-5 font-semibold text-ink">Sizes on cut lists</h3>
        <SegmentedControl
          fit
          className="h-8 [&_button]:px-3! [&_[aria-checked=false]]:text-ink-soft"
          label="Sizes on cut lists"
          options={UNITS}
          value={owned.units ?? "as"}
          onValueChange={(value) => {
            setError(null);
            setUnits(value === "as" ? null : (value as "in" | "mm")).then(take, (e) => setError(e instanceof Error ? e.message : String(e)));
          }}
        />
        {error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null}
        <p className="pt-3.5 text-[13px] leading-[18px] text-ink-soft">
          nurb keeps this list on {here ? "this computer" : "the computer that has your library"} and tells your AI that there is one. Your AI reads it when it plans something new or you ask about it. When a design is built, your AI also sees what matters for it from the list, like a thickness you measured.
        </p>
      </section>
      {setup ? <ToolsSetupHost onPrinters={onPrinters} onClose={() => setSetup(false)} /> : null}
    </div>
  );
}

import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { Button, toolUnits } from "@nurb/ui";
import { changeOwned, type Owned, type OwnedMaterial, type OwnedTool } from "@nurb/workbench/api";
import ModelPicker from "@nurb/workbench/ModelPicker";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { cutsWith, drawingOf, inOrder, materialOf, tapes, tileOf } from "@nurb/workbench/toolKinds";
import { choiceOf, NOT_LISTED } from "@nurb/workbench/toolsDraft";
import { Labelled, leaving, line, openAt, said, TextField, type Note } from "./SettingRows";

type Row = OwnedTool & OwnedMaterial;
type Key = "name" | "blade" | "bit" | "takes" | "thickness" | "sheet" | "kerf";
type Field = { key: Key; label: string; placeholder: string; width: string };

const NAME = "w-[190px] shrink-0";
const SMALL = "w-[120px] shrink-0";

const commonOf = (row: OwnedTool, { common }: Owned) => common.find((tool) => tool.name === tileOf(row, common));

// Which sizes are worth keeping about a tool. One nurb doesn't know may have either.
function facts(row: Row, owned: Owned): Field[] {
  const known = commonOf(row, owned);
  const takes = known ? known.takes : "Biggest piece";
  return [
    ...(known?.bit || row.bit ? [{ key: "bit" as const, label: "Bit width", placeholder: "1/4 in", width: SMALL }] : []),
    ...((known ? known.blade : /saw/i.test(row.name)) || row.blade ? [{ key: "blade" as const, label: "Blade width", placeholder: "1/8 in", width: SMALL }] : []),
    ...(!known?.models && !known?.usual_bit && (takes || row.takes) ? [{ key: "takes" as const, label: takes ?? "Biggest piece", placeholder: takes === "Widest cut" ? "24 in" : "12 x 24 in", width: SMALL }] : []),
  ];
}

const SHEET: Field[] = [
  { key: "thickness", label: "Measured thickness", placeholder: "0.703 in", width: "w-[150px] shrink-0" },
  { key: "sheet", label: "Sheet size", placeholder: "4 x 8 ft", width: SMALL },
];
// Only worth asking for beside a laser, or where somebody already said it.
const CUT: Field = { key: "kerf", label: "Your laser cuts away", placeholder: "0.2 mm", width: NAME };

/** What nurb keeps about a tool, and what to call the size it still needs. Null for a tool with nothing to set. */
export function about(row: OwnedTool, owned: Owned): (NonNullable<Note> & { add?: string }) | null {
  const tile = commonOf(row, owned);
  if (tile?.models) {
    const reach = row.takes ?? row.reach?.[toolUnits(owned.unit)];
    const words = [
      row.name !== tile.name && tile.name,
      reach && `Cuts up to ${reach}${guessed(row, tile.name) ? ", a guess" : ""}`,
      row.bit && `Bit ${row.bit}`,
    ].filter(Boolean);
    return reach ? { text: words.join(". ") } : { text: "No model yet", missing: true, add: "Pick your model" };
  }
  if (tile?.usual_bit) return { text: cutsWith(row.bit ?? tile.usual_bit[toolUnits(owned.unit)]) };
  const fields = facts(row, owned);
  const words = fields.filter(({ key }) => row[key as keyof OwnedTool]).map(({ key, label }) => `${key === "blade" ? "Blade" : label} ${row[key as keyof OwnedTool]}`).join(", ");
  // A saw whose widest cut is known can still have no blade width.
  const blade = fields.some(({ key }) => key === "blade") && !row.blade;
  if (words) return { text: words.charAt(0) + words.slice(1).replace(/, ([A-Z])/g, (_, letter: string) => `, ${letter.toLowerCase()}`), ...(blade ? { add: "Add blade width" } : {}) };
  return blade ? { text: "No blade width yet", missing: true, add: "Add blade width" } : null;
}

// A mat is sold in one or two sizes, so nurb says the usual one without a warning.
const guessed = (row: OwnedTool, tile: string) => !row.takes && !row.sure && tile !== "Cricut";

export function aboutSheet(row: OwnedMaterial): NonNullable<Note> & { add?: string } {
  const day = row.measured && new Date(`${row.measured}T12:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const rest = [row.sheet && `${row.sheet} sheets`, row.kerf && `Your laser cuts away ${row.kerf}`].filter(Boolean);
  if (!row.thickness) return { text: ["Not measured yet", ...(rest.length ? rest : ["Joints fit only at the real thickness"])].join(". "), missing: true, add: "Add thickness" };
  return { text: [`${row.thickness} thick${day ? `, measured ${day}` : ""}`, ...rest].join(". ") };
}

/** A tool or a material, open for changes in its own place. */
export function RowForm({ kind, row, owned, onDone, take, className = line }: {
  kind: "tools" | "materials";
  /** Absent for a new material. */
  row?: Row;
  owned: Owned;
  /** With its name, once it is saved. */
  onDone: (name?: string) => void;
  take: (owned: Owned) => void;
  className?: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const units = toolUnits(owned.unit);
  const tile = kind === "tools" && row ? commonOf(row, owned) : undefined;
  const machine = tile?.models ? tile : undefined;
  const reachOf = (model: string) => machine?.models?.find((one) => one.name === model)?.reach?.[units] ?? "";
  const [values, setValues] = useState<Partial<Record<Key, string>>>({ ...row, ...(machine ? { takes: row!.takes ?? row!.reach?.[units] ?? "" } : {}) });
  const [model, setModel] = useState(() => (machine ? choiceOf(row!, units).model : ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const laser = Boolean(row?.kerf) || (row && materialOf(row.name) !== "vinyl" && owned.tools.some((tool) => tool.is === "Laser cutter"));
  const fields = kind === "tools" ? facts(row!, owned) : laser ? [...SHEET, CUT] : SHEET;
  const name = values.name ?? "";
  // The button that opened it is gone, so the keyboard goes on in the first thing worth changing.
  useEffect(() => {
    const at = machine || !row || !fields.length || (kind === "tools" && !about(row, owned)) ? 0 : 1;
    openAt(form.current, form.current?.querySelectorAll<HTMLElement>("[aria-haspopup=listbox], input")[at]);
  }, []);
  const change = (key: Key, value: string) => {
    setValues((had) => ({ ...had, [key]: value }));
    setError(null);
  };

  const send = async (next: OwnedTool | OwnedMaterial | null) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      take(await changeOwned(kind, row?.name ?? null, next, machine && next ? units : undefined));
      onDone(next?.name.trim());
    } catch (e) {
      setError(said(e));
      setBusy(false);
    }
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    const sizes = Object.fromEntries(fields.map(({ key }) => [key, values[key] ?? ""]));
    if (!machine) return void send({ ...sizes, name });
    const was = choiceOf(row!, units).model;
    const area = (values.takes ?? "").trim();
    const same = model === was && area === (row!.takes ?? row!.reach?.[units] ?? "");
    const listed = model && model !== NOT_LISTED;
    void send({
      ...sizes,
      // A name they typed for a machine nurb doesn't know stays.
      name: model === was || (!listed && !row!.model) ? row!.name : listed ? model : machine.name,
      // A size somebody looked at and left alone is still nurb's, and never saved as theirs.
      ...(same ? {} : { takes: listed && area === reachOf(model) ? "" : /^[\d\s./,x×*-]+$/i.test(area) ? `${area} ${units}` : area }),
    });
  };
  const box = ({ key, label, placeholder, width }: Field) => (
    <TextField key={key} label={label} className={width} maxLength={60} placeholder={placeholder} value={values[key] ?? ""} onChange={(event) => change(key, event.target.value)} />
  );
  const unsure = machine && machine.name !== "Cricut" && model && model !== NOT_LISTED && values.takes === reachOf(model) && machine.models!.find((one) => one.name === model)?.sure === false;

  return (
    <form ref={form} onSubmit={save} onKeyDown={leaving(() => onDone())} aria-label={row ? `Change ${row.name}` : "Add a material"} className={clsx("flex flex-col gap-3.5 py-3.5", className)}>
      <div className="flex items-start gap-3">
        <ToolPicture tool={kind === "tools" ? drawingOf(row!.name) : materialOf(name)} tape={kind === "tools" ? tapes(inOrder(owned.tools, owned.common).map((tool) => tool.name))[row!.name] : undefined} size={40} />
        <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-2.5 gap-y-3.5">
          {machine ? (
            <>
              <Labelled label={machine.name} className="w-60 shrink-0">
                <ModelPicker wide label={machine.name} models={machine.models!} value={model} onChange={(next) => {
                  setModel(next);
                  change("takes", next === NOT_LISTED ? "" : reachOf(next));
                }} />
              </Labelled>
              {box({ key: "takes", label: `${machine.takes}${unsure ? ", a guess" : ""}`, placeholder: units === "in" ? "12 x 20 in" : "300 x 500 mm", width: "w-[150px] shrink-0" })}
            </>
          ) : box({ key: "name", label: kind === "tools" ? "Tool" : "Material", placeholder: kind === "tools" ? "Table saw" : "3/4 in plywood", width: NAME })}
          {fields.map(box)}
        </div>
      </div>
      {error ? <p role="alert" className="pl-[52px] text-[13px] leading-[18px] text-fail">{error}</p> : null}
      <div className="flex items-center gap-2 pl-[52px]">
        {row ? <Button variant="ghost" className="px-0! text-ink-soft! hover:bg-transparent! hover:text-ink!" disabled={busy} onClick={() => void send(null)}>Remove</Button> : null}
        <span className="flex-1" />
        <Button disabled={busy} onClick={() => onDone()}>Cancel</Button>
        <Button type="submit" variant="ink" disabled={busy || (!machine && !name.trim())}>Save</Button>
      </div>
    </form>
  );
}

import { useState, type FormEvent } from "react";
import { Button, toolUnits, WhichOne, type CommonTool } from "@nurb/ui";
import { changeOwned, setUnits, type Owned, type OwnedMaterial, type OwnedTool } from "@nurb/workbench/api";

type Kind = "tools" | "materials";
type Row = OwnedTool & OwnedMaterial;
type Field = { key: keyof Row; label: string; placeholder: string; width: string };

const CUTTER = /cricut|silhouette|cameo|scan ?n ?cut|cutting machine|vinyl cutter/i;
const CNC = /\bcnc\b|x-?\s?carve|shapeoko|\bnomad\b|onefinity|longmill|altmill|genmitsu|bobscnc|maslow|shaper origin|stepcraft|millright|foxalien|\b30(18|20)\b|\b40(30|40)\b|\b6040\b/i;
const LASER = /laser|glowforge|xtool|\bk40\b|omtech|ortur|atomstack|sculpfun|falcon|gweike/i;

// The common tool this one is, by what the engine said of it or by the name being typed.
function commonOf(name: string, common: CommonTool[], row?: Row): CommonTool | undefined {
  const typed = name.trim().toLowerCase();
  const is = common.find((tool) => tool.name.toLowerCase() === typed || tool.models?.some((model) => model.name.toLowerCase() === typed))?.name
    ?? (row?.name === name ? row.is : undefined)
    ?? (LASER.test(name) ? "Laser cutter" : CNC.test(name) ? "CNC machine" : CUTTER.test(name) ? "Cricut" : undefined);
  return common.find((tool) => tool.name === is);
}

// Its models to pick from. Another maker's cutting machine has none, since nurb knows only Cricut's.
const modelsOf = (name: string, tool?: CommonTool) => (tool?.models && (tool.name !== "Cricut" || /cricut/i.test(name)) ? tool : undefined);

// Which sizes are worth keeping about a tool. One nurb doesn't know may have either.
function facts(name: string, common: CommonTool[], row?: Row): Field[] {
  const known = commonOf(name, common, row);
  const blade = known ? known.blade : /saw/i.test(name);
  const takes = known ? known.takes : "Biggest piece";
  return [
    ...(known?.bit || row?.bit ? [{ key: "bit" as const, label: "Bit width", placeholder: "1/4 in", width: "w-32" }] : []),
    ...(blade || row?.blade ? [{ key: "blade" as const, label: "Blade width", placeholder: "1/8 in", width: "w-32" }] : []),
    ...(takes || row?.takes ? [{ key: "takes" as const, label: takes ?? "Biggest piece", placeholder: takes === "Widest cut" ? "24 in" : takes === "Mat size" ? "12 x 12 in" : "12 x 24 in", width: "w-40" }] : []),
  ];
}

const SHEET: Field[] = [
  { key: "thickness", label: "Measured thickness", placeholder: "0.703 in", width: "w-36" },
  { key: "sheet", label: "Sheet size", placeholder: "4 x 8 ft", width: "w-32" },
];

// Only worth asking for beside a laser, or where somebody already said it.
const CUT: Field = { key: "kerf", label: "Width of the laser’s cut", placeholder: "0.2 mm", width: "w-44" };

function detail(kind: Kind, row: Row, { common, units }: Owned): string {
  if (kind === "tools") {
    const takes = row.takes ?? (row.reach && `${row.reach[toolUnits(units)]}${row.sure ? "" : ", a guess"}`);
    return [row.model && row.is !== "Cricut" && row.is, row.blade && `Blade ${row.blade}`, row.bit && `Bit ${row.bit}`, takes && `${facts(row.name, common, row).find((f) => f.key === "takes")!.label} ${takes}`].filter(Boolean).join(" · ");
  }
  const day = row.measured && new Date(`${row.measured}T12:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return [row.thickness ? `${row.thickness}${day ? `, measured ${day}` : ""}` : "Not measured yet", row.sheet && `${row.sheet} sheets`, row.kerf && `Laser cuts ${row.kerf} wide`].filter(Boolean).join(" · ");
}

const input = "h-8 w-full rounded-[4px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none placeholder:text-faint focus:border-accent";

function RowForm({ kind, row, laser, owned: { common, units }, onDone, take }: { kind: Kind; row?: Row; laser: boolean; owned: Owned; onDone: () => void; take: (owned: Owned) => void }) {
  // A row named after its model opens as the machine it is, with that model picked.
  const [values, setValues] = useState<Partial<Record<keyof Row, string>>>(() => (row ? { name: row.model === row.name ? row.is : row.name, blade: row.blade, bit: row.bit, takes: row.takes, thickness: row.thickness, sheet: row.sheet, kerf: row.kerf } : {}));
  const [model, setModel] = useState(row?.model ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = values.name ?? "";
  const tool = kind === "tools" ? commonOf(name, common, row) : undefined;
  const machine = modelsOf(name, tool);
  const which = machine?.models?.find((one) => one.name === model || one.name.toLowerCase() === name.trim().toLowerCase())?.name ?? "";
  const fields = kind === "tools" ? (name.trim() ? facts(name, common, row).filter((f) => !machine || f.key !== "takes") : []) : laser || row?.kerf ? [...SHEET, CUT] : SHEET;

  const send = async (next: Row | null) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      take(await changeOwned(kind, row?.name ?? null, next));
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    void send({
      name: machine && which && name === machine.name ? which : name,
      ...Object.fromEntries(fields.map(({ key }) => [key, values[key] ?? ""])),
      ...(machine ? { takes: values.takes ?? "" } : {}),
    });
  };
  const field = (key: keyof Row, label: string, placeholder: string, width: string) => (
    <label key={key} className={`flex flex-col gap-1 ${width}`}>
      <span className="text-caption text-muted">{label}</span>
      <input
        className={input}
        autoFocus={key === (row ? fields[0]?.key ?? "name" : "name")}
        autoComplete="off"
        list={key === "name" && kind === "tools" ? "common-tools" : undefined}
        maxLength={60}
        placeholder={placeholder}
        value={values[key] ?? ""}
        onChange={(e) => {
          setValues({ ...values, [key]: e.target.value });
          // A model lives in the name, so another name drops it, on screen too.
          if (key === "name") setModel("");
          setError(null);
        }}
      />
    </label>
  );

  return (
    <form onSubmit={save} aria-label={row ? `Change ${row.name}` : kind === "tools" ? "Add a tool" : "Add a material"} className="flex flex-col gap-3 border-b border-line-soft py-3">
      <div className="flex flex-wrap gap-2.5">
        {field("name", kind === "tools" ? "Tool" : "Material", kind === "tools" ? "Table saw" : "3/4 in plywood", "w-52")}
        {machine ? (
          <div className="min-w-72 flex-1">
            <WhichOne
              tool={machine}
              units={units}
              value={{ model: which, takes: values.takes ?? null }}
              onChange={(next) => {
                setModel(next.model);
                // Another model takes the row's name with it, and its own size.
                setValues({ ...values, name: next.model === which ? name : machine.name, takes: next.takes ?? undefined });
                setError(null);
              }}
            />
          </div>
        ) : null}
        {fields.map((f) => field(f.key, f.label, f.placeholder, f.width))}
        {kind === "tools" ? <datalist id="common-tools">{common.map((tool) => <option key={tool.name} value={tool.name} />)}</datalist> : null}
      </div>
      {error ? <p role="alert" className="text-label text-fail">{error}</p> : null}
      <div className="flex items-center gap-2">
        {row ? <Button variant="ghost" className="-ml-3" disabled={busy} onClick={() => void send(null)}>Remove</Button> : null}
        <span className="flex-1" />
        <Button disabled={busy} onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="ink" disabled={busy || !name.trim()}>Save</Button>
      </div>
    </form>
  );
}

function List({ kind, owned, take }: { kind: Kind; owned: Owned; take: (owned: Owned) => void }) {
  // The row being changed, or "" for a new one.
  const [open, setOpen] = useState<string | null>(null);
  const rows: Row[] = owned[kind];
  const laser = owned.tools.some((tool) => tool.is === "Laser cutter");
  const close = () => setOpen(null);
  return (
    <div className="flex flex-col">
      <h3 className="text-[13.5px] leading-[18px] font-semibold text-ink">{kind === "tools" ? "Tools" : "Materials"}</h3>
      {rows.length === 0 && open === null ? (
        <p className="pt-1.5 text-[13.5px] leading-[18px] text-muted">
          {kind === "tools" ? "None saved. nurb asks when a job is better with more than a printer." : "None saved. Add the plywood or other sheet you have."}
        </p>
      ) : null}
      {rows.map((row) =>
        open === row.name ? (
          <RowForm key={row.name} kind={kind} row={row} laser={laser} owned={owned} onDone={close} take={take} />
        ) : (
          <div key={row.name} className="flex min-h-11 items-center gap-3 border-b border-line-soft py-1.5">
            <span className="w-52 shrink-0 text-[13.5px] leading-[18px] font-medium break-words text-ink">{row.name}</span>
            <span className="min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft">{detail(kind, row, owned)}</span>
            <button type="button" aria-label={`Change ${row.name}`} onClick={() => setOpen(row.name)} className="chrome text-label shrink-0 text-muted transition-colors hover:text-ink">
              Change
            </button>
          </div>
        ),
      )}
      {open === "" ? (
        <RowForm kind={kind} laser={laser} owned={owned} onDone={close} take={take} />
      ) : (
        <Button className="mt-3 self-start" onClick={() => setOpen("")}>{kind === "tools" ? "Add a tool" : "Add a material"}</Button>
      )}
    </div>
  );
}

const UNITS = [[null, "As I write them"], ["in", "Inches"], ["mm", "Millimeters"]] as const;

function Units({ owned, take }: { owned: Owned; take: (owned: Owned) => void }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <fieldset className="flex flex-col">
      <legend className="text-[13.5px] leading-[18px] font-semibold text-ink">Sizes on cut lists</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2 pt-3">
        {UNITS.map(([units, label]) => (
          <label key={label} className="flex cursor-pointer items-center gap-2 text-[13.5px] leading-[18px] text-ink">
            <input
              type="radio"
              name="cut-list-units"
              className="size-4 accent-accent"
              checked={(owned.units ?? null) === units}
              onChange={() => {
                setError(null);
                setUnits(units).then(take, (e) => setError(e instanceof Error ? e.message : String(e)));
              }}
            />
            {label}
          </label>
        ))}
      </div>
      {error ? <p role="alert" className="text-label pt-2 text-fail">{error}</p> : null}
    </fieldset>
  );
}

/** Settings, Tools and materials: what the person has besides a printer, for every project. */
export default function ToolsSetting({ owned, take }: { owned: Owned; take: (owned: Owned) => void }) {
  return (
    <div className="flex flex-col gap-7 pt-2">
      <List kind="tools" owned={owned} take={take} />
      <List kind="materials" owned={owned} take={take} />
      <Units owned={owned} take={take} />
    </div>
  );
}

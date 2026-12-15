import { useRef, useState, type ComponentProps } from "react";
import type { HardwareItem } from "@nurb/ui";
import { removeHardware, saveHardware, type HardwareQuestion } from "@nurb/workbench/api";
import HardwareDrawer from "./HardwareDrawer";
import HardwareScan from "./HardwareScan";
import { catalog, hardwareTypes } from "./hardware";

type Kind = HardwareItem["kind"];

const SIZES = ["M1.6", "M2", "M2.5", "M3", "M4", "M5", "M6", "M8", "M10", "M12", "#4-40", "#6-32", "1/4-20"];
const types = Object.entries(hardwareTypes).sort(([, a], [, b]) => a.localeCompare(b));
const TIE_WIDTHS = ["2.5", "3.6", "4.8", "7.6"];

const field = "h-8 w-full rounded-[3px] border border-line bg-ground px-2 text-[13px] text-ink outline-none focus:border-accent";
const caption = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";

function Field({ label, children, width = "w-24" }: { label: string; children: React.ReactNode; width?: string }) {
  return (
    <label className={`flex shrink-0 flex-col gap-1 ${width}`}>
      <span className={caption}>{label}</span>
      {children}
    </label>
  );
}

/** Settings, Hardware: what is in the person's drawer, for every project. */
type Props = Pick<ComponentProps<typeof HardwareScan>, "agents" | "checking" | "onAgents"> & {
  items: HardwareItem[] | null;
  take: (items: HardwareItem[]) => void;
};

export default function HardwareSetting({ items, take, ...scan }: Props) {
  const [adding, setAdding] = useState(false);
  const [question, setQuestion] = useState<HardwareQuestion & { resolved: () => void }>();
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kind, setKind] = useState<Kind>("insert");
  const [size, setSize] = useState("M3");
  const [length, setLength] = useState("");
  const [od, setOd] = useState("");
  const [hole, setHole] = useState("");
  const [head, setHead] = useState<NonNullable<HardwareItem["head"]>>("socket");
  const [style, setStyle] = useState("hex");
  const [model, setModel] = useState("");
  const component = catalog.parts[kind as keyof typeof catalog.parts];
  const styles: Record<string, string> | undefined = kind === "nut" || kind === "washer" ? catalog[kind] : undefined;
  const [shape, setShape] = useState<"round" | "block">("round");
  const [across, setAcross] = useState("");
  const [wide, setWide] = useState("");
  const [thick, setThick] = useState("");
  const [tie, setTie] = useState("3.6");
  const [ring, setRing] = useState("");
  const [number, setNumber] = useState("");
  const [dia, setDia] = useState("");

  function clearFields() {
    setModel("");
    setLength("");
    setOd("");
    setHole("");
    setAcross("");
    setWide("");
    setThick("");
    setRing("");
    setNumber("");
    setDia("");
  }

  function complete(item: HardwareQuestion, resolved: () => void) {
    const next = types.find(([key]) => key === item.kind)?.[0] as Kind | undefined;
    setKind(next ?? "other");
    setStyle(next === "washer" ? "flat" : "hex");
    clearFields();
    setSize("");
    setError(null);
    setQuestion({ ...item, resolved });
    setAdding(true);
    requestAnimationFrame(() => {
      form.current?.scrollIntoView({ block: "nearest" });
      form.current?.querySelector<HTMLElement>("input, select")?.focus();
    });
  }

  const act = async (run: () => Promise<{ hardware: HardwareItem[] }>, done?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      take((await run()).hardware);
      done?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // A magnet is named by its size as sold: 6x3 round, 10x5x2 block.
  const magnetSize = (shape === "round" ? [across, thick] : [across, wide, thick]).map((n) => n.trim() || "?").join("x");
  // A bumper is named by its size as sold, diameter by height: 12.7x3.6.
  const bumperSize = [across, thick].map((n) => n.trim() || "?").join("x");

  const add = () =>
    act(
      () =>
        saveHardware({
          kind,
          size: component ? model.trim() : kind === "magnet" ? magnetSize : kind === "bumper" ? bumperSize : kind === "zip_tie" ? tie : kind === "oring" ? ring : kind === "bearing" ? number.trim() : kind === "pin" ? dia.trim() : size,
          ...(kind === "screw" || kind === "insert" || kind === "pin" ? { length: Number(length) || undefined } : {}),
          ...(kind === "insert" ? { od: Number(od) || undefined, hole: Number(hole) || undefined } : {}),
          ...(kind === "screw" ? { head } : {}),
          ...(styles ? { style } : {}),
        }),
      () => {
        setAdding(false);
        question?.resolved();
        setQuestion(undefined);
        clearFields();
      },
    );

  const odNumber = Number(od);
  const preview = component
    ? `${model.trim() || "?"} ${component[1]}`.trim()
    : styles
      ? `${size} ${styles[style] === "T" ? "T" : styles[style].toLowerCase()} ${kind}`
      : kind === "zip_tie"
      ? `${tie} mm zip tie`
      : kind === "oring"
      ? `${ring.trim() || "?"} O-ring`
      : kind === "magnet"
      ? `${magnetSize.split("x").join(" × ")} mm ${shape} magnet`
      : kind === "bumper"
      ? `${bumperSize.split("x").join(" × ")} mm rubber bumper`
      : kind === "bearing"
      ? `${number.trim().toUpperCase().replace(/-?(2RS|ZZ|RS)$/, "") || "?"} bearing`
      : kind === "pin"
      ? `${dia || "?"} × ${length || "?"} mm dowel pin`
      : kind === "screw"
        ? `${size} × ${length || "?"} mm ${catalog.heads[head].toLowerCase().replace(" head", "-head")} screw`
        : `${size} × ${length || "?"} mm heat-set insert`;

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[17px] leading-[22px] tracking-tight text-ink">Hardware</h2>
        {!adding && <button type="button" disabled={busy || !items}
          className="chrome mono-label text-accent-ink hover:text-accent disabled:opacity-50"
          onClick={() => { setQuestion(undefined); setAdding(true); }}>+ Add manually</button>}
      </div>
      <p className="-mt-2.5 text-[13.5px] leading-[18px] text-muted">Nurb saves labeled hardware from chat photos here so you can use it across your projects.</p>
      {items && <HardwareScan {...scan} complete={complete} take={take} busy={busy} setBusy={setBusy} />}
      {adding ? (
        <form ref={form}
          className="flex flex-col gap-2.5 rounded-[4px] border border-line p-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void add();
          }}
        >
          {question && <p className="text-[13px] text-muted"><strong className="text-ink">{question.label}</strong> {question.reason}</p>}
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Hardware type" width="w-44">
              <select className={field} value={kind} onChange={(e) => {
                setKind(e.target.value as Kind);
                setStyle(e.target.value === "washer" ? "flat" : "hex");
                setModel("");
                setError(null);
              }}>
                {types.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </Field>
            {component ? (
              <Field label={kind === "other" ? "Part name and size" : "Size or model"} width="min-w-48 flex-1">
                <input className={field} required maxLength={72} value={model} placeholder={component[2]} onChange={(e) => setModel(e.target.value)} />
              </Field>
            ) : kind === "zip_tie" ? (
              <Field label="Width mm" width="w-24">
                <select className={field} value={tie} onChange={(e) => setTie(e.target.value)}>
                  {TIE_WIDTHS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </Field>
            ) : kind === "oring" ? (
              <Field label="Size" width="w-32">
                <input className={field} value={ring} placeholder="AS568-030" onChange={(e) => setRing(e.target.value)} />
              </Field>
            ) : kind === "magnet" ? (
              <>
                <Field label="Shape" width="w-24">
                  <select className={field} value={shape} onChange={(e) => setShape(e.target.value as "round" | "block")}>
                    <option value="round">Round</option>
                    <option value="block">Block</option>
                  </select>
                </Field>
                <Field label={shape === "round" ? "Across mm" : "Length mm"}>
                  <input className={field} inputMode="decimal" value={across} onChange={(e) => setAcross(e.target.value)} />
                </Field>
                {shape === "block" ? (
                  <Field label="Width mm">
                    <input className={field} inputMode="decimal" value={wide} onChange={(e) => setWide(e.target.value)} />
                  </Field>
                ) : null}
                <Field label="Thick mm">
                  <input className={field} inputMode="decimal" value={thick} onChange={(e) => setThick(e.target.value)} />
                </Field>
              </>
            ) : kind === "bumper" ? (
              <>
                <Field label="Across mm">
                  <input className={field} inputMode="decimal" value={across} onChange={(e) => setAcross(e.target.value)} />
                </Field>
                <Field label="Height mm">
                  <input className={field} inputMode="decimal" value={thick} onChange={(e) => setThick(e.target.value)} />
                </Field>
              </>
            ) : kind === "bearing" ? (
              <Field label="Number" width="w-28">
                <input className={field} value={number} placeholder="608" onChange={(e) => setNumber(e.target.value)} />
              </Field>
            ) : kind === "pin" ? (
              <Field label="Across mm">
                <input className={field} inputMode="decimal" value={dia} onChange={(e) => setDia(e.target.value)} />
              </Field>
            ) : (
              <Field label="Thread">
                <input required list="hardware-threads" className={field} value={size} onChange={(e) => setSize(e.target.value)} />
                <datalist id="hardware-threads">
                  {SIZES.map((s) => <option key={s} value={s} />)}
                </datalist>
              </Field>
            )}
            {styles && (
              <Field label="Style" width="w-32">
                <select className={field} value={style} onChange={(e) => setStyle(e.target.value)}>
                  {Object.entries(styles).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                </select>
              </Field>
            )}
            {kind === "screw" || kind === "insert" || kind === "pin" ? (
              <Field label="Length mm">
                <input className={field} inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} />
              </Field>
            ) : null}
            {kind === "insert" ? (
              <>
                <Field label="Width mm">
                  <input className={field} inputMode="decimal" value={od} onChange={(e) => setOd(e.target.value)} />
                </Field>
                <Field label="Hole mm">
                  <input
                    className={field}
                    inputMode="decimal"
                    value={hole}
                    placeholder={odNumber > 0.4 ? String(Math.round((odNumber - 0.4) * 100) / 100) : ""}
                    onChange={(e) => setHole(e.target.value)}
                  />
                </Field>
              </>
            ) : null}
            {kind === "screw" ? (
              <Field label="Head" width="w-28">
                <select className={field} value={head} onChange={(e) => setHead(e.target.value as typeof head)}>
                  {Object.entries(catalog.heads).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                </select>
              </Field>
            ) : null}
            <div className="flex-1" />
            <button
              type="button"
              className="chrome mono-label h-8 px-2 text-muted transition-colors hover:text-ink"
              onClick={() => {
                setAdding(false);
                setError(null);
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="chrome mono-label h-8 rounded-[3px] bg-accent px-3.5 text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              Add
            </button>
          </div>
          <p className="text-[13px] leading-[18px] text-muted">
            {component && !model ? `Include a size or model number, like ${component[2]}.` : `Saves as ${preview}.`}
            {kind === "insert" ? " Most bags list thread, length and width. Leave the hole empty and nurb uses 0.4 mm under the width." : ""}
            {kind === "zip_tie" ? " The bag lists width by length, like 3.6 × 150. Only the width changes a part." : ""}
            {kind === "magnet" ? " The bag lists it like 6x3 for round or 10x5x2 for a block." : ""}
            {kind === "bumper" ? " The bag lists diameter and height, like 12.7 × 3.6 mm for a 3M SJ5312." : ""}
            {kind === "oring" ? " Write an AS568 number like AS568-030, or a metric ring as inside diameter by thickness, like 20x2." : ""}
            {kind === "bearing" ? " The number on the box, like 608 or LM8UU. Shields and seals like 2RS or ZZ don't matter." : ""}
            {kind === "pin" ? " A dowel pin or a length of smooth rod." : ""}
          </p>
        </form>
      ) : null}
      {error ? (
        <p className="mono-label text-fail" role="alert">
          {error}
        </p>
      ) : null}
      {items && <HardwareDrawer items={items} busy={busy} remove={(name) => void act(() => removeHardware(name))} />}
    </>
  );
}

import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { Button, typedNumber, type HardwareItem } from "@nurb/ui";
import { removeHardware, saveHardware, type HardwareQuestion } from "@nurb/workbench/api";
import HardwareDrawer from "./HardwareDrawer";
import HardwareScan from "./HardwareScan";
import { catalog, hardwareTypes } from "./hardware";
import { Group, Labelled, leaving, said, Select } from "./SettingRows";
import { field as boxed } from "@nurb/workbench/ToolFields";

type Kind = HardwareItem["kind"];

const SIZES = ["M1.6", "M2", "M2.5", "M3", "M4", "M5", "M6", "M8", "M10", "M12", "#4-40", "#6-32", "1/4-20"];
const types = Object.entries(hardwareTypes).sort(([, a], [, b]) => a.localeCompare(b));
/** As `CUT_BY` in on_hand.py. */
const cutBy = (kind: string) => kind === "insert" || kind === "oring";
const TIE_WIDTHS = ["2.5", "3.6", "4.8", "7.6"];

const field = `${boxed} w-full`;

function Field({ label, children, width = "w-24" }: { label: string; children: React.ReactNode; width?: string }) {
  return <label className="contents"><Labelled label={label} className={`shrink-0 ${width}`}>{children}</Labelled></label>;
}

/** Hardware, in Settings, Materials and hardware: what is in the person's drawer, for every project. */
type Props = Pick<ComponentProps<typeof HardwareScan>, "agents" | "checking" | "onAgents"> & {
  items: HardwareItem[] | null;
  take: (items: HardwareItem[]) => void;
  /** Only the sizes nurb cuts holes and grooves by, while another app lists what they own. */
  onlyCuts?: boolean;
};

export default function HardwareSetting({ items, take, onlyCuts = false, ...scan }: Props) {
  const [adding, setAdding] = useState(false);
  const scanner = useRef<() => void>(null);
  const byHand = useRef<HTMLButtonElement>(null);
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
      form.current?.querySelector<HTMLElement>("input, select")?.focus();
    });
  }

  // Its buttons are at the bottom, and each kind of hardware makes it another height.
  useLayoutEffect(() => {
    if (adding) form.current?.scrollIntoView({ block: "nearest" });
  }, [adding, kind, question]);

  const act = async (run: () => Promise<{ hardware: HardwareItem[] }>, done?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      take((await run()).hardware);
      done?.();
    } catch (e) {
      setError(said(e));
    } finally {
      setBusy(false);
    }
  };

  // A magnet is named by its size as sold: 6x3 round, 10x5x2 block.
  const magnetSize = (shape === "round" ? [across, thick] : [across, wide, thick]).map((n) => n.trim() || "?").join("x");
  // A bumper is named by its size as sold, diameter by height: 12.7x3.6.
  const bumperSize = [across, thick].map((n) => n.trim() || "?").join("x");

  const add = () => {
    // The engine would use its own hole size for one it can't read, without a word.
    if (kind === "insert" && hole.trim() && !(typedNumber(hole) > 0)) return setError("Write the hole in mm, like 5.6, or leave it empty.");
    return act(
      () =>
        saveHardware({
          kind,
          size: component ? model.trim() : kind === "magnet" ? magnetSize : kind === "bumper" ? bumperSize : kind === "zip_tie" ? tie : kind === "oring" ? ring : kind === "bearing" ? number.trim() : kind === "pin" ? dia.trim().replace(",", ".") : size,
          ...(kind === "screw" || kind === "insert" || kind === "pin" ? { length: typedNumber(length) || undefined } : {}),
          ...(kind === "insert" ? { od: typedNumber(od) || undefined, hole: typedNumber(hole) || undefined } : {}),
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
  };

  const odNumber = typedNumber(od);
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

  const openForm = () => {
    setQuestion(undefined);
    setError(null);
    setAdding(true);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("select")?.focus());
  };
  const leave = () => {
    setAdding(false);
    setQuestion(undefined);
    setError(null);
    requestAnimationFrame(() => byHand.current?.focus());
  };

  return (
    <Group title={onlyCuts ? "Sizes nurb cuts by" : "Hardware"} action={
      <span className="flex gap-2">
        <Button ref={byHand} disabled={busy || !items || adding} onClick={openForm}>{onlyCuts ? "Add a size" : "Add by hand"}</Button>
        {onlyCuts ? null : <Button icon="image" title="Choose photos that show the size labels" disabled={busy || !items || scan.checking} onClick={() => scanner.current?.()}>Scan photos</Button>}
      </span>
    }>
      {onlyCuts ? <p className="pb-1 text-[13px] leading-[18px] text-ink-soft">They decide how big nurb makes the hole for an insert and the groove for an O-ring, so they stay here.</p> : null}
      {items && !onlyCuts && <HardwareScan {...scan} start={scanner} complete={complete} take={take} busy={busy} setBusy={setBusy} />}
      {adding ? (
        <form ref={form} aria-label="Add hardware by hand" onKeyDown={leaving(leave)}
          className="mt-2 mb-1 flex flex-col gap-3 rounded-[6px] border border-line p-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void add();
          }}
        >
          {question && <p className="text-[13px] leading-[18px] text-ink-soft"><strong className="font-medium text-ink">{question.label}</strong> {question.reason}</p>}
          <div className="flex flex-wrap items-end gap-2.5">
            <Field label="Hardware type" width="w-44">
              <Select value={kind} onChange={(e) => {
                setKind(e.target.value as Kind);
                setStyle(e.target.value === "washer" ? "flat" : "hex");
                setModel("");
                setError(null);
              }}>
                {types.filter(([key]) => !onlyCuts || cutBy(key)).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </Select>
            </Field>
            {component ? (
              <Field label={kind === "other" ? "Part name and size" : "Size or model"} width="min-w-48 flex-1">
                <input className={field} required maxLength={72} value={model} placeholder={component[2]} onChange={(e) => setModel(e.target.value)} />
              </Field>
            ) : kind === "zip_tie" ? (
              <Field label="Width mm" width="w-24">
                <Select value={tie} onChange={(e) => setTie(e.target.value)}>
                  {TIE_WIDTHS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </Select>
              </Field>
            ) : kind === "oring" ? (
              <Field label="Size" width="w-32">
                <input className={field} value={ring} placeholder="AS568-030" onChange={(e) => setRing(e.target.value)} />
              </Field>
            ) : kind === "magnet" ? (
              <>
                <Field label="Shape" width="w-24">
                  <Select value={shape} onChange={(e) => setShape(e.target.value as "round" | "block")}>
                    <option value="round">Round</option>
                    <option value="block">Block</option>
                  </Select>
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
                <Select value={style} onChange={(e) => setStyle(e.target.value)}>
                  {Object.entries(styles).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                </Select>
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
                <Select value={head} onChange={(e) => setHead(e.target.value as typeof head)}>
                  {Object.entries(catalog.heads).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                </Select>
              </Field>
            ) : null}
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
          {error ? <p className="text-[13px] leading-[18px] text-fail" role="alert">{error}</p> : null}
          <div className="flex justify-end gap-2">
            <Button disabled={busy} onClick={leave}>Cancel</Button>
            <Button type="submit" variant="ink" disabled={busy}>Add</Button>
          </div>
        </form>
      ) : null}
      {error && !adding ? <p className="py-1 text-[13px] leading-[18px] text-fail" role="alert">{error}</p> : null}
      {items && <HardwareDrawer plain={onlyCuts} items={onlyCuts ? items.filter((item) => cutBy(item.kind)) : items} busy={busy} remove={(name) => void act(() => removeHardware(name))} />}
    </Group>
  );
}

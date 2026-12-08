import { useEffect, useState } from "react";
import { SegmentedControl, type HardwareItem } from "@nurb/ui";
import { fetchHardware, removeHardware, saveHardware } from "@nurb/workbench/api";

type Kind = HardwareItem["kind"];

const SIZES = ["M2", "M2.5", "M3", "M4", "M5", "M6", "M8"];
const TIE_WIDTHS = ["2.5", "3.6", "4.8", "7.6"];

// The second line of a row: the numbers a name leaves out.
function detail(item: HardwareItem): string {
  if (item.kind === "insert") return `${item.od} mm wide · ${item.hole} mm hole`;
  return "";
}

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
export default function HardwareSetting({ onCount }: { onCount?: (count: number) => void }) {
  const [items, setItems] = useState<HardwareItem[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kind, setKind] = useState<Kind>("insert");
  const [size, setSize] = useState("M3");
  const [length, setLength] = useState("");
  const [od, setOd] = useState("");
  const [hole, setHole] = useState("");
  const [head, setHead] = useState<"socket" | "flat" | "tapping">("socket");
  const [shape, setShape] = useState<"round" | "block">("round");
  const [across, setAcross] = useState("");
  const [wide, setWide] = useState("");
  const [thick, setThick] = useState("");
  const [tie, setTie] = useState("3.6");
  const [ring, setRing] = useState("");
  const [number, setNumber] = useState("");
  const [dia, setDia] = useState("");

  const take = (list: HardwareItem[]) => {
    setItems(list);
    onCount?.(list.length);
  };

  useEffect(() => {
    let live = true;
    fetchHardware()
      .then((said) => live && take(said.hardware))
      .catch((e) => live && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          size: kind === "magnet" ? magnetSize : kind === "bumper" ? bumperSize : kind === "zip_tie" ? tie : kind === "oring" ? ring : kind === "bearing" ? number.trim() : kind === "pin" ? dia.trim() : size,
          ...(kind === "screw" || kind === "insert" || kind === "pin" ? { length: Number(length) || undefined } : {}),
          ...(kind === "insert" ? { od: Number(od) || undefined, hole: Number(hole) || undefined } : {}),
          ...(kind === "screw" ? { head } : {}),
        }),
      () => {
        setAdding(false);
        setLength("");
        setOd("");
        setHole("");
        setAcross("");
        setWide("");
        setThick("");
        setRing("");
        setNumber("");
        setDia("");
      },
    );

  const odNumber = Number(od);
  const preview =
    kind === "zip_tie"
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
      ? `${dia || "?"} × ${length || "?"} mm steel pin`
      : kind === "nut"
      ? `${size} hex nut`
      : kind === "screw"
        ? `${size} × ${length || "?"} mm ${head === "flat" ? "flat-head" : head === "tapping" ? "self-tapping" : "socket-head"} screw`
        : `${size} × ${length || "?"} mm heat-set insert`;

  return (
    <>
      <div className="flex flex-col">
        {(items ?? []).map((item, index) => (
          <div
            className={`flex h-12 shrink-0 items-center gap-3 ${index === (items?.length ?? 0) - 1 ? "" : "border-b border-line-soft"}`}
            key={item.name}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-mono text-[11px] leading-4 text-ink">{item.name}</span>
              {detail(item) ? <span className="truncate font-mono text-[10px] leading-4 tracking-[0.08em] text-muted uppercase">{detail(item)}</span> : null}
            </div>
            <div className="flex w-14 shrink-0 justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => void act(() => removeHardware(item.name))}
                className="chrome font-mono text-[10px] leading-4 tracking-[0.08em] text-faint uppercase transition-colors hover:text-fail disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {items && items.length === 0 ? (
          <p className="text-[13.5px] leading-[18px] text-muted">
            Nothing saved yet. Add the inserts, magnets, bumpers, zip ties and bearings you own and parts can be designed around them.
          </p>
        ) : null}
      </div>
      {adding ? (
        <form
          className="flex flex-col gap-2.5 rounded-[4px] border border-line p-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            void add();
          }}
        >
          <SegmentedControl
            label="What it is"
            options={[
              { value: "insert", label: "Insert" },
              { value: "screw", label: "Screw" },
              { value: "nut", label: "Nut" },
              { value: "magnet", label: "Magnet" },
              { value: "bumper", label: "Bumper" },
              { value: "zip_tie", label: "Zip tie" },
              { value: "oring", label: "O-ring" },
              { value: "bearing", label: "Bearing" },
              { value: "pin", label: "Pin" },
            ]}
            value={kind}
            onValueChange={(next) => setKind(next as Kind)}
          />
          <div className="flex flex-wrap items-end gap-2">
            {kind === "zip_tie" ? (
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
              <Field label="Thread" width="w-20">
                <select className={field} value={size} onChange={(e) => setSize(e.target.value)}>
                  {SIZES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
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
                <select className={field} value={head} onChange={(e) => setHead(e.target.value as "socket" | "flat" | "tapping")}>
                  <option value="socket">Socket head</option>
                  <option value="flat">Flat head</option>
                  <option value="tapping">Self-tapping</option>
                </select>
              </Field>
            ) : null}
            <div className="flex-1" />
            <button
              type="button"
              className="chrome mono-label h-8 px-2 text-muted transition-colors hover:text-ink"
              onClick={() => setAdding(false)}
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
            Saves as {preview}.
            {kind === "insert" ? " Most bags list thread, length and width. Leave the hole empty and nurb uses 0.4 mm under the width." : ""}
            {kind === "zip_tie" ? " The bag lists width by length, like 3.6 × 150. Only the width changes a part." : ""}
            {kind === "magnet" ? " The bag lists it like 6x3 for round or 10x5x2 for a block." : ""}
            {kind === "bumper" ? " The bag lists diameter and height, like 12.7 × 3.6 mm for a 3M SJ5312." : ""}
            {kind === "oring" ? " Write an AS568 number like AS568-030, or a metric ring as inside diameter by thickness, like 20x2." : ""}
            {kind === "bearing" ? " The number on the box, like 608 or LM8UU. Shields and seals like 2RS or ZZ don't matter." : ""}
            {kind === "pin" ? " A dowel pin or a length of smooth rod." : ""}
          </p>
        </form>
      ) : (
        <button
          type="button"
          className="chrome mono-label self-start text-accent-ink transition-colors hover:text-accent"
          onClick={() => setAdding(true)}
        >
          + Add hardware
        </button>
      )}
      {error ? (
        <p className="mono-label text-fail" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}

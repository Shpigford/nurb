import clsx from "clsx"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react"
import { Button, HardwareList, Icon, StageBuilding, StageColumn, StageWaiting, type HardwareItem, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportCutList, fetchSheets, setSheetSize, type Making, type Part, type SheetPlan, type SheetSizes } from "./api"
import { useLive } from "./live"
import { MadeSections } from "./Making"
import { OrderSections, type OrderActions } from "./Order"

type Sheets = { plan: SheetPlan } | ({ refused: string[] } & SheetSizes)
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const heading = "text-label font-semibold text-ink"
const row = "text-label font-normal"
const link = "text-label shrink-0 rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
// Wood looks the same in the dark, as the model beside it does.
const WOOD = { plain: "#DDB984", picked: "#C99C5C", edge: "#8A6A3C", ink: "#2E2210" }

export const sheetRows = (making: Making | null) => making?.rows.filter((one) => one.how === "sheet") ?? []

/** A checked answer about the build, asked for again whenever the build or what the person owns changes. */
export function useChecked<T>(part: Part, values: Params, on: boolean, ask: (id: string, values: Params, signal: AbortSignal) => Promise<T>, failed: string) {
  const [found, setFound] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const [again, setAgain] = useState(0)
  const at = JSON.stringify(values)
  const refresh = () => setAgain((n) => n + 1)
  useLive((event) => {
    if (event.kind === "tools") refresh()
  })
  useEffect(() => {
    if (!on) return
    const controller = new AbortController()
    setBusy(true)
    ask(part.id, values, controller.signal)
      .then(
        (now) => {
          if (controller.signal.aborted) return
          setFound(now)
          setError(null)
        },
        (failure) => {
          if (controller.signal.aborted) return
          // Sizes from before are not sizes to cut to.
          setFound(null)
          setError(message(failure, failed))
        }
      )
      .finally(() => !controller.signal.aborted && setBusy(false))
    return () => controller.abort()
  }, [part.id, part.build?.id, part.build?.checking, at, on, again])
  return { found, error, busy, refresh }
}

/** The checked layout for the saw. */
export const useSheets = (part: Part, values: Params, on: boolean) => useChecked<Sheets>(part, values, on, fetchSheets, "The cut list did not load.")

/** Keeps a size from a box on the person's list, and puts a thickness into the design too. */
export function useSizes(part: Part, values: Params, onApply: (values: Params) => Promise<void>, refresh: () => void) {
  const [saving, setSaving] = useState(false)
  const [said, setSaid] = useState<{ text: string; ask?: string; bad?: boolean } | null>(null)
  // The box goes gray while a size is saved, which takes the focus off it, and that sends it too.
  const sending = useRef(false)
  const setSize = async (sent: Parameters<typeof setSheetSize>[2]) => {
    if (sending.current) return
    sending.current = true
    setSaving(true)
    setSaid(null)
    try {
      const now = await setSheetSize(part.id, values, sent)
      if (sent.kind === "thickness") {
        if (now.param && now.value != null) await onApply({ [now.param]: now.value })
        else if (now.value == null) {
          setSaid({ text: now.broke ? "Saved. The design doesn’t go together at that thickness, so its panels are still for the old one." : "Saved. The design doesn’t have one size for this, so its panels are still for the old thickness.", ask: `My ${sent.material} measures ${sent.size}. Change the design to that thickness, with every joint.` })
        }
      }
      refresh()
    } catch (failure) {
      setSaid({ text: message(failure, "The size did not save."), bad: true })
    } finally {
      sending.current = false
      setSaving(false)
    }
  }
  return { saving, said, setSize }
}

/** One sheet, drawn to scale in the room there is. */
function Layout({ plan, at, picked, onPick }: { plan: SheetPlan; at: number; picked: string | null; onPick: (letter: string | null) => void }) {
  const sheet = plan.sheets[at]
  const names = new Map(plan.panels.map((p) => [p.letter, p.name]))
  const room = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [length, across] = sheet.size
  useLayoutEffect(() => {
    const el = room.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      setWidth(Math.max(0, Math.floor(Math.min(box.width - 2, (box.height - (words.current?.offsetHeight ?? 0) - 84) * (length / across)))))
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [length, across, sheet.notes.length])
  const scale = width / length
  return (
    <div ref={room} className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-7 pt-7">
      <div className="shrink-0">
        {width ? (
          <div role="img" aria-label={`Sheet ${sheet.number}: ${sheet.pieces.map((p) => `${p.letter}, ${names.get(p.letter)}, ${p.size}`).join("; ")}`}
            className="relative box-content bg-ground" style={{ width, height: across * scale, border: `1px solid ${WOOD.edge}` }} onPointerLeave={() => onPick(null)}>
            {sheet.pieces.map((p, i) => {
              const w = p.along * scale
              const h = p.across * scale
              const on = picked === p.letter
              const name = names.get(p.letter) ?? ""
              const whole = h > 40 && w > Math.max((name.length + 4) * 7.4, p.size.length * 7) + 8
              const line = !whole && h > 10 && w > (p.size.length + 4) * 6.6
              const [first] = p.size.split(" × ")
              return (
                <div key={i} title={`${p.letter} · ${name}, ${p.size}`} onPointerEnter={() => onPick(p.letter)}
                  className="absolute flex flex-col items-center justify-center overflow-hidden whitespace-nowrap"
                  style={{ left: p.u * scale, top: p.v * scale, width: w, height: h, color: WOOD.ink, backgroundColor: on ? WOOD.picked : WOOD.plain, border: `${on ? 2 : 1}px solid ${on ? WOOD.ink : WOOD.edge}` }}>
                  {whole ? (
                    <>
                      <span className="text-[13px] leading-[18px] font-bold">{p.letter} · {name}</span>
                      <span className="text-[12px] leading-[17px]">{p.size}</span>
                    </>
                  ) : line ? (
                    <span style={{ fontSize: h > 15 ? 11 : 9, lineHeight: 1.1 }}><b>{p.letter}</b>&ensp;{p.size}</span>
                  ) : (
                    <>
                      <span className="font-bold" style={{ fontSize: Math.max(8, Math.min(13, h - 3, w - 2)), lineHeight: 1.2 }}>{p.letter}</span>
                      {h > 34 && w > first.length * 6.2 + 4 ? <span className="text-[11px] leading-[14px]">{first}</span> : null}
                    </>
                  )}
                </div>
              )
            })}
            {sheet.cuts.map((x, i) => (
              <div key={x} aria-hidden className="pointer-events-none absolute" style={{ left: x * scale, top: -14, bottom: -14 }}>
                <div className="absolute inset-y-0 border-l-2 border-dashed border-accent" style={{ left: -1 }} />
                <span className="absolute -top-[19px] -translate-x-1/2 text-[12px] leading-[17px] font-semibold whitespace-nowrap text-accent-ink">Cut {i + 1}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div ref={words} className="flex max-w-[620px] shrink-0 flex-col gap-1.5 pb-1 text-center">
        <p className="text-[13px] leading-[18px] text-on-stage-muted">{sheet.caption}</p>
        {sheet.notes.map((note) => (
          <p key={note} className="flex items-start justify-center gap-2 text-left text-[13px] leading-[18px] text-ink">
            <Icon name="warning" className="mt-[3px] shrink-0 text-warn" />
            {note}
          </p>
        ))}
      </div>
    </div>
  )
}

/** A size with its unit, sent when the person is done with it. */
export function SizeBox({ label, value, unit, wide, disabled, onSize }: { label: string; value: string; unit?: string; wide?: boolean; disabled: boolean; onSize: (size: string) => Promise<void> }) {
  const [typed, setTyped] = useState(value)
  const latest = useRef(value)
  latest.current = value
  useEffect(() => setTyped(value), [value])
  const done = () => {
    const now = typed.trim()
    // A size the design did not take goes back to the one it has, or leaving the box would send it again.
    if (now && now !== value) void onSize(unit && !/[a-z"″]\s*$/i.test(now) ? `${now} ${unit}` : now).then(() => setTyped(latest.current))
    else setTyped(value)
  }
  return (
    <label className="flex h-[34px] items-center gap-3">
      <span className={clsx(row, "min-w-0 flex-1 truncate text-ink-soft")} title={label}>{label}</span>
      <span className={clsx("flex h-7 shrink-0 items-center gap-[5px] rounded-[4px] border border-line bg-ground pr-2 pl-2.5 focus-within:border-accent", wide ? "w-[136px]" : "w-24")}>
        <input
          aria-label={label}
          value={typed}
          disabled={disabled}
          inputMode={unit ? "decimal" : "text"}
          onChange={(e) => setTyped(e.target.value)}
          onBlur={done}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
            if (e.key === "Escape") setTyped(value)
          }}
          className="text-label min-w-0 flex-1 border-0 bg-transparent p-0 text-right font-medium text-ink tabular-nums outline-none"
        />
        {unit ? <span aria-hidden className={clsx(row, "text-faint")}>{unit}</span> : null}
      </span>
    </label>
  )
}

/** What came of a size that was typed, when there is something to say. */
export function SizeSaid({ said, onAsk }: { said: ReturnType<typeof useSizes>["said"]; onAsk?: (text: string) => void }) {
  if (!said) return null
  return (
    <p role={said.bad ? "alert" : "status"} className={clsx("pt-1 text-xs leading-4", said.bad ? "text-fail" : "text-ink")}>
      {said.text}{" "}
      {said.ask && onAsk ? <button type="button" className={clsx(link, "text-xs!")} onClick={() => onAsk(said.ask!)}>Change it in the chat</button> : null}
    </p>
  )
}

/** Everything the job takes besides what is on the stage: to order, to buy, and hardware. */
export function AlsoNeeded({ part, making, values, building, save, onAsk, onOpenLink, onCopy, hardware, savedHardware, onManageHardware }: OrderActions & {
  part: Part
  making: Making
  values: Params
  building: boolean
  onCopy?: (text: string) => Promise<unknown> | void
  hardware: HardwareItem[]
  savedHardware: HardwareItem[] | null
  onManageHardware?: () => void
}) {
  const [copied, setCopied] = useState<"yes" | "no" | null>(null)
  const buy = making.rows.filter((one) => one.how === "bought")
  const copy = async () => {
    const text = buy.map((one) => (one.count ? `${one.count} × ${one.name}` : one.name)).join("\n")
    try {
      await (onCopy ? onCopy(text) : navigator.clipboard.writeText(text))
      setCopied("yes")
    } catch {
      setCopied("no")
    }
    setTimeout(() => setCopied(null), 2000)
  }
  return (
    <>
      <OrderSections part={part} making={making} values={values} building={building} save={save} onAsk={onAsk} onOpenLink={onOpenLink} />
      <MadeSections making={making} ways={["loose"]} />
      {buy.length ? (
        <section className="border-b border-line-soft px-4 py-3 last:border-b-0">
          <div className="flex items-baseline justify-between pb-1">
            <h2 className={heading}>Buy</h2>
            <button type="button" className={link} onClick={() => void copy()}>{copied === "yes" ? "Copied" : copied === "no" ? "Could not copy" : "Copy list"}</button>
          </div>
          <ul>
            {buy.map((one) => (
              <li key={one.name} className="flex min-h-6 items-center gap-3">
                <span className={clsx(row, "min-w-0 flex-1 text-ink-soft")}>{one.name}</span>
                {one.count ? <span className="text-label shrink-0 font-medium text-ink">×{one.count}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {hardware.length ? (
        <div className="pt-3 pb-2.5">
          <h2 className={`${heading} px-4 pb-1.5`}>Hardware</h2>
          <HardwareList plain items={hardware} saved={savedHardware} onManage={onManageHardware} />
        </div>
      ) : null}
    </>
  )
}

/** Make, on the sheet: the panels where they are cut from, beside the list, the plywood and the page to print. */
export default function SheetView({ ref, part, making, values, building, sheets, shown, tabs, hardware, savedHardware, onManageHardware, notices, save, onApply, onAsk, onOpenLink, onCopy, onStep, onDesign }: OrderActions & {
  ref?: Ref<HTMLDivElement>
  part: Part
  making: Making
  values: Params
  building: boolean
  sheets: ReturnType<typeof useSheets>
  /** Which sheet, from 0. */
  shown: number
  tabs: ReactNode
  hardware: HardwareItem[]
  savedHardware: HardwareItem[] | null
  onManageHardware?: () => void
  notices?: ReactNode
  /** Saves a size into the design. */
  onApply: (values: Params) => Promise<void>
  onCopy?: (text: string) => Promise<unknown> | void
  /** Saves the design as a STEP file, when nothing in it is printed and Print has no menu for that. */
  onStep?: () => Promise<void>
  onDesign: () => void
}) {
  const { found, error, busy, refresh } = sheets
  const [picked, pick] = useState<string | null>(null)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const [paper, setPaper] = useState<"letter" | "a4" | null>(null)
  const [drawing, setDrawing] = useState(false)
  const failed = part.build?.status === "error"
  const plan = found && "plan" in found ? found.plan : null
  const refused = found && "refused" in found ? found.refused : null
  const sizes: SheetSizes | null = plan ?? (found && "refused" in found ? found : null)
  // Sizes for the shape before this one are not sizes to cut to.
  const waiting = busy || building || !!part.build?.checking
  const page = paper ?? (sizes?.unit === "mm" ? "a4" : "letter")
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const panels = plan
    ? plan.panels
    : sheetRows(making).map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", material: one.material ?? "", drawing: false }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  const several = new Set(panels.map((p) => p.material)).size > 1

  const download = async () => {
    const id = `cut-list-${part.id}-${Date.now()}`
    const title = "Drawing the cut list"
    setDrawing(true)
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await exportCutList(part.id, values, page)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The cut list did not finish."), tone: "fail" })
      refresh()
    } finally {
      setDrawing(false)
    }
  }
  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="sheet-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!found && waiting} label={building ? undefined : "Laying the panels out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!found && waiting && "opacity-45")}>
            {plan ? (
              <Layout plan={plan} at={at} picked={picked} onPick={pick} />
            ) : refused ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 px-4 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">No cut list yet</h2>
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{why}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`Fix this so I can cut it: ${refused.join(" ")}`)}>Fix this in the chat</Button> : null}
              </div>
            ) : error ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">The cut list did not load</h2>
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </div>
            ) : (
              <StageWaiting title="Getting the sheet ready" doing="Laying the panels out" />
            )}
          </div>
        </div>
      </StageColumn>

      <aside aria-label="Make" className="panel z-10 flex max-h-full w-[288px] shrink-0 flex-col self-start overflow-hidden">
        <div className="min-h-0 overflow-y-auto">
          {failed ? (
            <p role="alert" className="flex items-start gap-2 border-b border-line-soft bg-fail-wash px-4 py-3 text-[13px] leading-[18px] text-ink">
              <Icon name="warning" className="mt-[3px] shrink-0 text-fail" />
              The last change did not build. This list is for the design before it.
            </p>
          ) : null}
          <section className="border-b border-line-soft px-2.5 py-3">
            <h2 className={`${heading} px-1.5 pb-1`}>{panels.length === 1 && panels[0].count === 1 ? "Cut this" : "Cut these"}</h2>
            <ul onPointerLeave={() => pick(null)}>
              {panels.map((p, i) => (
                <li key={p.letter} onPointerEnter={() => pick(p.letter)}>
                  {several && p.material !== panels[i - 1]?.material ? <p className="px-1.5 pt-1 text-xs leading-5 text-muted first-letter:uppercase">{p.material}</p> : null}
                  <div className={clsx("flex min-h-6 items-center gap-2 rounded-[3px] px-1.5", picked === p.letter && "bg-raised")}>
                    <span className="text-label w-4 shrink-0 font-bold text-ink">{p.letter}</span>
                    <span className={clsx("text-label min-w-0 flex-1 truncate", picked === p.letter ? "font-semibold text-ink" : "font-normal text-ink-soft")} title={p.name}>
                      {p.name}{p.count > 1 ? ` ×${p.count}` : ""}
                    </span>
                    <span className="text-label shrink-0 font-medium whitespace-nowrap text-ink">{waiting ? "" : p.size}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          {sizes ? (
            <section aria-label="Your sheet and blade" className="border-b border-line-soft px-4 py-3">
              {sizes.stocks.map((stock) => {
                const of = sizes.stocks.length > 1 ? stock.material : /ply/i.test(stock.material) ? "Plywood" : "Sheet"
                return (
                  <div key={stock.material + stock.thick}>
                    <SizeBox label={`${of} thickness`} value={stock.said} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "thickness", size, material: stock.material })} />
                    {stock.differs && !waiting ? (
                      <p role="alert" className="flex items-start gap-2 pb-1.5 text-xs leading-4 text-ink">
                        <Icon name="warning" className="mt-px shrink-0 text-warn" />
                        <span className="flex-1">Yours measures {stock.measured}. The design is for {stock.said} {sizes.unit}.</span>
                        <button type="button" className={link} disabled={saving} onClick={() => void setSize({ kind: "thickness", size: stock.measured!, material: stock.material })}>Use yours</button>
                      </p>
                    ) : stock.measured === null ? (
                      <p className="flex items-start gap-2 pb-1.5 text-xs leading-4 text-ink">
                        <Icon name="warning" className="mt-px shrink-0 text-warn" />
                        Nobody has measured it. Measure yours and type it here before you cut.
                      </p>
                    ) : null}
                    <SizeBox wide label={sizes.stocks.length > 1 ? "Sheet size" : `${of === "Sheet" ? "Whole sheet" : "Sheet size"}`} value={stock.sheet} disabled={saving || waiting} onSize={(size) => setSize({ kind: "sheet", size, material: stock.material })} />
                    {stock.sheet_guess ? <p className="pb-1.5 text-xs leading-4 text-muted">A guess. Change it if yours is another size.</p> : null}
                  </div>
                )
              })}
              <SizeBox label="Blade width" value={sizes.blade.said} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "blade", size, saw: sizes.blade.saw })} />
              {sizes.blade.guess ? <p className="pb-1 text-xs leading-4 text-muted">A guess. Cut into a scrap and measure the slot.</p> : null}
              <SizeSaid said={said} onAsk={onAsk} />
            </section>
          ) : null}
          <AlsoNeeded part={part} making={making} values={values} building={building} save={save} onAsk={onAsk} onOpenLink={onOpenLink} onCopy={onCopy} hardware={hardware} savedHardware={savedHardware} onManageHardware={onManageHardware} />
        </div>
        {failed ? (
          <div className="flex shrink-0 flex-col border-t border-line-soft p-3">
            <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
          </div>
        ) : plan ? (
          <div className="flex shrink-0 flex-col gap-2 border-t border-line-soft p-3">
            <Button variant="accent" size="md" disabled={waiting || drawing || saving} onClick={() => void download()}>{drawing ? "Drawing pages…" : "Download cut list"}</Button>
            <div className="flex items-center gap-1 px-1 text-xs leading-4">
              <span className="text-muted">Paper</span>
              {(["letter", "a4"] as const).map((one) => (
                <button key={one} type="button" aria-pressed={page === one} onClick={() => setPaper(one)}
                  className={clsx("rounded-[3px] px-1.5 py-0.5 focus-visible:outline-2 focus-visible:outline-accent", page === one ? "font-semibold text-ink" : "text-muted hover:text-ink")}>
                  {one === "letter" ? "US Letter" : "A4"}
                </button>
              ))}
              {onStep ? <button type="button" title="The design as a 3D model, for a cutting service or another CAD program" className="ml-auto rounded-[3px] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" onClick={() => void onStep().catch(() => {})}>Download STEP</button> : null}
            </div>
          </div>
        ) : null}
      </aside>
    </>
  )
}

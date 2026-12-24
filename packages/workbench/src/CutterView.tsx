import clsx from "clsx"
import { useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { Button, Icon, StageBuilding, StageColumn, StageWaiting, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportCutter, fetchCutter, type CutterPlan, type CutterSizes, type Making, type Part } from "./api"
import SheetView, { AlsoNeeded, SizeBox, SizeSaid, useChecked, useSizes } from "./SheetView"

type Cutter = { plan: CutterPlan } | ({ refused: string[] } & CutterSizes)
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const heading = "text-label font-semibold text-ink"
const INCH = 25.4
// The same in the dark, so black vinyl and white vinyl both show on it.
const MAT = { ground: "#D5E0E8", sheet: "#E6EDF2", line: "#CCD8E1", edge: "#9FB1C0" }

export const cutterRows = (making: Making | null) => making?.rows.filter((one) => one.how === "cutter") ?? []

/** The checked files for the cutting machine. */
export const useCutter = (part: Part, values: Params, on: boolean) => useChecked<Cutter>(part, values, on, fetchCutter, "The cutting file did not load.")

/** One mat with its grid, the material in its corner and the pieces where the file has them. */
function Mat({ plan, at, picked, onPick }: { plan: CutterPlan; at: number; picked: string | null; onPick: (letter: string | null) => void }) {
  const sheet = plan.sheets[at]
  const names = new Map(plan.pieces.map((p) => [p.letter, p]))
  const room = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [across, tall] = sheet.mat
  useLayoutEffect(() => {
    const el = room.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      setWidth(Math.max(0, Math.floor(Math.min(box.width - 2, (box.height - (words.current?.offsetHeight ?? 0) - 44) * (across / tall)))))
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [across, tall, sheet.mirrored, sheet.places.length])
  const scale = width / across
  const lines = (long: number) => Array.from({ length: Math.ceil(long / INCH - 0.01) - 1 }, (_, i) => (i + 1) * INCH)
  return (
    <div ref={room} className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-4 pt-3">
      {width ? (
        <div role="img" aria-label={`Mat ${sheet.number}: ${sheet.pieces.map((p) => `${p.letter}, ${names.get(p.letter)?.name}, ${names.get(p.letter)?.size}`).join("; ")}${sheet.mirrored ? ". Mirrored" : ""}`}
          className="shrink-0" onPointerLeave={() => onPick(null)}>
          <svg aria-hidden width={width} height={tall * scale} viewBox={`0 0 ${across} ${tall}`} className="block overflow-visible">
            <rect width={across} height={tall} rx={4} fill={MAT.ground} stroke={MAT.edge} strokeWidth={1 / scale} />
            <rect width={sheet.lies[0]} height={sheet.lies[1]} rx={sheet.lies[0] < across ? 0 : 4} fill={MAT.sheet} stroke={MAT.edge} strokeWidth={1 / scale} />
            <path d={[...lines(across).map((x) => `M${x} 0V${tall}`), ...lines(tall).map((y) => `M0 ${y}H${across}`)].join("")} stroke={MAT.line} strokeWidth={1 / scale} />
            <g transform={`translate(${sheet.at} ${sheet.at})`}>
              {sheet.pieces.map((p, i) => {
                const on = picked === p.letter
                return (
                  <g key={i} onPointerEnter={() => onPick(p.letter)}>
                    {/* Letters are thin: the whole piece answers the pointer, not only its strokes. */}
                    <rect x={p.box[0] - 1.5} y={p.box[1] - 1.5} width={p.box[2] + 3} height={p.box[3] + 3} fill="transparent" className={on ? "stroke-accent" : undefined} strokeWidth={1.5 / scale} />
                    <path d={p.path} fillRule="evenodd" fill={sheet.color} stroke="#141A22" strokeOpacity={0.5} strokeWidth={0.75 / scale} />
                    {p.folds ? <path d={p.folds} fill="none" stroke="#1F5FFF" strokeWidth={1.5 / scale} strokeDasharray={`${5 / scale} ${3 / scale}`} /> : null}
                  </g>
                )
              })}
            </g>
          </svg>
        </div>
      ) : null}
      <div ref={words} className="flex max-w-[560px] shrink-0 flex-col items-center gap-1.5 pb-1 text-center">
        {sheet.mirrored ? <p className="text-[13px] leading-[18px] font-medium text-ink">Your machine cuts this mirrored, so it reads the right way once it’s pressed on.</p> : null}
        {sheet.places.map((where) => <p key={where} className="text-[13px] leading-[18px] text-ink">{where}</p>)}
      </div>
    </div>
  )
}

/** What to do once the file is open in the machine's own program, in the order it runs, and the size to check. */
function Program({ sheet }: { sheet: CutterPlan["sheets"][number] }) {
  const rows: [string, string][] = [
    ...(sheet.folds ? [["Blue lines", "Score"], ["The rest", "Cut"], ["Everything", "Attach"]] as [string, string][] : []),
    ["Mirror", sheet.mirrored ? "On" : "Off"],
    ["Size, all selected", sheet.selected],
  ]
  return (
    <section aria-label="In your machine’s program" className="px-1">
      <h2 className={`${heading} pb-1`}>In your machine’s program</h2>
      <dl>
        {rows.map(([what, set]) => (
          <div key={what} className="flex min-h-[22px] items-center gap-2">
            <dt className="text-label flex-1 font-normal text-ink-soft">{what}</dt>
            <dd className="text-label font-medium whitespace-nowrap text-ink">{set}</dd>
          </div>
        ))}
      </dl>
      {/* Cricut doesn't say how it works out a file's size, so the person checks it once. */}
      <p className="pt-1 text-xs leading-4 text-muted">If the size there is different, type this one in.</p>
    </section>
  )
}

/** Make, at the cutting machine: the mat beside the list, the sheet and mat they have, and the file. */
export default function CutterView({ ref, part, making, values, building, cutter, shown, tabs, hardware, savedHardware, onManageHardware, notices, save, onApply, onAsk, onOpenLink, onCopy, onStep, onDesign }: Omit<ComponentProps<typeof SheetView>, "sheets"> & { cutter: ReturnType<typeof useCutter> }) {
  const { found, error, busy, refresh } = cutter
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState(false)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const failed = part.build?.status === "error"
  const plan = found && "plan" in found ? found.plan : null
  const refused = found && "refused" in found ? found.refused : null
  const sizes: CutterSizes | null = plan ?? (found && "refused" in found ? found : null)
  // A file for the shape before this one is not a file to cut.
  const waiting = busy || building || !!part.build?.checking
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const pieces = plan
    ? plan.pieces
    : cutterRows(making).map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", material: one.material ?? "" }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  const colors = new Map(sizes?.stocks.map((stock) => [stock.material, stock.color]))

  const download = async (sheet: number) => {
    const id = `cutter-${part.id}-${Date.now()}`
    const title = "Writing the cutting file"
    setWriting(true)
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await exportCutter(part.id, values, sheet)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The cutting file did not finish."), tone: "fail" })
      refresh()
    } finally {
      setWriting(false)
    }
  }

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="cutter-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!found && waiting} label={building ? undefined : "Laying the pieces out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!found && waiting && "opacity-45")}>
            {plan ? (
              <Mat plan={plan} at={at} picked={picked} onPick={pick} />
            ) : refused ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 px-4 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">No cutting file</h2>
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{why}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`There is no cutting file for this: ${refused.join(" ")} What can I do instead?`)}>Sort it out in the chat</Button> : null}
              </div>
            ) : error ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">The cutting file did not load</h2>
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </div>
            ) : (
              <StageWaiting title="Getting the cutting file ready" doing="Laying the pieces out" />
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
            <h2 className={`${heading} px-1.5 pb-1`}>{refused ? "Pieces" : pieces.length === 1 && pieces[0].count === 1 ? "Cut this" : "Cut these"}</h2>
            <ul onPointerLeave={() => pick(null)}>
              {pieces.map((p, i) => (
                <li key={p.letter} onPointerEnter={() => pick(p.letter)}>
                  {p.material !== pieces[i - 1]?.material ? (
                    <p className={clsx("flex items-center gap-2 px-1.5 text-xs leading-5 text-muted", i > 0 && "pt-1.5")}>
                      {colors.has(p.material) ? <span aria-hidden className="size-2.5 shrink-0 rounded-[2px] border border-line" style={{ background: colors.get(p.material) }} /> : null}
                      <span className="truncate first-letter:uppercase" title={p.material}>{p.material}</span>
                    </p>
                  ) : null}
                  <div className={clsx("flex min-h-6 items-center gap-2 rounded-[3px] px-1.5", picked === p.letter && "bg-raised")}>
                    <span className={clsx("text-label min-w-0 flex-1 truncate", picked === p.letter ? "font-semibold text-ink" : "font-normal text-ink-soft")} title={p.name}>
                      {p.name}{p.count > 1 ? ` ×${p.count}` : ""}
                    </span>
                    <span className="text-label shrink-0 font-medium whitespace-nowrap text-ink">{waiting ? "" : p.size}</span>
                  </div>
                </li>
              ))}
            </ul>
            {plan?.sheets[at].notes.map((why) => (
              <p key={why} className="flex items-start gap-2 px-1.5 pt-1.5 text-xs leading-4 text-ink">
                <Icon name="warning" className="mt-px shrink-0 text-warn" />
                {why}
              </p>
            ))}
          </section>
          {sizes ? (
            <section aria-label="Your mat and material" className="border-b border-line-soft px-4 py-3">
              <SizeBox wide label="Mat" value={sizes.machine.mat} disabled={saving || waiting} onSize={(size) => setSize({ kind: "mat", size })} />
              {sizes.machine.guess ? <p className="pb-1 text-xs leading-4 text-muted">A guess. Type the size of yours.</p> : null}
              {/* The one on the mat that is showing. The other mats have theirs. */}
              {sizes.stocks.filter((stock) => !plan || stock.material === plan.sheets[at].material).map((stock) => (
                <SizeBox key={stock.material} wide label={plan || sizes.stocks.length === 1 ? "Sheet size" : stock.material.replace(/^./, (c) => c.toUpperCase())} value={stock.sheet} disabled={saving || waiting} onSize={(size) => setSize({ kind: "sheet", size, material: stock.material })} />
              ))}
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
          <div className="flex shrink-0 flex-col gap-2.5 border-t border-line-soft p-3">
            <Program sheet={plan.sheets[at]} />
            <Button variant="accent" size="md" disabled={waiting || writing || saving} onClick={() => void download(plan.sheets[at].number)}>
              {plan.sheets.length > 1 ? `Download cutting file ${at + 1}` : "Download cutting file"}
            </Button>
            {onStep ? <button type="button" title="The design as a 3D model, for another CAD program" className="mr-1 self-end rounded-[3px] text-xs leading-4 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" onClick={() => void onStep().catch(() => {})}>Download STEP</button> : null}
          </div>
        ) : null}
      </aside>
    </>
  )
}

import clsx from "clsx"
import { useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { Button, Icon, StageBuilding, StageColumn, StageWaiting, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportLaser, fetchLaser, type LaserPlan, type LaserSizes, type Making, type Part } from "./api"
import SheetView, { AlsoNeeded, SizeBox, SizeSaid, useChecked, useSizes } from "./SheetView"

type Laser = { plan: LaserPlan } | ({ refused: string[] } & LaserSizes)
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const heading = "text-label font-semibold text-ink"
const link = "text-label shrink-0 rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const note = "text-xs leading-4 text-ink"
// Wood and card keep their color in the dark, as the model beside them does. Acrylic and the rest are gray.
const LOOKS = {
  wood: { plain: "#DDB984", picked: "#C99C5C", edge: "#8A6A3C", ink: "#2E2210" },
  other: { plain: "#C3CAD4", picked: "#A3ADBA", edge: "#5F6B7A", ink: "#141A22" },
}
const look = (material: string) => (/ply|wood|mdf|birch|oak|maple|walnut|cherry|bamboo|balsa|cork|card|kraft|leather/i.test(material) ? LOOKS.wood : LOOKS.other)
// Each kind of line by the color it has in the file, which is what the laser's program lists it as.
const LINES = { engrave: ["Black", "Engrave"], score: ["Blue", "Score"], inside: ["Red", "Cut first"], outside: ["Magenta", "Cut last"] }

export const laserRows = (making: Making | null) => making?.rows.filter((one) => one.how === "laser") ?? []

/** The checked files for the laser. */
export const useLaser = (part: Part, values: Params, on: boolean) => useChecked<Laser>(part, values, on, fetchLaser, "The laser file did not load.")

/** What a sheet needs to be drawn: a laser's, or a CNC router's, whose pockets are only a shade darker than burned wood. */
interface Laid {
  pieces: { letter: string; name: string; size: string }[]
  sheets: { number: number; material: string; size: [number, number]; pieces: { letter: string; path: string; engraved: string; box: [number, number, number, number]; label: [number, number, number] }[] }[]
}

/** One sheet as it lies in the machine, drawn to scale in the room there is. */
export function Layout({ plan, at, picked, onPick, called = "Laser", shade = 0.8 }: { plan: Laid; at: number; picked: string | null; onPick: (letter: string | null) => void; called?: string; shade?: number }) {
  const sheet = plan.sheets[at]
  const names = new Map(plan.pieces.map((p) => [p.letter, p]))
  const room = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [across, tall] = sheet.size
  const color = look(sheet.material)
  useLayoutEffect(() => {
    const el = room.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      setWidth(Math.max(0, Math.floor(Math.min(box.width - 2, (box.height - 32) * (across / tall)))))
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [across, tall])
  const scale = width / across
  return (
    <div ref={room} className="flex min-h-0 w-full flex-1 flex-col items-center justify-center pt-3">
      <div className="shrink-0">
        {width ? (
          <div role="img" aria-label={`${called} sheet ${sheet.number}: ${sheet.pieces.map((p) => `${p.letter}, ${names.get(p.letter)?.name}, ${names.get(p.letter)?.size}`).join("; ")}`}
            className="relative box-content bg-ground" style={{ width, height: tall * scale, border: `1px solid ${color.edge}` }} onPointerLeave={() => onPick(null)}>
            <svg aria-hidden width={width} height={tall * scale} viewBox={`0 0 ${across} ${tall}`} className="absolute inset-0">
              {sheet.pieces.map((p, i) => {
                const on = picked === p.letter
                return (
                  <g key={i} onPointerEnter={() => onPick(p.letter)}>
                    <path d={p.path} fillRule="evenodd" fill={on ? color.picked : color.plain} stroke={on ? color.ink : color.edge} strokeWidth={(on ? 2 : 1) / scale} />
                    {p.engraved ? <path d={p.engraved} fillRule="evenodd" fill={color.ink} fillOpacity={shade} /> : null}
                  </g>
                )
              })}
            </svg>
            {sheet.pieces.map((p, i) => {
              const [x, y, clear] = p.label.map((v) => v * scale)
              const piece = names.get(p.letter)
              const said = `${p.letter} · ${piece?.name ?? ""}`
              const whole = clear > 20 && 2 * Math.min(x - p.box[0] * scale, (p.box[0] + p.box[2]) * scale - x) > Math.max(said.length * 7.4, (piece?.size.length ?? 0) * 7) + 16 && clear * 2.2 > said.length * 7.4
              return (
                <div key={i} className="pointer-events-none absolute flex -translate-1/2 flex-col items-center whitespace-nowrap" style={{ left: x, top: y, color: color.ink }}>
                  <span className="font-bold" style={{ fontSize: Math.max(8, Math.min(13, clear * 1.6)), lineHeight: 1.4 }}>{whole ? said : p.letter}</span>
                  {whole ? <span className="text-[12px] leading-[17px]">{piece?.size}</span> : null}
                </div>
              )
            })}
          </div>
        ) : null}
      </div>
    </div>
  )
}

/** What to set once the file is open in the laser's own program, in the order it should run. The colors go by
    name: a black swatch on the dark panel looks like an empty checkbox. */
function Program({ sheet }: { sheet: LaserPlan["sheets"][number] }) {
  const holes = sheet.colors.some(({ kind }) => kind === "inside")
  const rows = [
    ...sheet.colors.map(({ kind }) => (kind === "outside" && !holes ? ["Magenta", "Cut"] : LINES[kind])),
    ["Size, all selected", sheet.selected],
    ["Kerf", "Leave at 0"],
  ]
  return (
    <section aria-label="In your laser’s program" className="px-1">
      <h2 className={`${heading} pb-1`}>In your laser’s program</h2>
      <dl>
        {rows.map(([what, set]) => (
          <div key={what} className="flex min-h-[22px] items-center gap-2">
            <dt className="text-label flex-1 font-normal text-ink-soft">{what}</dt>
            <dd className="text-label font-medium whitespace-nowrap text-ink">{set}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Make, at the laser: the pieces where they are cut, beside the list, what nurb knows about the sheet and the file. */
export default function LaserView({ ref, part, making, values, building, laser, shown, tabs, hardware, savedHardware, onManageHardware, notices, save, onApply, onAsk, onOpenLink, onCopy, onStep, onDesign }: Omit<ComponentProps<typeof SheetView>, "sheets"> & { laser: ReturnType<typeof useLaser> }) {
  const { found, error, busy, refresh } = laser
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState(false)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const failed = part.build?.status === "error"
  const plan = found && "plan" in found ? found.plan : null
  const refused = found && "refused" in found ? found.refused : null
  const sizes: LaserSizes | null = plan ?? (found && "refused" in found ? found : null)
  // A file for the shape before this one is not a file to cut.
  const waiting = busy || building || !!part.build?.checking
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const pieces = plan
    ? plan.pieces
    : laserRows(making).map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", material: one.material ?? "" }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  const several = new Set(pieces.map((p) => p.material)).size > 1

  const download = async (what: { sheet: number } | { test: string }) => {
    const id = `laser-${part.id}-${Date.now()}`
    const title = "test" in what ? "Writing the fit test" : "Writing the laser file"
    setWriting(true)
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await exportLaser(part.id, values, what)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The laser file did not finish."), tone: "fail" })
      refresh()
    } finally {
      setWriting(false)
    }
  }

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="laser-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!found && waiting} label={building ? undefined : "Laying the pieces out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!found && waiting && "opacity-45")}>
            {plan ? (
              <Layout plan={plan} at={at} picked={picked} onPick={pick} />
            ) : refused ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 px-4 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">No laser file</h2>
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{why}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`There is no laser file for this: ${refused.join(" ")} What can I do instead?`)}>Sort it out in the chat</Button> : null}
              </div>
            ) : error ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">The laser file did not load</h2>
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </div>
            ) : (
              <StageWaiting title="Getting the laser file ready" doing="Laying the pieces out" />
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
                  {several && p.material !== pieces[i - 1]?.material ? <p className="px-1.5 pt-1 text-xs leading-5 text-muted first-letter:uppercase">{p.material}</p> : null}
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
            {plan?.sheets[at].notes.map((why) => (
              <p key={why} className={clsx(note, "flex items-start gap-2 px-1.5 pt-2")}>
                <Icon name="warning" className="mt-px shrink-0 text-warn" />
                {why}
              </p>
            ))}
          </section>
          {sizes?.stocks.length ? (
            <section aria-label="Your sheet and laser" className="border-b border-line-soft px-4 py-3">
              {sizes.stocks.map((stock) => {
                const one = sizes.stocks.length === 1
                return (
                  <div key={stock.material + stock.thick} className={one ? undefined : "pb-2"}>
                    <p className="text-label truncate pb-0.5 font-normal text-muted first-letter:uppercase" title={stock.material}>{stock.material}</p>
                    <SizeBox label="Thickness" value={stock.said} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "thickness", size, material: stock.material })} />
                    {stock.differs && !waiting ? (
                      <p role="alert" className={clsx(note, "flex items-start gap-2 pb-1.5")}>
                        <Icon name="warning" className="mt-px shrink-0 text-warn" />
                        <span className="flex-1">Yours measures {stock.measured} {sizes.unit}. The design is for {stock.said} {sizes.unit}.</span>
                        <button type="button" className={link} disabled={saving} onClick={() => void setSize({ kind: "thickness", size: `${stock.measured} ${sizes.unit}`, material: stock.material })}>Use yours</button>
                      </p>
                    ) : stock.measured === null ? (
                      <p className={clsx(note, "flex items-start gap-2 pb-1.5")}>
                        <Icon name="warning" className="mt-px shrink-0 text-warn" />
                        Nobody has measured it. Joints only fit at the real thickness, so measure yours and type it here.
                      </p>
                    ) : null}
                    <SizeBox label="Width of the cut" value={stock.kerf} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "kerf", size, material: stock.material })} />
                    {stock.kerf_guess ? (
                      <p className={clsx(note, "flex items-start gap-2 pb-1.5")}>
                        <Icon name="warning" className="mt-px shrink-0 text-warn" />
                        <span>A guess. Cut the fit test with its blue numbers scored, push the tab into the slots, and type the number under the tightest one it goes into.</span>
                      </p>
                    ) : null}
                    <button type="button" className={clsx(link, "pb-1.5")} disabled={writing} onClick={() => void download({ test: stock.material })}>Download fit test</button>
                    <SizeBox wide label="Sheet size" value={stock.sheet} disabled={saving || waiting} onSize={(size) => setSize({ kind: "sheet", size, material: stock.material })} />
                    {stock.sheet_guess ? <p className="pb-1.5 text-xs leading-4 text-muted">A guess. Change it if yours is another size.</p> : null}
                  </div>
                )
              })}
              <SizeBox wide label="Cutting area" value={sizes.laser.area} disabled={saving || waiting} onSize={(size) => setSize({ kind: "area", size })} />
              {sizes.laser.guess ? <p className="pb-1 text-xs leading-4 text-muted">A guess. Type what your laser can reach.</p> : null}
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
            <p className={clsx(note, "px-1")}>Stay with the laser the whole time it runs, with its venting on.</p>
            <Button variant="accent" size="md" disabled={waiting || writing || saving} onClick={() => void download({ sheet: plan.sheets[at].number })}>
              {plan.sheets.length > 1 ? `Download laser file ${at + 1}` : "Download laser file"}
            </Button>
            {onStep ? <button type="button" title="The design as a 3D model, for another CAD program" className="mr-1 self-end rounded-[3px] text-xs leading-4 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" onClick={() => void onStep().catch(() => {})}>Download STEP</button> : null}
          </div>
        ) : null}
      </aside>
    </>
  )
}

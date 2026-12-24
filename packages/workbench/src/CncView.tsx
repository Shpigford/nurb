import clsx from "clsx"
import { useState, type ComponentProps } from "react"
import { Button, Icon, StageBuilding, StageColumn, StageWaiting, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportCnc, fetchCnc, type CncPlan, type CncSizes, type Making, type Part } from "./api"
import { Layout } from "./LaserView"
import SheetView, { AlsoNeeded, SizeBox, SizeSaid, useChecked, useSizes } from "./SheetView"

type Cnc = { plan: CncPlan } | ({ refused: string[] } & CncSizes)
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const heading = "text-label font-semibold text-ink"
const link = "text-label shrink-0 rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const note = "text-xs leading-4 text-ink"

export const cncRows = (making: Making | null) => making?.rows.filter((one) => one.how === "cnc") ?? []

/** The checked files for the CNC router. */
export const useCnc = (part: Part, values: Params, on: boolean) => useChecked<Cnc>(part, values, on, fetchCnc, "The CNC file did not load.")

/** What to set once the file is open in the person's own CAM program, in the order to cut. By what each line is and not
    by a color: no program promises to keep one. */
function Program({ sheet }: { sheet: CncPlan["sheets"][number] }) {
  const has = (kind: string) => sheet.kinds.some((one) => one === kind)
  const rows = [
    ...(has("pocket") ? [["Gray pockets", `Clear ${sheet.deep} deep`]] : []),
    ...(has("drill") ? [["Small holes", "Drill"]] : []),
    ...(has("inside") ? [["Slots and holes", "Inside the line"]] : []),
    ["Outlines", has("inside") || has("pocket") || has("drill") ? "Outside the line, last" : "Outside the line"],
    [has("inside") ? "Depth of both" : "Depth", "All the way through"],
    ["Size, all selected", sheet.selected],
  ]
  return (
    <section aria-label="In your CAM program" className="px-1">
      <h2 className={`${heading} pb-1`}>In your CAM program</h2>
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

/** Make, at the CNC router: the pieces where they are cut, beside the list, the bit and the sheet, and the file. */
export default function CncView({ ref, part, making, values, building, cnc, shown, tabs, hardware, savedHardware, onManageHardware, notices, save, onApply, onAsk, onOpenLink, onCopy, onStep, onDesign }: Omit<ComponentProps<typeof SheetView>, "sheets"> & { cnc: ReturnType<typeof useCnc> }) {
  const { found, error, busy, refresh } = cnc
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState(false)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const failed = part.build?.status === "error"
  const plan = found && "plan" in found ? found.plan : null
  const refused = found && "refused" in found ? found.refused : null
  const sizes: CncSizes | null = plan ?? (found && "refused" in found ? found : null)
  const drawn = plan && { ...plan, sheets: plan.sheets.map((sheet) => ({ ...sheet, pieces: sheet.pieces.map((p) => ({ ...p, engraved: p.pocket })) })) }
  // A file for the shape before this one is not a file to cut.
  const waiting = busy || building || !!part.build?.checking
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const pieces = plan
    ? plan.pieces
    : cncRows(making).map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", material: one.material ?? "" }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  const one = sizes?.stocks.length === 1
  const several = new Set(pieces.map((p) => p.material)).size > 1

  const download = async (sheet: number) => {
    const id = `cnc-${part.id}-${Date.now()}`
    const title = "Writing the CNC file"
    setWriting(true)
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await exportCnc(part.id, values, sheet)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The CNC file did not finish."), tone: "fail" })
      refresh()
    } finally {
      setWriting(false)
    }
  }

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="cnc-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!found && waiting} label={building ? undefined : "Laying the pieces out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!found && waiting && "opacity-45")}>
            {plan ? (
              <Layout plan={drawn!} at={at} picked={picked} onPick={pick} called="CNC" shade={0.3} />
            ) : refused ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 px-4 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">No CNC file</h2>
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{why}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`There is no CNC file for this: ${refused.join(" ")} What can I do instead?`)}>Sort it out in the chat</Button> : null}
              </div>
            ) : error ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">The CNC file did not load</h2>
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </div>
            ) : (
              <StageWaiting title="Getting the CNC file ready" doing="Laying the pieces out" />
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
            <section aria-label="Your bit and sheet" className="border-b border-line-soft px-4 py-3">
              <SizeBox label="Bit width" value={sizes.machine.bit} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "bit", size })} />
              {sizes.machine.bit_guess ? (
                <p className={clsx(note, "flex items-start gap-2 pb-1.5")}>
                  <Icon name="warning" className="mt-px shrink-0 text-warn" />
                  A guess. Type the width of the bit you’ll use, because the corners are cleared for it.
                </p>
              ) : null}
              {plan?.joined ? <SizeBox label="Room in joints" value={sizes.machine.room} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "room", size })} /> : null}
              {sizes.stocks.map((stock) => (
                <div key={stock.material + stock.thick} className={one ? undefined : "pt-1.5"}>
                  {one ? null : <p className="text-label truncate pb-0.5 font-normal text-muted first-letter:uppercase" title={stock.material}>{stock.material}</p>}
                  <SizeBox label="Thickness" value={stock.said} unit={sizes.unit} disabled={saving || waiting} onSize={(size) => setSize({ kind: "thickness", size, material: stock.material })} />
                  {stock.differs && !waiting ? (
                    <p role="alert" className={clsx(note, "flex items-start gap-2 pb-1.5")}>
                      <Icon name="warning" className="mt-px shrink-0 text-warn" />
                      <span className="flex-1">Yours measures {stock.measured} {sizes.unit}. The design is for {stock.said} {sizes.unit}.</span>
                      <button type="button" className={link} disabled={saving} onClick={() => void setSize({ kind: "thickness", size: `${stock.measured} ${sizes.unit}`, material: stock.material })}>Use yours</button>
                    </p>
                  ) : stock.measured === null && plan?.joined ? (
                    <p className={clsx(note, "flex items-start gap-2 pb-1.5")}>
                      <Icon name="warning" className="mt-px shrink-0 text-warn" />
                      Nobody has measured it. Joints only fit at the real thickness, so measure yours and type it here.
                    </p>
                  ) : null}
                  <SizeBox wide label="Sheet size" value={stock.sheet} disabled={saving || waiting} onSize={(size) => setSize({ kind: "sheet", size, material: stock.material })} />
                  {stock.sheet_guess ? <p className="pb-1.5 text-xs leading-4 text-muted">A guess. Change it if yours is another size.</p> : null}
                </div>
              ))}
              <SizeBox wide label="Cutting area" value={sizes.machine.area} disabled={saving || waiting} onSize={(size) => setSize({ kind: "reach", size })} />
              {sizes.machine.guess ? <p className="pb-1 text-xs leading-4 text-muted">A guess. Type how far your machine reaches.</p> : null}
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
            <p className={clsx(note, "px-1")}>Add holding tabs, and keep clamps out of the bit’s way. Your program makes the toolpaths: nurb gives no G-code, feeds or speeds.</p>
            <Button variant="accent" size="md" disabled={waiting || writing || saving} onClick={() => void download(plan.sheets[at].number)}>
              {plan.sheets.length > 1 ? `Download CNC file ${at + 1}` : "Download CNC file"}
            </Button>
            {onStep ? <button type="button" title="The design as a 3D model, for another CAD program" className="mr-1 self-end rounded-[3px] text-xs leading-4 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" onClick={() => void onStep().catch(() => {})}>Download STEP</button> : null}
          </div>
        ) : null}
      </aside>
    </>
  )
}

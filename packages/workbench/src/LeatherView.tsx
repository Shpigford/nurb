import { useMemo, useState } from "react"
import { Button, StageBuilding, StageColumn, StageWaiting, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportLeather, fetchLeather, type LeatherPlan, type LeatherWay, type Making, type Part } from "./api"
import { Layout } from "./LaserView"
import { AlsoNeeded, MakeAside, Named, PaperPick, PieceList, StageSays, Warning, curly, heading, link, many, section, soft, usePaper, type MakeProps } from "./MakeParts"
import { useChecked } from "./sizes"

type Leather = { plan: LeatherPlan } | { refused: string[] }
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)

export const leatherRows = (making: Making | null) => making?.rows.filter((one) => one.how === "leather") ?? []

/** The flat pieces, worked out from the finished thing. */
export const useLeather = (part: Part, values: Params, on: boolean) => useChecked<Leather>(part, values, on, fetchLeather, "The pattern did not load.")

const NAMES: Record<LeatherWay, string> = { paper: "paper pattern", laser: "laser file", cutter: "cutting file", die: "file for the die maker" }

/** Make, for leather: every piece lying flat with its stitching holes and folds, beside a file for each way to cut it. */
export default function LeatherView({ ref, part, making, values, building, leather, tabs, hardware, savedHardware, onManageHardware, about, notices, save, onAsk, onCopy, onDesign }: Omit<MakeProps, "shown" | "onApply"> & { leather: ReturnType<typeof useLeather> }) {
  const { found, error, busy, refresh } = leather
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState<LeatherWay | null>(null)
  const plan = found && "plan" in found ? found.plan : null
  const refused = found && "refused" in found ? found.refused : null
  const [paper, setPaper] = usePaper(plan?.unit)
  const failed = part.build?.status === "error"
  // A pattern for the shape before this one is not a pattern to cut.
  const waiting = busy || building || !!part.build?.checking
  // As wide as they are, and never too small to see.
  const laid = useMemo(() => plan && {
    pieces: plan.pieces,
    sheets: [{
      number: 1, material: "leather", size: plan.size,
      pieces: plan.laid.map((one) => ({ ...one, engraved: one.holes.map(([x, y, r]) => ((wide) => `M${x - wide} ${y}a${wide} ${wide} 0 1 0 ${2 * wide} 0a${wide} ${wide} 0 1 0 ${-2 * wide} 0Z`)(Math.max(r, plan.size[0] / 620))).join("") })),
    }],
  }, [plan])
  const rows = plan?.pieces ?? leatherRows(making).map((row) => ({ letter: row.letter ?? "", name: row.name, count: row.count, size: "", about: "", material: row.material ?? "" }))
  const materials = [...new Set(rows.map((row) => row.material))]

  const download = async (way: LeatherWay, sheets = 1) => {
    const id = `leather-${part.id}-${Date.now()}`
    const title = `Writing the ${NAMES[way]}`
    setWriting(way)
    activity({ id, title, tone: "working" })
    try {
      const written = await Promise.all(Array.from({ length: sheets }, (_, n) => exportLeather(part.id, values, way, { sheet: n + 1, paper })))
      const where: string[] = []
      for (const { blob, filename } of written) where.push(((await save(filename, blob)) as string | undefined) ?? "")
      activity({ id, title, detail: written.length === 1 && where[0] ? `Saved to ${where[0]}` : `Saved ${written.map(({ filename }) => filename).join(", ")}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The file did not finish."), tone: "fail" })
      refresh()
    } finally {
      setWriting(null)
    }
  }
  const file = (way: LeatherWay, label: string, note?: string | null, sheets?: number) => (
    <li key={way} className="py-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] leading-[18px] font-medium text-ink">{label}</span>
        {sheets === 0 ? null : <button type="button" aria-label={`Download the ${NAMES[way]}`} disabled={waiting || writing !== null} className={link} onClick={() => void download(way, sheets)}>{writing === way ? "Writing…" : "Download"}</button>}
      </div>
      {note ? <p className={soft}>{note}</p> : null}
    </li>
  )
  const machine = (way: "laser" | "cutter", name: string, note: string) => {
    const one = plan?.machines[way]
    if (!one) return null
    if ("refused" in one) return <li key={way} className="py-1"><span className="text-[13px] leading-[18px] font-medium text-ink">{name}</span><Warning>{curly(one.refused.join(" "))}</Warning></li>
    return file(way, one.sheets > 1 ? `${name}, ${one.sheets} ${way === "laser" ? "sheets" : "mats"}` : name, note, one.sheets)
  }

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="leather-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!found && waiting} label={building ? undefined : "Laying the pieces flat"} /></div>
          <div className={`flex min-h-0 flex-1 flex-col transition-opacity duration-300 ${found && waiting ? "opacity-45" : ""}`}>
            {laid ? (
              <Layout plan={laid} at={0} picked={picked} onPick={pick} called="Leather" shade={1} loose />
            ) : refused ? (
              <StageSays title="No pattern">
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{curly(why)}</p>)}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`There is no leather pattern for this: ${refused.join(" ")} What can I do instead?`)}>Sort it out in the chat</Button> : null}
              </StageSays>
            ) : error ? (
              <StageSays title="The pattern did not load">
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </StageSays>
            ) : (
              <StageWaiting title="Getting the pattern ready" doing="Laying the pieces flat" />
            )}
          </div>
        </div>
      </StageColumn>

      <MakeAside failed={failed} picture="other"
        header={<Named name="Leather">Cut by hand or on a machine</Named>}
        footer={failed ? (
          <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
        ) : plan ? (
          <Button variant="accent" size="md" disabled={waiting || writing !== null} onClick={() => void download("paper")}>{writing === "paper" ? "Writing the pattern…" : "Download paper pattern"}</Button>
        ) : null}>
        <PieceList title={`Cut ${many(rows.reduce((sum, row) => sum + row.count, 0))}`} unit={plan && !waiting ? plan.unit : null} picked={picked} onPick={pick}
          rows={[...rows].sort((a, b) => materials.indexOf(a.material) - materials.indexOf(b.material)).map((row) => ({ key: row.letter, letter: row.letter, name: row.name, count: row.count, about: waiting ? "" : row.about, exact: row.size || undefined, from: row.material }))} />
        {plan && !failed ? (
          <>
            <section aria-label="Paper" className={section}>
              <h2 className={`${heading} pb-[5px]`}>Print it at 100%</h2>
              <div className="flex items-center gap-3"><PaperPick paper={paper} onPaper={setPaper} /></div>
            </section>
            <section aria-label="Other files" className={section}>
              <h2 className={`${heading} pb-[5px]`}>Other files</h2>
              <ul>
                {machine("laser", "Laser", "Lay the leather with its smooth side down.")}
                {machine("cutter", "Cutting machine", "Punch the stitching holes through the paper pattern.")}
                {file("die", "For a die maker", "Seen from the smooth side, without stitching holes.")}
              </ul>
            </section>
          </>
        ) : null}
        <AlsoNeeded part={part} making={making} onCopy={onCopy} hardware={hardware} savedHardware={savedHardware} onManageHardware={onManageHardware} about={about} />
      </MakeAside>
    </>
  )
}

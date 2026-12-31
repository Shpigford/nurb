import { useState } from "react"
import clsx from "clsx"
import { Button, Icon } from "@nurb/ui"
import { absolute, answerFit, undoFit, type FitAsked, type FitKept, type Part } from "./api"

/** What stands under the first and the last number. */
const ENDS = { gap: ["Tightest", "Loosest"], catch: ["Holds least", "Holds most"] } as const
const NONE = {
  gap: [["tight", "All too tight"], ["loose", "All too loose"]],
  catch: [["loose", "None of them holds"], ["tight", "None of them goes on"]],
} as const

const partsSaid = (many: number) => (many === 1 ? "1 part has" : `${many} parts have`)

/** The question about a system's test print. One answer, and every part of the system follows it on this printer. */
export default function WhichFits({ part, projectId, system, onDone, onHome }: { part: Part; projectId: string; system: string; /** Goes to the test print itself. */ onDone: () => void; /** Goes to all of the system, once it is settled. */ onHome?: () => void }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [kept, setKept] = useState<FitKept | null>(null)
  const fits = part.which_fits?.fits ?? []
  const holds = fits.length > 0 && fits.every((one) => one.of === "catch")
  const send = async (work: () => Promise<FitKept | null>) => {
    setSaving(true)
    setError(null)
    try {
      setKept(await work())
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }
  const answer = (fit: FitAsked, said: number | "tight" | "loose") => void send(() => answerFit(part.id, { fit: fit.fit, said, export_id: fit.export_id ?? undefined }))
  return (
    <div className="@container-[size] absolute inset-0 overflow-y-auto overscroll-contain">
      <section aria-label="Which one fits?" className="flex min-h-full flex-col items-center justify-center px-6 py-6 text-center">
        <h2 className="text-[28px] leading-9 font-semibold tracking-[-0.02em] text-ink">{holds ? "Which one holds?" : "Which one fits?"}</h2>
        <p className="mt-1.5 text-[15px] leading-[22px] text-on-stage-muted">Every {system} part follows your answer.</p>
        {part.build?.glb_url ? (
          <img src={absolute(`/api/test-print/${projectId}/${part.name}.png?run=${part.build.id}`)} alt="The test print with its numbers" draggable={false} className="my-6 max-h-[42cqh] w-[min(720px,100%)] object-contain" />
        ) : null}
        <div className="flex flex-col gap-6">
          {fits.map((fit) => (
            <div key={fit.fit} role="group" aria-label={fit.says} className="flex flex-col items-center">
              {fits.length > 1 ? <p className="mb-2 text-[14px] leading-5 text-ink">{fit.says}</p> : null}
              <div className="flex flex-wrap justify-center gap-3">
                {Array.from({ length: fit.count }, (_, n) => {
                  const number = fit.first + n
                  const mine = fit.chosen === number
                  const under = mine ? (fit.of === "catch" ? "Holds" : "Fits") : n === 0 ? ENDS[fit.of][0] : n === fit.count - 1 ? ENDS[fit.of][1] : null
                  return (
                    <button
                      key={number}
                      type="button"
                      aria-pressed={mine}
                      disabled={saving}
                      onClick={() => answer(fit, number)}
                      className={clsx(
                        "flex h-[72px] w-24 flex-col items-center justify-center rounded-[4px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default",
                        mine ? "border-accent bg-accent text-on-accent" : "border-panel-edge bg-ground text-ink hover:border-ink-soft"
                      )}
                    >
                      <span className="text-[20px] leading-7 font-semibold">{number}</span>
                      {under ? <span className={clsx("text-[12px] leading-4", mine ? "" : "text-muted")}>{under}</span> : null}
                    </button>
                  )
                })}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {NONE[fit.of].map(([said, label]) => (
                  <Button key={said} size="md" disabled={saving} onClick={() => answer(fit, said)}>{label}</Button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p role="alert" className="mt-3 min-h-5 max-w-[440px] text-[13px] leading-[18px] text-fail">{error}</p>
        <Button variant="ghost" size="md" onClick={onDone}>Show the test print</Button>
      </section>
      {kept ? (
        <div role="status" className="panel fixed right-6 bottom-6 z-20 flex w-[288px] gap-2.5 p-4 text-left">
          <Icon name="check" className="mt-1 text-pass" />
          <div className="min-w-0">
            <p className="text-[14px] leading-5 font-semibold text-ink">{kept.outcome === "fits" ? `${partsSaid(kept.parts)} the new fit` : "The next test is on its way"}</p>
            <p className="mt-0.5 text-[13px] leading-[18px] text-muted">
              {kept.outcome === "fits" ? "For this printer and filament. Older prints stay as they are." : "It goes on where this one ended. Print it and try again."}
            </p>
            <div className="mt-2.5 flex gap-2">
              {kept.outcome !== "fits" ? <Button size="sm" variant="ink" onClick={onDone}>Show it</Button> : onHome ? <Button size="sm" variant="ink" onClick={onHome}>See all parts</Button> : null}
              <Button size="sm" disabled={saving} onClick={() => void send(() => undoFit(part.id, kept.id).then(() => null))}>Undo</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

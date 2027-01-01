import { useState, type FormEvent } from "react"
import { Button, useIsDark, type SizeAnswer } from "@nurb/ui"
import { absolute, type BaseThing } from "./api"
import { field } from "./ToolFields"

export type AnswerSize = (ask: { id: string }, answer: SizeAnswer) => Promise<void>

/**
 * A thing somebody has, on the stage until there is a design for it: its drawing with some of the places marked where
 * something can hold on, what that means in numbers, and the one size nurb still needs.
 */
export default function HoldsWhere({ thing, onAnswer, wait = false }: {
  thing: BaseThing
  /** Rejects with the sentence to show under the field. Without it the question is only shown. */
  onAnswer?: AnswerSize
  /** nurb is at work, so an answer has to wait. */
  wait?: boolean
}) {
  const dark = useIsDark()
  const { picture, need } = thing
  const [drawn, setDrawn] = useState(false)
  return (
    <div className="@container-[size] absolute inset-0">
      <div className="absolute inset-0 flex items-center gap-8 overflow-y-auto px-8 py-6 [@container(max-width:640px)]:flex-col [@container(max-width:640px)]:gap-5 [@container(max-width:640px)]:px-4">
        <div className="relative flex h-full min-h-0 min-w-0 flex-1 items-center justify-center [@container(max-width:640px)]:h-[45cqh] [@container(max-width:640px)]:w-full [@container(max-width:640px)]:flex-none">
          {drawn ? null : <p role="status" className="absolute text-[14px] leading-5 text-muted">Drawing it…</p>}
          <img
            onLoad={() => setDrawn(true)}
            src={absolute(dark ? `${picture.url}&theme=dark` : picture.url)}
            alt={drawn ? picture.says : ""}
            draggable={false}
            className="h-auto max-h-full w-auto max-w-full object-contain transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
            style={{ aspectRatio: `${picture.width} / ${picture.height}`, width: picture.width }}
          />
        </div>
        <section aria-label="What holds on where" className="panel flex w-[min(344px,44cqw)] shrink-0 flex-col [@container(max-width:640px)]:w-full">
          <h2 className="px-4 py-3.5 text-[18px] leading-6 font-semibold text-ink">What holds on where</h2>
          <dl>
            {thing.rows.map((row) => (
              <div key={row.what} className="border-t border-panel-edge px-4 py-2.5 text-[14px] leading-5 text-ink">
                <div className="flex justify-between gap-4">
                  <dt className="min-w-0">{row.what}</dt>
                  <dd className="shrink-0 text-right font-medium tabular-nums">{row.value}</dd>
                </div>
                <dd className="mt-0.5 text-[13px] leading-[18px] text-pretty text-muted">{row.note}</dd>
              </div>
            ))}
          </dl>
          {need ? <Need key={need.id} need={need} onAnswer={onAnswer} wait={wait} /> : null}
        </section>
      </div>
    </div>
  )
}

function Need({ need, onAnswer, wait }: { need: NonNullable<BaseThing["need"]>; onAnswer?: AnswerSize; wait: boolean }) {
  const [text, setText] = useState("")
  const [problem, setProblem] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const busy = sending || wait
  const answer = async (given: SizeAnswer) => {
    if (!onAnswer || busy) return
    setSending(true)
    setProblem(null)
    try {
      await onAnswer(need, given)
    } catch (e) {
      setProblem((typeof e === "string" ? e : e instanceof Error ? e.message : "") || "That didn’t send. Try again.")
    } finally {
      setSending(false)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim()) void answer({ size: text.trim(), unit: need.unit })
  }
  const inches = need.unit === "in"
  return (
    <form onSubmit={submit} className="flex flex-col border-t border-panel-edge px-4 pt-4 pb-4">
      <h2 className="text-[18px] leading-6 font-semibold text-ink">I still need</h2>
      <p className="mt-2.5 text-[14px] leading-5 font-semibold text-ink">{need.what}</p>
      <p className="mt-1 text-[13px] leading-[18px] text-pretty text-ink-soft">{need.measure} {need.why}</p>
      {onAnswer ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            aria-label={`${need.what} in ${inches ? "inches" : "millimeters"}`}
            aria-invalid={problem ? true : undefined}
            inputMode="decimal"
            autoComplete="off"
            maxLength={40}
            placeholder={String(inches ? Math.round((need.guess_mm / 25.4) * 1000) / 1000 : need.guess_mm)}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setProblem(null)
            }}
            className={`${field} w-[76px]`}
          />
          <span className="text-[13px] leading-[18px] text-muted">{need.unit}</span>
          <Button type="submit" variant="ink" disabled={busy || !text.trim()}>Save</Button>
          <Button disabled={busy} onClick={() => void answer({ guess: true })}>I can’t measure it</Button>
        </div>
      ) : <p className="mt-2 text-[13px] leading-[18px] text-muted">Tell your agent the size, and it goes on from there.</p>}
      {problem ? <p role="alert" className="mt-2 text-[13px] leading-[18px] text-fail">{problem}</p> : null}
      {wait && onAnswer ? <p className="mt-2 text-[13px] leading-[18px] text-muted">Wait for nurb to finish.</p> : null}
    </form>
  )
}

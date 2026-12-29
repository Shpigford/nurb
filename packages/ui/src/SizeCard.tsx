import { useState, type FormEvent } from "react"
import clsx from "clsx"
import Button from "./Button"
import SegmentedControl from "./motion/SegmentedControl"
import { words } from "./format"
import type { SizeAnswer, SizeAsk } from "./types"
import { useSizeSaid } from "./unit"

export type AskedSize = SizeAsk & { id: string }

const UNITS = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" },
]
const HOW = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" },
]

/** The sizes a card is still of use for: open, or answered and waiting for the others. */
export function askedSizes(messages: { id: string; payload?: { type: string } | null }[]): AskedSize[] {
  const asks = messages.flatMap((m) => (m.payload?.type === "ask" ? [{ ...(m.payload as unknown as { ask: SizeAsk }).ask, id: m.id }] : []))
  if (!asks.some((ask) => ask.state === "open")) return []
  return asks.filter((ask) => ask.state === "open" || (ask.state !== "dropped" && !ask.told))
}

// The agent needs a size only the person can get. One question at a time, because they
// are holding the thing being measured, with what is answered so far above it. Without
// `onAnswer` it only shows the question: a page with no agent has nobody to tell.
export default function SizeCard({
  asks,
  onAnswer,
  onPhoto,
  wait,
}: {
  asks: AskedSize[]
  /** Rejects with the sentence to show under the field. */
  onAnswer?: (ask: AskedSize, answer: SizeAnswer) => Promise<void>
  onPhoto?: (ask: AskedSize) => void
  /** Why it cannot be answered this moment. What is typed stays. */
  wait?: string | null
}) {
  const said = useSizeSaid()
  const [text, setText] = useState("")
  const [unit, setUnit] = useState<string | null>(null)
  const [how, setHow] = useState("")
  const [problem, setProblem] = useState<string | null>(null)
  const [sending, setSending] = useState<string | null>(null)
  const answered = asks.filter((ask) => ask.state !== "open")
  const ask = asks.find((entry) => entry.state === "open")
  // What was typed belongs to the question it was typed for.
  const [shown, setShown] = useState(ask?.id)
  if (ask && shown !== ask.id) {
    setShown(ask.id)
    setText("")
    setProblem(null)
  }
  if (!ask) return null

  const chosen = (unit ?? ask.unit) as SizeAsk["unit"]
  const busy = sending === ask.id || Boolean(wait)
  const answer = async (given: SizeAnswer) => {
    if (!onAnswer || busy) return
    setSending(ask.id)
    setProblem(null)
    try {
      await onAnswer(ask, given)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setSending(null)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim()) void answer({ size: text.trim(), unit: chosen, how: (how || undefined) as SizeAnswer["how"] })
  }

  return (
    <section aria-label={`Size needed: ${words(ask.name)}`} className="flex flex-col gap-3">
      {answered.length > 0 ? (
        <dl className="flex flex-col gap-1.5">
          {answered.map((entry) => (
            <div key={entry.id} className="flex items-baseline justify-between gap-2">
              <dt className="min-w-0 truncate text-xs leading-4 text-muted">{words(entry.name)}</dt>
              <dd className="mono-value text-ink">
                {entry.state === "guessed" ? "~" : ""}
                {said(entry.value_mm ?? 0)}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {/* A new question is a new form, so the switches do not slide over from the last one. */}
      <form key={ask.id} onSubmit={submit} className="flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground">
        <div className="chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3">
          <span className="text-label truncate text-ink">{words(ask.name)}</span>
          <span className="flex shrink-0 items-center gap-2.5">
            {asks.length > 1 ? (
              <span className="text-caption text-muted">
                {answered.length + 1} of {asks.length}
              </span>
            ) : null}
            {onAnswer ? (
              <button
                type="button"
                aria-label={`Skip ${words(ask.name)}`}
                disabled={busy}
                onClick={() => void answer({ skip: true })}
                className="text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
              >
                Skip
              </button>
            ) : null}
          </span>
        </div>
        <div className="flex flex-col gap-3 p-3">
          <div className="flex flex-col gap-[3px]">
            {ask.diagram ? (
              <img className="mb-2 max-h-40 w-full rounded object-contain" src={`data:image/png;base64,${ask.diagram}`} alt={`Where to measure ${words(ask.name)}`} />
            ) : null}
            <p className="text-chat text-ink">{ask.measure}</p>
            <p className="text-xs leading-[17px] text-muted">{ask.why}</p>
          </div>
          {onAnswer ? (
            <>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-stretch gap-2">
                  <input
                    aria-label={`${words(ask.name)} in ${chosen === "in" ? "inches" : "millimeters"}`}
                    aria-invalid={problem ? true : undefined}
                    aria-describedby={problem ? `${ask.id}-problem` : undefined}
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder={chosen === "in" ? "5/16" : "0"}
                    maxLength={40}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value)
                      setProblem(null)
                    }}
                    className={clsx(
                      "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                      problem ? "border-fail" : "border-panel-edge focus:border-accent",
                    )}
                  />
                  <SegmentedControl label="Unit" options={UNITS} value={chosen} onValueChange={setUnit} className="h-9 [&>button]:h-auto" />
                </div>
                {problem ? (
                  <p id={`${ask.id}-problem`} role="alert" className="text-xs leading-[17px] text-fail">
                    {problem}
                  </p>
                ) : null}
              </div>
              <SegmentedControl label="Measured with" options={HOW} value={how} onValueChange={setHow} />
              <div className="flex flex-col gap-1.5">
                <Button type="submit" variant="accent" size="md" disabled={busy || !text.trim()}>
                  Use this size
                </Button>
                <div className="flex flex-wrap gap-1.5">
                  <Button className="grow whitespace-nowrap" disabled={busy} onClick={() => void answer({ guess: true })}>
                    I don't know, use {said(ask.guess_mm)}
                  </Button>
                  {onPhoto ? (
                    <Button className="grow whitespace-nowrap" disabled={busy} onClick={() => onPhoto(ask)}>
                      Send a photo
                    </Button>
                  ) : null}
                </div>
                {wait ? <p className="text-xs leading-[17px] text-muted">{wait}</p> : null}
              </div>
            </>
          ) : (
            <p className="text-xs leading-[17px] text-muted">Tell your agent the size, and it goes on from there.</p>
          )}
        </div>
      </form>
    </section>
  )
}

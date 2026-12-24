import { useState, type FormEvent } from "react"
import Button from "./Button"
import Icon from "./Icon"
import type { ToolsAnswer, ToolsAsk } from "./types"

export type AskedTools = ToolsAsk & { id: string }

/** The card that still waits for an answer, if there is one. */
export function askedTools(messages: { id: string; payload?: { type: string } | null }[]): AskedTools | null {
  const row = messages.filter((m) => m.payload?.type === "tools" && (m.payload as unknown as ToolsAsk).state === "open").pop()
  return row ? { ...(row.payload as unknown as ToolsAsk), id: row.id } : null
}

function besides(printers: string[]): string {
  if (printers.length === 0) return ""
  return `Besides your ${printers.length > 2 ? "printers" : printers.join(" and ")}. `
}

// Asked once for the whole library, and only when a job is better with more than a
// printer. Nothing is ticked for the person, and nothing is needed to go on. Without
// `onAnswer` it only shows the question: a page with no agent has nobody to tell.
export default function ToolsCard({
  ask,
  onAnswer,
  wait,
}: {
  ask: AskedTools | null
  /** Rejects with the sentence to show under the field. */
  onAnswer?: (ask: AskedTools, answer: ToolsAnswer) => Promise<void>
  /** Why it cannot be answered this moment. What is ticked stays. */
  wait?: string | null
}) {
  const [ticked, setTicked] = useState<string[]>([])
  const [other, setOther] = useState("")
  const [problem, setProblem] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  if (!ask) return null

  const busy = sending || Boolean(wait)
  const answer = async (given: ToolsAnswer) => {
    if (!onAnswer || busy) return
    setSending(true)
    setProblem(null)
    try {
      await onAnswer(ask, given)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setSending(false)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void answer({ tools: ask.offered.filter((name) => ticked.includes(name)), other: other.trim() })
  }

  return (
    <form aria-label="What can you use for this?" onSubmit={submit} className="flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground">
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] font-semibold text-ink">What can you use for this?</p>
          <p className="text-xs leading-[17px] text-muted">{besides(ask.printers)}nurb asks this once.</p>
        </div>
        {onAnswer ? (
          <>
            <div className="grid grid-cols-2 gap-x-2">
              {ask.offered.map((name) => (
                <label key={name} className="flex min-h-[30px] items-center gap-2.5 text-[13px] leading-[18px] text-ink-soft has-checked:font-medium has-checked:text-ink">
                  {/* Drawn here, because macOS takes the box off a ticked one while the window is behind another. */}
                  <span className="relative grid size-4 shrink-0 place-items-center text-ground">
                    <input
                      type="checkbox"
                      className="absolute inset-0 appearance-none rounded-[3px] border-[1.5px] border-panel-edge bg-ground checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      checked={ticked.includes(name)}
                      onChange={(e) => setTicked(e.target.checked ? [...ticked, name] : ticked.filter((had) => had !== name))}
                    />
                    {ticked.includes(name) ? <Icon name="check" className="pointer-events-none relative size-3" /> : null}
                  </span>
                  {name}
                </label>
              ))}
            </div>
            <input
              aria-label="Other tools you have"
              aria-invalid={problem ? true : undefined}
              autoComplete="off"
              placeholder="Something else, like a router"
              maxLength={200}
              value={other}
              onChange={(e) => {
                setOther(e.target.value)
                setProblem(null)
              }}
              className="h-8 w-full rounded-[4px] border border-line bg-ground px-2.5 text-[13px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
            {problem ? <p role="alert" className="text-xs leading-[17px] text-fail">{problem}</p> : null}
          </>
        ) : (
          <p className="text-xs leading-[17px] text-muted">Tell your agent which tools you have, and it goes on from there.</p>
        )}
      </div>
      {onAnswer ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-line-soft px-3.5 py-2.5">
          <span className="min-w-0 flex-1 text-xs leading-[17px] text-muted">{wait ?? "Saved in Settings"}</span>
          <Button disabled={busy} onClick={() => void answer({ tools: [], skip: true })}>
            Skip
          </Button>
          <Button type="submit" variant="ink" disabled={busy}>
            {ticked.length || other.trim() ? "Use these" : "Just my printer"}
          </Button>
        </div>
      ) : null}
    </form>
  )
}

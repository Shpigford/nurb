import { useState, type FormEvent } from "react"
import Button from "./Button"
import ToolPicker, { NO_TOOLS, pickedPrinter, pickedTools, type CommonTool, type Units } from "./ToolPicker"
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
  common,
  units,
  onAnswer,
  wait,
}: {
  ask: AskedTools | null
  /** The engine's list, with the models to pick from. Without it the names alone can be ticked. */
  common?: CommonTool[]
  units?: Units | null
  /** Rejects with the sentence to show under the field. */
  onAnswer?: (ask: AskedTools, answer: ToolsAnswer) => Promise<void>
  /** Why it cannot be answered this moment. What is ticked stays. */
  wait?: string | null
}) {
  const [picked, setPicked] = useState(NO_TOOLS)
  const [problem, setProblem] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  if (!ask) return null

  const tools = ask.offered.map((name) => common?.find((tool) => tool.name === name) ?? { name })
  const busy = sending || Boolean(wait)
  const some = picked.ticked.length > 0 || Boolean(picked.other.trim())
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
    void answer({ tools: pickedTools(tools, picked), other: picked.other.trim(), ...(pickedPrinter(picked) ? { printer: pickedPrinter(picked) } : {}) })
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
            <ToolPicker
              common={tools}
              units={units}
              value={picked}
              onChange={(next) => {
                setPicked(next)
                setProblem(null)
              }}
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
          <Button type="submit" variant="ink" disabled={busy || (!some && !ask.printers.length)}>
            {some || !ask.printers.length ? "Use these" : "Just my printer"}
          </Button>
        </div>
      ) : null}
    </form>
  )
}

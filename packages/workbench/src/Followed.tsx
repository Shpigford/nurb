import { useState } from "react"
import { useSizeSaid, words, type Message } from "@nurb/ui"
import { undoFollowed } from "./api"
import { PRINTS } from "./usePrints"

const parts = (n: number) => `${n} ${n === 1 ? "part" : "parts"}`
const left = (seconds: number) => (seconds < 50 ? "less than a minute left" : `about ${Math.round(seconds / 60)} min left`)

/** A measurement or a shared file changed: how many parts followed it, what is wrong now, and the way back. */
export default function Followed({ message }: { message: Message }) {
  const [state, setState] = useState("")
  const said = useSizeSaid()
  const it = message.payload
  if (it?.type !== "followed") return null
  const size = (value: number, unit?: string) => (unit === "mm" ? said(value) : `${value} ${unit ?? ""}`.trim())
  const changes = it.changes ?? (it.name ? [{ name: it.name, from: it.from!, to: it.to!, unit: it.unit ?? "" }] : [])
  const what = changes.length ? `${changes.map((one) => `${words(one.name)}: ${size(one.from, one.unit)} → ${size(one.to, one.unit)}`).join(", ")}. ` : ""
  const line = it.undone
    ? changes.length ? `${changes.map((one) => `${words(one.name)} is back at ${size(one.from, one.unit)}`).join(", ")}.` : "The change of the fit is undone."
    : it.done < it.count
      ? `${what}Rebuilding ${parts(it.count)}: ${it.done} done, ${left(it.seconds)}.`
      : `${what}${parts(it.count)} rebuilt and checked.`
  const undo = async () => {
    setState("busy")
    try {
      await undoFollowed(it.project_id, it.id)
      setState("")
    } catch (failure) {
      setState(failure instanceof Error ? failure.message : "That did not go through. Try again.")
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-x-3 border-y border-line py-2 text-[13px] leading-[18px] text-muted">
      <span className="min-w-0 flex-1 break-words tabular-nums select-text">
        {line}
        {it.problems.length && !it.undone ? <span className="text-warn"> Now with a problem: {it.problems.join(", ")}.</span> : null}
      </span>
      {it.prints && !it.undone ? (
        <button type="button" onClick={() => window.dispatchEvent(new Event(PRINTS))} className="shrink-0 rounded-[2px] font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Your prints</button>
      ) : null}
      {it.undo ? (
        <button type="button" disabled={state === "busy"} onClick={() => void undo()} aria-label="Undo this change for all parts" className="shrink-0 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50">{state === "busy" ? "Undoing…" : "Undo"}</button>
      ) : null}
      {state && state !== "busy" ? <p role="alert" className="w-full text-fail">{state}</p> : null}
    </div>
  )
}

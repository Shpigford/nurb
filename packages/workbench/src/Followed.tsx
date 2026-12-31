import { useState } from "react"
import { useSizeSaid, words, type Message } from "@nurb/ui"
import { undoFollowed } from "./api"

const parts = (n: number) => `${n} ${n === 1 ? "part" : "parts"}`
const left = (seconds: number) => (seconds < 50 ? "less than a minute left" : `about ${Math.round(seconds / 60)} min left`)

/** A measurement or a shared file changed: how many parts followed it, what is wrong now, and the way back. */
export default function Followed({ message }: { message: Message }) {
  const [state, setState] = useState("")
  const said = useSizeSaid()
  const it = message.payload
  if (it?.type !== "followed") return null
  const size = (value?: number) => (it.unit === "mm" ? said(value!) : `${value} ${it.unit}`)
  const what = it.name ? `${words(it.name)}: ${size(it.from)} → ${size(it.to)}. ` : ""
  const line = it.undone
    ? `${words(it.name!)} is back at ${size(it.from)}.`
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
      {it.undo ? (
        <button type="button" disabled={state === "busy"} onClick={() => void undo()} aria-label="Undo this change for all parts" className="shrink-0 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50">{state === "busy" ? "Undoing…" : "Undo"}</button>
      ) : null}
      {state && state !== "busy" ? <p role="alert" className="w-full text-fail">{state}</p> : null}
    </div>
  )
}

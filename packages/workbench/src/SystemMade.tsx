import { useState } from "react"
import type { Message } from "@nurb/ui"
import { undoFollowed } from "./api"

/** Said by a line in the chat, and heard by the page beside it, which puts the words in the message box. */
export const ASK = "nurb:ask"

const parts = (n: number) => `${n} ${n === 1 ? "part" : "parts"}`
const link = "shrink-0 rounded-[2px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"

/** Parts that became a system: how many, which of them stayed as they are and why, and the way back for all of it. */
export default function SystemMade({ message }: { message: Message }) {
  const [state, setState] = useState("")
  const it = message.payload
  if (it?.type !== "system_made") return null
  const undo = async () => {
    setState("busy")
    try {
      await undoFollowed(it.project_id, it.id)
      setState("")
    } catch (failure) {
      setState(failure instanceof Error ? failure.message : "That did not go through. Try again.")
    }
  }
  const line = it.shown
    ? it.undone ? "The parts are shown empty again." : `nurb drew what goes in ${parts(it.count)}, for the pictures only. What you print is the same.`
    : it.undone
    ? "The parts are as they were before they became a system."
    : `${it.count === 1 ? "1 part joined the system." : `${parts(it.count)} are a system now.`}${it.changed ? "" : it.count === 1 ? " Its shape is the same." : " Their shapes are the same."}${it.new?.length ? ` New: ${it.new.join(", ")}.` : ""}`
  return (
    <div className="border-y border-line py-2 text-[13px] leading-[18px] text-muted">
      <div className="flex flex-wrap items-center gap-x-3">
        <span className="min-w-0 flex-1 break-words select-text">{line}</span>
        {it.undo ? (
          <button type="button" disabled={state === "busy"} onClick={() => void undo()} aria-label="Undo this for all parts" className={`${link} text-accent-ink hover:text-accent`}>{state === "busy" ? "Undoing…" : "Undo"}</button>
        ) : null}
      </div>
      {!it.undone && it.left.length ? (
        <ul className="mt-2 flex flex-col gap-1.5">
          {it.left.map((one) => (
            <li key={one.id} className="flex items-baseline gap-x-3">
              <span className="min-w-0 flex-1 break-words select-text"><span className="font-medium text-ink">{one.name}</span> isn’t part of it. {one.says}</span>
              <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(ASK, { detail: `Change ${one.name} so that it fits the system too.` }))} aria-label={`Make ${one.name} fit`} className={`${link} text-ink-soft hover:text-ink`}>Make it fit</button>
            </li>
          ))}
        </ul>
      ) : null}
      {state && state !== "busy" ? <p role="alert" className="mt-1 text-fail">{state}</p> : null}
    </div>
  )
}

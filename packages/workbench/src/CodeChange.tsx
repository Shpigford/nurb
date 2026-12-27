import { useState } from "react"
import type { Message } from "@nurb/ui"
import { undoCode } from "./api"

/** What a change to a board's code was, in the chat. The last one can be taken back. */
export default function CodeChange({ message }: { message: Message }) {
  const [state, setState] = useState<"" | "busy" | string>("")
  const change = message.payload
  if (change?.type !== "code_change") return null
  const undo = async () => {
    setState("busy")
    try {
      await undoCode(change.project_id, change.program_id, change.revision, message.part)
      setState("")
    } catch (failure) {
      setState(failure instanceof Error ? failure.message : "That did not go through. Try again.")
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-x-3 border-y border-line py-2 text-[13px] leading-[18px] text-muted">
      <span className="min-w-0 flex-1 break-words select-text">{change.was}</span>
      {change.undo ? (
        <button type="button" disabled={state === "busy"} onClick={() => void undo()} aria-label={`Undo: ${change.was}`} className="shrink-0 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50">Undo</button>
      ) : null}
      {state && state !== "busy" ? <p role="alert" className="w-full text-fail">{state}</p> : null}
    </div>
  )
}

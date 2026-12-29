import { useState, type ReactNode } from "react"
import { Button } from "@nurb/ui"
import type { Desk } from "./board"

/** What goes to the chat: two numbers, and what they are for. */
export const dryAndWet = (dry: string, wet: string) => `In dry soil my sensor says ${dry}, and in wet soil ${wet}. Set the code to that, so that it knows when my soil is dry.`

/**
 * What dry is, for this sensor in this soil. The board says its number while it is on the computer, and somebody says which
 * is which. nurb changes the code, so there is nothing to set here, and it holds nobody up.
 */
export default function DryAndWet({ desk, value, picture, onAsk }: { desk: Desk | null; value: string; picture: ReactNode; onAsk?: (text: string) => void }) {
  const [dry, setDry] = useState<string | null>(null)
  const [wet, setWet] = useState<string | null>(null)
  const board = desk?.board
  const now = board?.state === "running" || board?.state === "newer_here" ? board.values?.[value] : undefined
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="relative min-h-[160px] flex-1">{picture}</div>
      <div role="status" className="flex shrink-0 flex-col items-center gap-1 text-center">
        <p className="text-[20px] leading-7 font-semibold text-ink tabular-nums">{now !== undefined ? `The sensor says ${now}` : "No number from the sensor yet"}</p>
        <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty text-ink-soft">
          {now !== undefined ? "A new number can take ten seconds." : `Plug the ${board?.board ?? "board"} into this computer, with its code on it.`}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
        <Button size="md" disabled={now === undefined} onClick={() => setDry(now!)}>{dry === null ? "This is dry" : `Dry: ${dry}`}</Button>
        <Button size="md" disabled={now === undefined} onClick={() => setWet(now!)}>{wet === null ? "This is wet" : `Wet: ${wet}`}</Button>
        {onAsk ? <Button size="md" icon="chat" disabled={dry === null || wet === null || dry === wet} title="Writes both numbers in the chat for you to send" onClick={() => onAsk(dryAndWet(dry!, wet!))}>Tell nurb both numbers</Button> : null}
      </div>
      <p className="min-h-[18px] shrink-0 text-center text-[13px] leading-[18px] text-pretty text-muted">
        {dry !== null && dry === wet ? "Both numbers are the same. Is the sensor in the soil up to its white line?" : dry !== null && wet !== null ? `${onAsk ? "" : `Tell nurb in the chat: “${dryAndWet(dry, wet)}” `}After nurb has changed the code, go one step back and put it on the board again.` : ""}
      </p>
    </div>
  )
}

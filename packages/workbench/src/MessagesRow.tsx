import { Button } from "@nurb/ui"
import type { Circuit } from "./api"

/** What this design says on somebody's phone, word for word. A design without messages has no such row. */
export default function MessagesRow({ circuit, onCode, className = "" }: {
  circuit: Circuit | null
  /** Goes straight to the step with the code, while a board is plugged in: whoever built it by the steps on nurb.app comes only for that. */
  onCode?: () => void
  className?: string
}) {
  if (!circuit?.messages?.length) return null
  return (
    <section aria-label="Messages your phone" className={`flex flex-col gap-1 ${className}`}>
      <h2 className="text-label text-ink">Messages your phone</h2>
      <ul className="flex flex-col gap-0.5 text-[13px] leading-[18px] text-pretty text-ink-soft">
        {circuit.messages.map((sentence) => <li key={sentence}>“{sentence}”</li>)}
      </ul>
      <p className="text-[13px] leading-[18px] text-muted">Also when your computer is off.</p>
      {onCode ? <Button size="md" className="mt-1.5 w-full" onClick={onCode}>Put the code on the board</Button> : null}
    </section>
  )
}

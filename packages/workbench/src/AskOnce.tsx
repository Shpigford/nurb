import type { ReactNode } from "react"
import { Button } from "@nurb/ui"

const quiet = "chrome rounded-[2px] text-[13px] leading-5 text-ink underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"

/** A question nurb asks once, after somebody made something. It stands beside their work and never over it. */
export default function AskOnce({ title, children, yes, no = "Not now", accent = false, card = false, onYes, onNo, onNever }: {
  title: string
  children: ReactNode
  yes: string
  no?: string
  /** Orange, where the answer is the one thing to do here. */
  accent?: boolean
  /** On its own over the stage, and not inside a panel. */
  card?: boolean
  onYes: () => void
  /** Not about this project again. */
  onNo: () => void
  /** Not about any. */
  onNever: () => void
}) {
  return (
    <section aria-label={title} className={`@container shrink-0 p-4 ${card ? "panel" : "rounded-[6px] bg-stage"}`}>
      <h2 className="text-[16px] leading-[22px] font-semibold text-pretty text-ink">{title}</h2>
      <p className="mt-0.5 text-[14px] leading-5 text-pretty text-ink-soft">{children}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant={accent ? "accent" : "ink"} size="md" onClick={onYes}>{yes}</Button>
        <Button size="md" onClick={onNo}>{no}</Button>
        <button type="button" className={`${quiet} @min-[440px]:ml-auto`} onClick={onNever}>Don’t ask me again</button>
      </div>
    </section>
  )
}

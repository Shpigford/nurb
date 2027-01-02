import { Icon, partWords, type IconName } from "@nurb/ui"

/** What can be done with the piece that was clicked, standing beside it. Its first line is which piece it is. */
export default function PieceMenu({ part, at, of, byHand, onChange, onShowOnly, onHide, onOpen }: {
  part: string
  /** Which of its copies this is, and how many there are. */
  at: number
  of: number
  /** What can be done by hand to the edge or face of it that was clicked. */
  byHand?: { kind: "round" | "hole"; start: () => void }
  /** Starts a message about it. Left out where there is no chat to write in. */
  onChange?: () => void
  onShowOnly: () => void
  onHide: () => void
  onOpen: () => void
}) {
  const row = (icon: IconName, label: string, run: () => void) => (
    <button
      type="button"
      onClick={run}
      className="text-label flex h-8 items-center gap-2.5 rounded-[5px] px-3 text-left whitespace-nowrap text-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
    >
      <Icon name={icon} className="text-ink-soft" />
      {label}
    </button>
  )
  return (
    <div role="group" aria-label={`${partWords(part)} actions`} className="panel chrome flex w-max max-w-56 min-w-[152px] flex-col p-1">
      <div className="flex h-8 items-baseline gap-[7px] px-3 leading-8">
        <span className="min-w-0 truncate text-[13px] font-bold text-ink">{partWords(part)}</span>
        {of > 1 ? <span className="shrink-0 text-xs text-muted">{at} of {of}</span> : null}
      </div>
      {byHand ? row("plus", byHand.kind === "round" ? "Round this edge" : "Add a hole here", byHand.start) : null}
      {onChange ? row("chat", "Change", onChange) : null}
      {row("focus", "Show only this", onShowOnly)}
      {row("eye-slash", "Hide", onHide)}
      {row("chevron-right", "Open this part", onOpen)}
    </div>
  )
}

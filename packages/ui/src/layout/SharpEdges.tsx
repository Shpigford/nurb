import clsx from "clsx"
import Icon from "../Icon"

export interface SharpEdgesProps {
  /** Edges the part asked polish() to chamfer. */
  asked: number
  /** Edges the chamfer landed on. */
  kept: number
  /** Sharp edges the viewer can draw: the rest moved with the part after polish. */
  placed: number
  shown: boolean
  onToggle: () => void
}

// The edges polish() could not chamfer. Not a finding: dropping an edge with no room is
// the pass doing its job, so this never colors the verdict. It is a row in the checks
// because "why is that edge sharp" is a question asked while looking at the part.
export default function SharpEdges({ asked, kept, placed, shown, onToggle }: SharpEdgesProps) {
  const sharp = asked - kept
  if (sharp <= 0) return null
  return (
    <button
      type="button"
      aria-pressed={shown}
      onClick={onToggle}
      className={clsx(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        shown && "bg-raised"
      )}
    >
      <span className={clsx("mt-0.5 shrink-0", shown ? "text-sharp" : "text-muted")}>
        <Icon name="eye" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="mono-label text-ink">
            {sharp} sharp {sharp === 1 ? "edge" : "edges"}
          </span>
          <span className="flex-1" />
          <span className="mono-caption text-accent-ink">{shown ? "Hide" : "Show"}</span>
        </span>
        <span className="text-chat text-ink-soft">
          The chamfer landed on {kept} of {asked} edges. {sharp === 1 ? "This one had" : `These ${sharp} had`} no room for it, so{" "}
          {sharp === 1 ? "it prints" : "they print"} sharp.
          {placed < sharp ? ` ${sharp - placed} of them moved with the part afterwards, so the view can't mark ${sharp - placed === 1 ? "it" : "them"}.` : null}
        </span>
      </span>
    </button>
  )
}

import { Icon } from "@nurb/ui"
import { useState } from "react"

/** The PDF for one part that needs putting together: screws to drive, a board to fit, or
 * pieces cut for the bed. An assembly has its own button, on the strip that names its parts. */
export default function InstructionsRow({ onInstructions }: { onInstructions: () => Promise<void> }) {
  const [drawing, setDrawing] = useState(false)
  return (
    <button
      type="button"
      title="Download step-by-step assembly instructions as a PDF"
      disabled={drawing}
      aria-busy={drawing}
      onClick={() => {
        setDrawing(true)
        // A failure is reported by the caller; the button only has to come back.
        onInstructions()
          .catch(() => {})
          .finally(() => setDrawing(false))
      }}
      className="chrome flex h-[34px] w-full items-center gap-2 border-t border-line-soft px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-progress"
    >
      <span className="text-label font-normal text-ink-soft">Instructions</span>
      <span className="flex-1" />
      <span className="text-caption text-muted">{drawing ? "Drawing pages..." : "Step-by-step PDF"}</span>
      <span className="shrink-0 text-muted">
        <Icon name={drawing ? "loader" : "download"} className={drawing ? "text-accent motion-safe:animate-spin" : undefined} />
      </span>
    </button>
  )
}

import { createContext, useContext } from "react"
import type { NextStep } from "./api"

/** A step the chat can offer: words for the agent, or something the page does. */
export type OfferedStep = NextStep & { run?: () => void }

/**
 * What can be done next with the part on the stage. The engine picks the steps from the
 * build, the page knows how to do them, and the host's chat shows them after a reply.
 */
export const NextStepsContext = createContext<OfferedStep[]>([])
export const useNextSteps = () => useContext(NextStepsContext)

export function NextSteps({ steps, onPick }: { steps: OfferedStep[]; onPick: (step: OfferedStep) => void }) {
  if (steps.length === 0) return null
  return (
    <div role="group" aria-label="Next steps" className="flex flex-wrap gap-1.5">
      {steps.map((step) => (
        <button
          key={step.id}
          type="button"
          // A request goes to the agent at once, so hovering shows what it will say.
          title={step.say}
          onClick={() => onPick(step)}
          className="chrome text-chat rounded-[6px] border border-line bg-ground px-3 py-1.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {step.label}
        </button>
      ))}
    </div>
  )
}

import { createContext, useContext, useMemo, useRef } from "react"
import type { NextStep } from "./api"

/** A step the chat can offer: words for the agent, or something the page does. */
export type OfferedStep = NextStep & { run?: () => void }

/**
 * What can be done next with the part on the stage. The engine picks the steps from the
 * build, the page knows how to do them, and the host's chat shows them after a reply.
 */
export const NextStepsContext = createContext<OfferedStep[]>([])
export const useNextSteps = () => useContext(NextStepsContext)

/**
 * The same array for as long as the same steps are offered. The part page renders at every step
 * of a slider, and a new array each time had the whole conversation render with it. What a step
 * does is looked up when it is picked, so it is never what the page did before.
 */
export function useSteadySteps(steps: OfferedStep[]): OfferedStep[] {
  const latest = useRef(steps)
  latest.current = steps
  const offered = JSON.stringify(steps.map(({ run, ...step }) => [step, !!run]))
  return useMemo(
    () => latest.current.map((step) => (step.run ? { ...step, run: () => latest.current.find((s) => s.id === step.id)?.run?.() } : step)),
    [offered]
  )
}

/** Where somebody is on the way from a design to a thing that works, kept on this computer like their place in Assemble. */
const PLACE = "nurb.way."
export const passed = (partId: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(PLACE + partId) ?? "[]")
  } catch {
    return []
  }
}
export const pass = (partId: string, step: string) => {
  try {
    localStorage.setItem(PLACE + partId, JSON.stringify([...new Set([...passed(partId), step])]))
  } catch {
    // Without a place to keep it, the first step is offered again.
  }
}

/** One step of the way at a time: the first that isn't behind them. The last one stays, because putting it together takes more than one evening. */
export function onTheWay<Step extends NextStep>(steps: Step[], behind: string[]): Step[] {
  const way = steps.filter((step) => step.way)
  // Whoever has printed has the parts list behind them too.
  const last = way.reduce((last, step, n) => (step.done || behind.includes(step.id) ? n : last), -1)
  const now = way[Math.min(last + 1, way.length - 1)]
  return steps.filter((step) => !step.way || step === now)
}

export function NextSteps({ steps, onPick }: { steps: OfferedStep[]; onPick: (step: OfferedStep) => void }) {
  if (steps.length === 0) return null
  return (
    <div role="group" aria-label="Next steps" className="flex flex-wrap gap-1.5">
      {steps.map((step) => (
        <button
          key={step.id}
          type="button"
          // A request goes to the agent at once, so hovering shows what it will say.
          title={step.start ? undefined : step.say}
          onClick={() => onPick(step)}
          className="chrome text-chat rounded-[6px] border border-line bg-ground px-3 py-1.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {step.label}
        </button>
      ))}
    </div>
  )
}

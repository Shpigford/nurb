import { useState } from "react"
import type { AssemblyStep } from "./api"

/** From a test that came to nothing back through the steps that put its part in, and to the test again. */
interface Way {
  test: number
  part: number[]
}

/** The steps that put this part in, before its test. */
export const stepsOf = (steps: AssemblyStep[], part: number[], test: number): number[] =>
  steps.flatMap(({ wire, wires, joints }, n) => (n < test && (wires && (wire !== undefined || joints) ? wires : wire === undefined ? [] : [wire]).some((one) => part.includes(one)) ? [n] : []))

/**
 * `next` and `back` are where the buttons lead while somebody looks at a part's wires again: only through the steps of that
 * part, so that no other test stands between them and the one they came from. Going anywhere else ends it.
 */
export function useWay(steps: AssemblyStep[], at: number) {
  const [way, setWay] = useState<Way | null>(null)
  const stops = way ? stepsOf(steps, way.part, way.test) : []
  const on = way !== null && stops.includes(at)
  return {
    on,
    next: on ? (stops.find((n) => n > at) ?? way.test) : null,
    back: on ? (stops.filter((n) => n < at).at(-1) ?? null) : null,
    last: on && stops.at(-1) === at,
    /** Starts at the first of them, or gives null when the part has no step of its own. */
    start: (part: number[]): number | null => {
      const first = stepsOf(steps, part, at)[0]
      if (first === undefined) return null
      setWay({ test: at, part })
      return first
    },
  }
}

/** What goes to the chat when a test comes to nothing: which step it is, and what was seen. */
export function askAbout(step: AssemblyStep, line: [string, string], readings: number[]): string {
  const felt = readings.slice(-20)
  const [low, high] = [Math.min(...felt).toFixed(1), Math.max(...felt).toFixed(1)]
  const volts = felt.length ? ` It read ${low === high ? low : `${low} to ${high}`} V.` : ""
  const wires = step.check?.part?.length ? ` It hangs on wire${step.check.part.length > 1 ? "s" : ""} ${step.check.part.join(", ")}.` : ""
  return `I’m at “${step.text}” and it doesn’t work. The test says: “${line.filter(Boolean).join(" ")}”${volts}${wires} What can it be?`
}

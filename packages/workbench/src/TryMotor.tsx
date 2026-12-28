import { Button } from "@nurb/ui"
import { useState, type Ref } from "react"
import { curly } from "./board"
import { stillBusy, testWire, turnServo, type Motor, type WireTest } from "./api"

export interface Trying {
  /** It can run, it runs, or somebody has to say what they heard: only a person can. */
  phase: "ready" | "running" | "asked"
  /** What to say large, and what below it. */
  line: [string, string]
  run: () => void
  /** Why it could not run, in the words of the board. */
  refused?: string
  /** The wires a servo's "no" is about. */
  wires?: number[]
  /** Back to the start, for another try. */
  again: () => void
}

/** Runs a motor for half a second or turns a servo, and asks whether it did. Nothing runs before somebody presses. */
export function useMotor(projectId: string, motor: Motor | undefined): Trying | null {
  const key = motor ? `${projectId}:${motor.servo ?? motor.wire}` : ""
  const [now, setNow] = useState<{ key: string; phase: Trying["phase"]; said: string | null; wires?: number[]; busy?: boolean }>({ key, phase: "ready", said: null })
  if (!motor) return null
  // Another motor starts from the beginning, also when the answer about the last one comes late.
  const { phase, said, wires, busy } = now.key === key ? now : { phase: "ready" as const, said: null, wires: undefined, busy: false }
  const settle = (next: Trying["phase"], said: string | null, wires?: number[], busy?: boolean) => setNow((was) => (was.key === key ? { key, phase: next, said, wires, busy } : was))
  return {
    phase,
    wires,
    refused: phase === "ready" && said && !busy ? said : undefined,
    line: phase === "asked" ? motor.states.ran : said ? [motor.states.ready[0], said] : motor.states.ready,
    run: () => {
      setNow({ key, phase: "running", said: null })
      const run: Promise<WireTest & { wires?: number[] }> = motor.servo ? turnServo(projectId, motor.servo) : testWire(projectId, motor.wire, "nudge")
      run.then(
        ({ wires }) => settle("asked", null, wires),
        (failure) => settle("ready", failure instanceof Error ? curly(failure.message) : "The board did not answer.", undefined, stillBusy(failure))
      )
    },
    again: () => setNow({ key, phase: "ready", said: null }),
  }
}

/** The button at the right of the foot: run it, and then "Yes, it hums". */
export function MotorButton({ ref, trying, motor, onHums }: { ref?: Ref<HTMLButtonElement>; trying: Trying; motor: Motor; onHums: () => void }) {
  if (trying.phase === "asked") return <Button ref={ref} variant="ink" size="md" onClick={onHums}>{motor.servo ? "Yes, it turned" : "Yes, it hums"}</Button>
  return <Button ref={ref} variant="accent" size="md" disabled={trying.phase === "running"} onClick={trying.run}>{motor.run}</Button>
}

/** The one at the left while the question stands. */
export function SilentButton({ trying, onSilent }: { trying: Trying; onSilent: () => void }) {
  return (
    <Button
      size="md"
      onClick={() => {
        trying.again()
        onSilent()
      }}
    >
      No, nothing
    </Button>
  )
}

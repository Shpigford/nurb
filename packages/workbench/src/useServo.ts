import { useEffect, useRef, useState } from "react"
import { fetchBoard, letGoServo, turnServo, type AssemblyStep, type BoardState, type WireCheck } from "./api"

const ASK = 1500

/** The step that turns a servo, as `useWireCheck` takes it. */
export const TURN: WireCheck = {
  test: "turn",
  looks: [],
  states: {
    no_board: ["Plug in the USB cable.", "nurb sees the board by itself."],
    ready: ["Is nothing on the shaft yet?", "It turns as soon as you press the button."],
    ran: ["Did it turn?", "nurb holds it there now. Leave the USB cable in."],
  },
}

/** The servo that has to stay where it was turned to at this step: from the step that turned it to the one where USB comes out. */
export function heldAt(steps: AssemblyStep[], at: number): string | null {
  for (let n = Math.min(at, steps.length - 1); n >= 0; n--) {
    if (steps[n].check?.test === "unplug") return null
    if (steps[n].turn) return steps[n].turn!.device
  }
  return null
}

export interface LetGo {
  line: [string, string]
  /** Turns it once more, when its board is there. */
  again?: () => void
}

/**
 * Holds a servo through the steps where its arm goes on, and lets go after them. Returns what to say when it isn't held any
 * more, because the cable came out or nurb was closed: its shaft can have turned, and nobody would see it.
 */
export function useServo(servo: string | null, turning: boolean, projectId: string): LetGo | null {
  const [board, setBoard] = useState<BoardState | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<string | null>(null)
  useEffect(() => {
    if (!servo) return
    return () => void letGoServo(projectId).catch(() => {})
  }, [servo, projectId])
  const asks = servo !== null && !turning
  const round = useRef(0)
  useEffect(() => {
    if (!asks) return
    let live = true
    setBoard(null)
    setWrong(null)
    const ask = () => {
      const mine = round.current
      // An answer from before it was turned again would say that it isn't held.
      fetchBoard(projectId).then((now) => live && mine === round.current && setBoard(now.board), () => {})
    }
    ask()
    const timer = setInterval(ask, ASK)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [asks, servo, projectId])
  if (!asks || !board || board.holds === servo || (board.state === "working" && !busy) || board.state === "busy") return null
  if (["no_board", "other_board", "two_boards", "which"].includes(board.state))
    return { line: ["The servo isn’t held any more.", "Its shaft can turn now. Plug in the USB cable, and nurb can turn it to its place again."] }
  if (busy) return { line: ["Turning the servo…", "Keep your fingers off it."] }
  const again = async () => {
    setBusy(true)
    setWrong(null)
    round.current++
    try {
      await turnServo(projectId, servo)
      setBoard({ ...board, holds: servo })
    } catch (failure) {
      setWrong(failure instanceof Error ? failure.message : "The board did not answer.")
    }
    round.current++
    setBusy(false)
  }
  return { line: ["The servo isn’t held any more.", wrong ?? "Its shaft can have turned. Let nurb turn it to its place again, and keep your fingers off it."], again: () => void again() }
}

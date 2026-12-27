import { useEffect, useRef, useState } from "react"
import { fetchBoard, restBoard, testWire, type BoardState, type WireCheck } from "./api"

/** How often to ask for the board, and how long until somebody without one can go on. */
const ASK = 1500
const PATIENT = 20_000
/** Between two readings of a sensor, and how long air and water may feel the same. */
const BREATH = 300
const SAME = 60_000
const AWAY: BoardState["state"][] = ["no_board", "other_board", "two_boards"]

export interface Checking {
  /** Which of the step's pictures to show. */
  look: number
  line: [string, string]
  /** What the sensor read, oldest first. */
  readings: number[]
  /** It felt the difference, or a person heard it, or the cable is out: the next step may come. */
  done: boolean
  /** Nobody is trapped: without a board to be seen, they go on after a while. */
  skip: boolean
  /** A fault with wires to look at. */
  fault: boolean
  /** A motor: it can run now, it runs, or somebody has to say what they heard. */
  motor: "ready" | "running" | "asked" | null
  run: () => void
  heard: () => void
}

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** What the board on the desk says to a step that checks something, for as long as the step is open. */
export function useWireCheck(check: WireCheck | undefined, projectId: string): Checking | null {
  const [board, setBoard] = useState<BoardState | null>(null)
  const [found, setFound] = useState<string | null>(null)
  const [said, setSaid] = useState<string | null>(null)
  const [readings, setReadings] = useState<number[]>([])
  const [motor, setMotor] = useState<"running" | "asked" | null>(null)
  const [late, setLate] = useState(false)
  const key = check ? `${check.test}:${check.wire ?? ""}` : ""
  const [was, setWas] = useState(key)
  if (was !== key) {
    // Another step: nothing of the last one is shown for a moment.
    setWas(key)
    setBoard(null)
    setFound(null)
    setSaid(null)
    setReadings([])
    setMotor(null)
    setLate(false)
  }
  const here = board !== null && !AWAY.includes(board.state)
  const tested = useRef(false)

  // Asking also keeps the engine looking for the board.
  useEffect(() => {
    if (!key) return
    let live = true
    const controller = new AbortController()
    void (async () => {
      while (live) {
        await fetchBoard(projectId, controller.signal).then((now) => live && setBoard(now.board), () => {})
        await pause(ASK)
      }
    })()
    return () => {
      live = false
      controller.abort()
      if (tested.current) restBoard(projectId).catch(() => {})
      tested.current = false
    }
  }, [key, projectId])

  const waiting = check?.test === "unplug" ? here : !here
  useEffect(() => {
    setLate(false)
    if (!key || !waiting) return
    const timer = setTimeout(() => setLate(true), PATIENT)
    return () => clearTimeout(timer)
  }, [key, waiting])

  const wire = check?.wire
  const reads = check?.test === "feel" || check?.test === "pressed"
  useEffect(() => {
    if (!reads || !here || wire === undefined) return
    let live = true
    let since = 0
    let felt = 0
    void (async () => {
      while (live) {
        try {
          tested.current = true
          const now = await testWire(projectId, wire, since ? "changed" : "first")
          if (!live) return
          setSaid(null)
          if (now.volts) setReadings((all) => [...all.slice(-79), now.volts!.middle])
          if (now.test === "pressed") {
            if (now.why === "works") return setFound("works")
            setSaid(now.says)
          } else if (now.why === "zero" || now.why === "plus" || now.why === "jumps" || now.why === "nothing") {
            setFound(now.why === "nothing" ? "zero" : now.why)
            since = felt = 0
          } else if (!since) {
            since = Date.now()
            setFound("first")
          } else if (now.why === "works") {
            // Twice, because a splash is no answer.
            if (++felt > 1) return setFound("works")
          } else {
            felt = 0
            setFound(Date.now() - since > SAME ? "same" : "first")
          }
        } catch (failure) {
          if (!live) return
          setSaid(failure instanceof Error ? failure.message : "The board did not answer.")
          await pause(ASK)
        }
        await pause(BREATH)
      }
    })()
    return () => {
      live = false
    }
  }, [reads, here, wire, projectId, key])

  if (!check) return null
  const { states, looks } = check
  const at = (look: (typeof looks)[number]) => Math.max(0, looks.indexOf(look))
  const common = { readings, skip: false, fault: false, motor: null, run: () => {}, heard: () => {} }
  if (check.test === "unplug") {
    const out = board !== null && !here
    return { ...common, look: at(out ? "out" : "in"), line: out ? states.out : late ? states.waited : states.in, done: out || late }
  }
  const away: [string, string] = [states.no_board[0], late && board ? board.says : states.no_board[1]]
  if (check.test === "nudge") {
    const run = () => {
      setMotor("running")
      setSaid(null)
      tested.current = true
      testWire(projectId, wire!).then(
        () => setMotor("asked"),
        (failure) => {
          setMotor(null)
          setSaid(failure instanceof Error ? failure.message : "The board did not answer.")
        }
      )
    }
    const line: [string, string] = motor === "asked" ? states.ran : !here ? away : said ? [states.ready[0], said] : states.ready
    return { ...common, look: at("in"), line, done: false, skip: !here && late, motor: motor ?? (here ? "ready" : null), run, heard: () => setMotor(null) }
  }
  if (found === "works") return { ...common, look: at("water") || at("in"), line: states.works, done: true }
  if (!here) return { ...common, look: at("out"), line: away, done: false, skip: late }
  const line = (found && states[found]) || (check.test === "pressed" ? states.ready : [board.says, ""] as [string, string])
  return { ...common, look: at("in"), line: said ? [line[0], said] : line, done: false, fault: found === "zero" || found === "plus" }
}

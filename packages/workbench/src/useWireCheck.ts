import { useEffect, useRef, useState } from "react"
import { fetchBoard, restBoard, stillBusy, testWire, updateBoard, type BoardState, type WireCheck } from "./api"
import { codeScreen } from "./board"

/** How often to ask for the board, and how long until somebody without one can go on. */
const ASK = 1500
const PATIENT = 20_000
/** Between two readings of a sensor, and how long air and water may feel the same. */
const BREATH = 300
const SAME = 60_000
/** Readings on the line: about half a minute of them. */
const MOST = 300
const AWAY: BoardState["state"][] = ["no_board", "other_board", "two_boards"]
/** A new board answers nothing before it has its update. */
const NEW: BoardState["state"][] = ["needs_python", "old_python"]

export interface Checking {
  /** Which of the step's pictures to show. */
  look: number
  line: [string, string]
  /** What the sensor read, oldest first. */
  readings: number[]
  /** It felt the difference, or a person heard it, or the cable is out: the next step may come. */
  done: boolean
  /** Nobody is trapped: without a board to be seen, or when a test comes to nothing, there are ways on. */
  stuck: boolean
  /** A fault with wires to look at. */
  fault: boolean
  /** The board is there, so a motor can run. */
  here: boolean
  /** Gives a new board what it needs before it can be asked anything. */
  update?: () => void
}

/** The engine writes plain apostrophes. */
const curly = (text: string) => text.replace(/(\p{L})'(\p{L})/gu, "$1’$2")
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** What the board on the desk says to a step that checks something, for as long as the step is open. */
export function useWireCheck(check: WireCheck | undefined, projectId: string): Checking | null {
  const [board, setBoard] = useState<BoardState | null>(null)
  const [found, setFound] = useState<string | null>(null)
  const [said, setSaid] = useState<string | null>(null)
  const [readings, setReadings] = useState<number[]>([])
  const [late, setLate] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [refused, setRefused] = useState<string | null>(null)
  const key = check ? `${check.test}:${check.wire ?? ""}` : ""
  const [was, setWas] = useState(key)
  if (was !== key) {
    // Another step: nothing of the last one is shown for a moment.
    setWas(key)
    setBoard(null)
    setFound(null)
    setSaid(null)
    setReadings([])
    setLate(false)
    setRefused(null)
  }
  // Of a board behind a USB chip nurb knows that it is out when it saw the cable go. Before somebody showed which one it is, it can't tell.
  const plugged = board !== null && !AWAY.includes(board.state) && (board.state !== "which" || (check?.test === "unplug" && board.step !== "push"))
  const fresh = check?.test !== "unplug" && (updating || (board !== null && NEW.includes(board.state)))
  const here = plugged && !fresh
  const tested = useRef(false)

  // Asking also keeps the engine looking for the board.
  useEffect(() => {
    if (!key) return
    let live = true
    void (async () => {
      while (live) {
        await fetchBoard(projectId).then((now) => live && setBoard(now.board), () => {})
        await pause(ASK)
      }
    })()
    return () => {
      live = false
      if (tested.current) restBoard(projectId).catch(() => {})
      tested.current = false
    }
  }, [key, projectId])

  const waiting = check?.test === "unplug" ? here : !plugged && !fresh && board?.state !== "which"
  useEffect(() => {
    setLate(false)
    if (!key || !waiting) return
    const timer = setTimeout(() => setLate(true), PATIENT)
    return () => clearTimeout(timer)
  }, [key, waiting])

  const wire = check?.wire
  // What it felt stays true when the cable comes out.
  const reads = (check?.test === "feel" || check?.test === "pressed") && found !== "works"
  useEffect(() => {
    if (!reads || !here || wire === undefined) return
    let live = true
    let since = 0
    let jumps = 0
    setReadings([])
    void (async () => {
      while (live) {
        try {
          tested.current = true
          const now = await testWire(projectId, wire, check!.test === "pressed" ? "pressed" : "feel", since ? "changed" : "first")
          if (!live) return
          setSaid(null)
          if (now.readings) setReadings((all) => [...all, ...now.readings!].slice(-MOST))
          if (now.test === "pressed") {
            if (now.why === "works") return setFound("works")
            setSaid(curly(now.says))
          } else if (now.why === "jumps") {
            // One jump is the hand that dips it. What it felt in air stays what it is compared with.
            if (++jumps > 1) setFound("jumps")
          } else if (now.why === "zero" || now.why === "plus" || now.why === "nothing") {
            jumps = 0
            setFound(now.why === "nothing" ? "zero" : now.why)
          } else if (!since) {
            since = Date.now()
            jumps = 0
            setFound("first")
          } else if (now.why === "works") {
            // Two seconds of readings are behind it, so a splash is no answer.
            return setFound("works")
          } else {
            jumps = 0
            setFound(Date.now() - since > SAME ? "same" : "first")
          }
        } catch (failure) {
          if (!live) return
          if (!stillBusy(failure)) setSaid(failure instanceof Error ? curly(failure.message) : "The board did not answer.")
          await pause(ASK)
        }
        await pause(BREATH)
      }
    })()
    return () => {
      live = false
    }
  }, [reads, here, wire, projectId, key])

  const update = async () => {
    setUpdating(true)
    setRefused(null)
    try {
      await updateBoard(projectId)
    } catch (failure) {
      setRefused(failure instanceof Error ? failure.message : "The update didn’t work.")
    }
    // What the page last heard is from before the update.
    await fetchBoard(projectId).then((now) => setBoard(now.board), () => {})
    setUpdating(false)
  }

  if (!check) return null
  const { states, looks } = check
  const at = (look: (typeof looks)[number]) => Math.max(0, looks.indexOf(look))
  const common = { readings, stuck: false, fault: false, here }
  if (check.test === "unplug") {
    const out = board !== null && !here
    return { ...common, look: at(out ? "out" : "in"), line: out ? states.out : late ? states.waited : states.in, done: out || late }
  }
  if (fresh) {
    const { big, small } = codeScreen(board, updating)
    const line: [string, string] = refused && !updating ? ["The update didn’t work.", curly(refused)] : [big, small]
    return { ...common, look: at("in"), line, done: false, stuck: refused !== null && !updating, ...(updating ? {} : { update: () => void update() }) }
  }
  const away: [string, string] = [states.no_board[0], late && board ? curly(board.says) : states.no_board[1]]
  if (check.test === "nudge" || check.test === "turn") {
    // A program that a motor test stopped has to start again too. A servo stays held: see `useServo`.
    if (here && check.test === "nudge") tested.current = true
    return { ...common, look: at("in"), line: here ? states.ready : away, done: false, stuck: !here && late }
  }
  if (found === "works") return { ...common, look: at("water") || at("in"), line: states.works, done: true }
  if (!here) return { ...common, look: at("out"), line: away, done: false, stuck: late }
  const line = (found && states[found]) || (check.test === "pressed" ? states.ready : [board.says, ""] as [string, string])
  return { ...common, look: at("in"), line: said ? [line[0], said] : line, done: false, stuck: said !== null || (found !== null && found !== "first"), fault: found === "zero" || found === "plus" }
}

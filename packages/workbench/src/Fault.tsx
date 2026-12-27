import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@nurb/ui"
import { restBoard, testWire, type Circuit, type LooseWires, type Part } from "./api"
import { causes, type Desk } from "./board"
import LooseWire from "./LooseWire"

/** Volts. A sensor that gives less feels nothing. */
const FEELS = 0.5

/**
 * One thing to look at, and then whether it helped. nurb feels a sensor by itself as soon as the board is back. Only a
 * motor has to be heard, so there it asks. A second try looks somewhere else, and after the last one the chat goes on.
 */
export default function Fault({ part, projectId, circuit, desk, wires, onWires, onLook, onClose, onAsk }: {
  part: Part
  projectId: string
  circuit: Circuit
  desk: Desk
  /** The wires somebody came for. */
  wires: number[]
  onWires?: (wires: LooseWires["wires"]) => void
  /** The wires that are looked at now. */
  onLook?: (wires: number[]) => void
  onClose: () => void
  onAsk?: (text: string) => void
}) {
  const { looks, test, motor } = useMemo(() => causes(circuit, desk.tests, wires), [circuit, desk.tests, wires.join()])
  const [at, setAt] = useState(0)
  const [state, setState] = useState<"look" | "trying" | "asked" | "works">("look")
  const [said, setSaid] = useState<string | null>(null)
  const { board } = desk
  const away = ["no_board", "other_board", "two_boards"].includes(board.state)
  const look = looks[Math.min(at, looks.length - 1)]
  const lost = at >= looks.length
  useEffect(() => onLook?.(look), [look.join()])

  // A test stops the board's own program, which goes on when the person leaves.
  const tested = useRef(false)
  useEffect(() => () => void (tested.current && restBoard(projectId).catch(() => {})), [projectId])

  const next = () => {
    setAt((n) => n + 1)
    setState("look")
  }
  const run = async () => {
    if (test === null) return
    setState("trying")
    setSaid(null)
    tested.current = true
    try {
      const found = await testWire(projectId, test, desk.tests[test].test)
      if (motor) return setState("asked")
      const silent = found.why === "zero" || found.why === "nothing" || (found.volts?.middle ?? 1) < FEELS
      if (!silent && (found.why === null || found.why === "works")) return setState("works")
      // Its volts are for the chat. That it is still silent is what somebody has to know.
      setSaid(silent ? "Still nothing." : found.says)
      next()
    } catch (failure) {
      setSaid(failure instanceof Error ? failure.message : "The board did not answer.")
      setState("look")
    }
  }
  const latest = useRef(run)
  latest.current = run

  // The cable comes out to look at a wire. Once it is back, a sensor needs nobody to press anything.
  const out = useRef(false)
  useEffect(() => {
    if (away) out.current = true
    else if (out.current && board.state !== "no_drive" && board.state !== "working") {
      out.current = false
      if (!motor) void latest.current()
    }
  }, [away, board.state, motor])

  const doing =
    state === "works" ? (motor ? "It runs again." : "nurb feels it again.")
    : state === "asked" ? "It ran for half a second. Did it hum?"
    : state === "trying" ? (motor ? "Listen." : "Feeling…")
    : lost ? (motor ? "It isn’t the wires you looked at." : said ?? "Still nothing.")
    : away ? (motor ? "Plug the cable in again to try it." : "Plug the cable in again. nurb feels by itself.")
    : at > 0 ? (motor ? "So look here next." : `${said ?? "Still nothing."} So look here next.`)
    : said ?? "Looking for the fault"
  const thing = circuit.devices.find((d) => circuit.joins.find(({ n }) => n === wires[0])?.pairs.some(([a]) => a.startsWith(`${d.called}.`)))?.name.split(/[,(]/)[0].trim().toLowerCase() ?? "it"
  return (
    <LooseWire part={part} wires={look} onWires={onWires}>
      {state === "asked" ? <Button size="md" onClick={next}>No, nothing</Button> : <Button size="md" className="min-w-20" onClick={onClose}>Close</Button>}
      <span role="status" className="text-label min-w-0 flex-1 px-4 text-center font-normal text-balance text-muted">{doing}</span>
      {state === "works" ? <Button variant="ink" size="md" className="min-w-20" onClick={onClose}>Done</Button>
        : state === "asked" ? <Button variant="ink" size="md" onClick={() => setState("works")}>Yes, it hums</Button>
        : lost ? onAsk ? <Button size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(`The ${thing} still doesn’t work. I looked at wires ${looks.flat().join(", ")} and plugged it in again. What else can it be?`)}>Ask in the chat</Button> : <span className="w-20" />
        : test === null ? <span className="w-20" />
        : <Button variant="ink" size="md" disabled={away || state === "trying"} onClick={() => void run()}>{motor ? "Try the pump" : "Feel again"}</Button>}
    </LooseWire>
  )
}

import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@nurb/ui"
import type { BoardState, WatchStep } from "./api"
import { codeScreen, type Desk } from "./board"
import { useMotor } from "./TryMotor"

/** How long the water still runs in the picture once the board has gone quiet: a drink takes two seconds, and nobody should miss it. */
const RUNS_ON = 5000

export interface DrinkWords {
  big: string
  small: string
  /** The water runs in the picture. */
  runs?: boolean
  /** It doesn't drink right now, and somebody can run the pump to see the water. After that the board starts anew, and so does its wait. */
  offers?: boolean
}

const number = (text: string | undefined) => (text === undefined || !Number.isFinite(Number(text)) ? null : Number(text))

/** What the step with the first drink says. `drank` is that one came since the page did, and `now` is in seconds. */
export function drinkWords(board: BoardState | null, { drank, now, again, ran = 0 }: { drank: boolean; now: number; again?: string; /** When somebody ran the pump. The board starts anew after that, and says so a little later. */ ran?: number }): DrinkWords {
  const state = board?.values?.state ?? ""
  const was = board?.story?.happened.some(({ is, first }) => is === "drink" && first) ? "That was its very first drink." : "That was a drink."
  // The board knows that the pump ran, and only the person sees the water.
  const works = "Did water come out of the tube? Then it works."
  if (!board || !["running", "starting", "newer_here", "changed_there"].includes(board.state)) {
    if (drank) return { big: was, small: `${works} From now on it looks after itself.` }
    if (board?.state !== "no_board") return codeScreen(board)
    return { big: `Plug the ${board.board ?? "board"} into this computer.`, small: `${board.waited ? "nurb doesn’t see it yet. " : ""}You can also go on: it drinks without a computer too.` }
  }
  const name = board.board ?? "board"
  if (state === "drinking") return { big: "It’s drinking!", small: "Listen for the hum, and watch the end of the tube.", runs: true }
  if (drank) return { big: was, small: `${works} Now the water spreads, and then it feels the soil again.` }
  if (!state) return { big: `The ${name} is waking up.`, small: "That can take ten seconds." }
  if (state === "thirsty") {
    const woke = board.story?.happened.filter(({ is }) => is === "woke").at(-1)?.at ?? board.story?.since ?? undefined
    const wait = number(board.values?.wait)
    const left = woke !== undefined && wait !== null ? Math.ceil((Math.max(woke, ran) + wait - now) / 60) : 0
    return { big: "It’s thirsty.", small: left > 0 ? `It never waters right after it wakes up. The first drink comes within about ${left} minute${left === 1 ? "" : "s"}.` : "The first drink comes any moment now.", offers: true }
  }
  if (state === "happy") return { big: "The soil is moist, so it isn’t thirsty.", small: "It drinks by itself when the soil gets dry. You can let the water run for a moment now, to see it.", offers: true }
  if (state.includes("glass")) return { big: "It stopped. Is the glass empty?", small: again ?? "Fill it, and ask in the chat how to start it again." }
  if (state.includes("wire")) return { big: "It doesn’t hear the sensor.", small: "One of the sensor’s wires is probably loose." }
  if (state.includes("soil")) return { big: "The sensor feels air.", small: "Push it into the soil, up to its line." }
  if (state.startsWith("learning")) return { big: "It wants to learn first.", small: codeScreen(board).small }
  if (state.includes("today")) return { big: "It had enough for today.", small: "It goes on tomorrow." }
  return { big: `The ${name} is awake.`, small: "It drinks when the soil is dry." }
}

/** Water that runs through the tube of the picture under it. */
function Water({ flow }: { flow: NonNullable<WatchStep["flow"]> }) {
  const still = useReducedMotion() === true
  return (
    <svg viewBox={`0 0 ${flow.width} ${flow.height}`} className="pointer-events-none absolute inset-0 size-full" data-testid="water" aria-hidden>
      <path d={flow.d} fill="none" stroke="#58b4f0" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <motion.path d={flow.d} fill="none" stroke="#d6eeff" strokeWidth={4} strokeLinecap="round" strokeDasharray="14 34" animate={still ? undefined : { strokeDashoffset: [0, -48] }} transition={{ duration: 0.5, ease: "linear", repeat: Infinity }} />
    </svg>
  )
}

/** The step where somebody sees the first drink, as the board tells it. It holds nobody up: Next is there all the time. */
export default function FirstDrink({ desk, watch, projectId, picture }: { desk: Desk | null; watch: WatchStep; projectId: string; picture: ReactNode }) {
  const board = desk?.board ?? null
  const [now, setNow] = useState(() => Date.now() / 1000)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() / 1000), 5000)
    return () => clearInterval(timer)
  }, [])
  // The board counts its drinks itself, and what it had when the page first heard it isn't news.
  const count = number(board?.values?.drinks)
  const had = useRef(count)
  had.current ??= count
  const drank = count !== null && had.current !== null && count > had.current
  const motor = useMotor(projectId, { wire: watch.wire, run: watch.run, states: { ready: ["", ""], ran: ["", ""] } })!
  const [ran, setRan] = useState(0)
  useEffect(() => {
    if (motor.phase !== "asked") return
    setRan(Date.now() / 1000)
    setNow(Date.now() / 1000)
  }, [motor.phase])
  const said = drinkWords(board, { drank, now, again: watch.again, ran })
  const wet = !!said.runs || motor.phase === "running"
  const [runs, setRuns] = useState(wet)
  useEffect(() => {
    if (wet) return setRuns(true)
    const timer = setTimeout(() => setRuns(false), RUNS_ON)
    return () => clearTimeout(timer)
  }, [wet])
  const asked = motor.phase === "asked" && !said.runs && !drank
  const [big, small] = motor.phase === "running" ? ["Here it comes.", "Watch the end of the tube."] : asked ? ["Did water come out?", `If not, the tube was still filling. Run the pump once more. ${board?.values?.state === "thirsty" ? said.small : ""}`.trim()] : [said.big, motor.line[1] || said.small]
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-[160px] flex-1">
        {picture}
        {runs && watch.flow ? <Water flow={watch.flow} /> : null}
      </div>
      <div role="status" className="flex min-h-[84px] shrink-0 flex-col items-center gap-1 pt-3 text-center">
        <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{big}</p>
        <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty whitespace-pre-line text-ink-soft">{small}</p>
      </div>
      <div className="flex h-9 shrink-0 justify-center">
        {said.offers || motor.phase === "running" || asked ? <Button size="md" disabled={motor.phase === "running"} onClick={motor.run}>{asked ? "Once more" : watch.run}</Button> : null}
      </div>
    </div>
  )
}

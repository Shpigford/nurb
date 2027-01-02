import clsx from "clsx"
import { useEffect, useState, type CSSProperties, type ReactNode, type Ref } from "react"
import { Button, Icon, useIsDark } from "@nurb/ui"
import { sawWheel, testOnBoard, type BoardState, type Circuit, type FirstMark, type FirstTurn, type WireGroup } from "./api"
import type { ShownStep } from "./closing"
import CodeStep, { CodeButton } from "./CodeStep"
import { curly, type Desk } from "./board"
import { Laptop } from "./DeskPicture"
import { edgeOn } from "./WireList"

/** Where somebody is inside one of the four steps. A question is one for each motor, in the order the test turns them. */
type At =
  | { is: "stand" | "off" | "cable" | "out" | "on" | "press" | "head" | "moves" | "nothing" | "floor" | "slow" | "full" }
  | { is: "turn"; n: number; /** The other wheel turned, so this question is about that one. */ other?: boolean }
  | { is: "still"; /** What didn't turn, by its name in the design. */ what: "head" | "batteries" | number }

const HERE: BoardState["state"][] = ["ready", "other_project", "other_design", "newer_here", "changed_there", "starting", "running", "stopped", "testing"]
const HAS_IT: BoardState["state"][] = ["starting", "running"]
const say = (motor: string) => motor.replace(/_/g, " ")

/** Whether the board has what this step puts on it. */
export const hasIt = (is: "wheels" | "code", board: BoardState | undefined) => !!board && !board.trouble && (is === "wheels" ? board.state === "testing" : HAS_IT.includes(board.state))

/** Where a step begins, as the board and the answers are when somebody comes to it. */
export function begins(is: NonNullable<ShownStep["first"]>["is"], board: BoardState | undefined): At {
  if (is === "stand") return { is: "stand" }
  if (is === "drive") return { is: "floor" }
  if (hasIt(is, board)) return { is: "out" }
  if (is === "wheels" && board?.first?.passed) return { is: "moves" }
  return { is: "off" }
}

/** The wheel a question is about: the one the test drives, the other one after "The other wheel turned", and at last the one that is left. */
export function asked(turns: FirstTurn[], n: number, other = false): string {
  const seen = turns.slice(0, n).map(({ wheel }) => wheel)
  const left = turns.map(({ motor }) => motor).filter((motor) => !seen.includes(motor))
  const own = left.includes(turns[n].motor) ? turns[n].motor : left[0]
  return other ? (left.find((motor) => motor !== own) ?? own) : own
}

/** What nurb does about the answers, in the words of the last screen of the test. */
export function whatNurbDoes(turns: FirstTurn[]): string {
  const back = turns.filter(({ forward }) => forward === false).map(({ wheel }) => say(wheel!))
  const swapped = turns.some(({ motor, wheel }) => wheel !== undefined && wheel !== motor)
  if (!back.length && !swapped) return "Both wheels go forward."
  const turned = back.length > 1 ? "Both wheels ran backward, so nurb turns them round in the code." : back.length ? `The ${back[0]} wheel ran backward, so nurb turns it round in the code.` : ""
  return [swapped ? "Left and right were swapped, so nurb swaps them in the code." : "", turned, "You don’t have to move a wire."].filter(Boolean).join(" ")
}

const box = ({ width, height }: FirstMark) => `0 0 ${width} ${height}`

/** A word with a line to a place on the picture. */
function Pointer({ mark, to, says, side }: { mark: FirstMark; to?: [number, number]; says: string; side: "left" | "right" }) {
  if (!to) return null
  const k = mark.width / 1200
  const way = side === "right" ? 1 : -1
  const end = [Math.min(Math.max(to[0] + way * 290 * k, 190 * k), mark.width - 190 * k), Math.max(to[1] - 120 * k, 40 * k)]
  return (
    <g>
      <path d={`M${to[0]} ${to[1]}L${end[0]} ${end[1]}`} stroke="var(--color-ground)" strokeWidth={9 * k} />
      <path d={`M${to[0]} ${to[1]}L${end[0]} ${end[1]}`} stroke="var(--color-ink)" strokeWidth={3.5 * k} />
      <circle cx={to[0]} cy={to[1]} r={9 * k} fill="var(--color-ink)" stroke="var(--color-ground)" strokeWidth={4 * k} />
      <text x={end[0] + way * 14 * k} y={end[1] + 11 * k} textAnchor={side === "right" ? "start" : "end"} style={{ "--k": k } as CSSProperties} className="fill-ink text-[length:calc(36px*var(--k))] font-semibold [@media(max-height:760px)]:text-[length:calc(56px*var(--k))]">{says}</text>
    </g>
  )
}

/** Over the wheel and round it, the way it turned. */
function Arrow({ points, k }: { points: [number, number][]; k: number }) {
  const [tip, before] = [points.at(-1)!, points.at(-4)!]
  const long = Math.hypot(tip[0] - before[0], tip[1] - before[1]) || 1
  const [ux, uy] = [(tip[0] - before[0]) / long, (tip[1] - before[1]) / long]
  const [size, half] = [66 * k, 40 * k]
  const base = [tip[0] - ux * size * 0.2, tip[1] - uy * size * 0.2]
  const head = `M${base[0] + ux * size} ${base[1] + uy * size}L${base[0] - uy * half} ${base[1] + ux * half}L${base[0] + uy * half} ${base[1] - ux * half}Z`
  const line = `M${points.map(([x, y]) => `${x} ${y}`).join("L")}`
  return (
    <g strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d={line} stroke="var(--color-ground)" strokeWidth={34 * k} />
      <path d={head} stroke="var(--color-ground)" strokeWidth={18 * k} />
      <path d={line} stroke="var(--color-ink)" strokeWidth={17 * k} />
      <path d={head} fill="var(--color-ink)" />
    </g>
  )
}

type Mood = "asleep" | "awake" | "happy"

/** Its eyes, on the screen that the design has for a face. They are a drawing: nurb doesn't know what the real one shows. */
function Eyes({ mark, mood }: { mark: FirstMark; mood: Mood }) {
  if (!mark.face) return null
  const [[x, y], [rx, ry], [bx, by]] = mark.face
  // The screen as a sheet 100 wide, laid onto the picture the way the robot stands there.
  const [w, h] = [Math.hypot(rx - x, ry - y), Math.hypot(bx - x, by - y)]
  const high = w ? (100 * h) / w : 0
  if (high < 20 || high > 400) return null
  const size = Math.min(17, high * 0.3)
  const eye = (at: number) => {
    const middle = high / 2
    if (mood === "awake") return <g key={at}><circle cx={at} cy={middle} r={size} fill="#fff" /><circle cx={at} cy={middle} r={size * 0.44} fill="#0a0c0f" /></g>
    const down = mood === "asleep"
    return <path key={at} d={`M${at - size} ${middle}A${size} ${size * (down ? 0.7 : 0.95)} 0 0 ${down ? 0 : 1} ${at + size} ${middle}`} fill="none" stroke="#fff" strokeWidth={size * 0.4} strokeLinecap="round" />
  }
  return (
    <g data-testid="eyes" data-mood={mood} transform={`matrix(${(rx - x) / 100} ${(ry - y) / 100} ${(bx - x) / high} ${(by - y) / high} ${x} ${y})`}>
      <rect width={100} height={high} fill="#0a0c0f" />
      {[27, 73].map(eye)}
    </g>
  )
}

/** This computer and its cable, up to the socket on the picture. */
function Cable({ mark, moves }: { mark: FirstMark; moves: "in" | "out" | "still" }) {
  const dark = useIsDark()
  const k = mark.width / 1200
  if (!mark.usb) return null
  const plug = moves === "in" && !mark.behind ? [mark.usb[0] - 90 * k, mark.usb[1] - 10 * k] : mark.usb
  const [x, y] = [70 * k, mark.height - 250 * k]
  const from = [x + 220 * k, y + 150 * k]
  const line = "var(--color-ink)"
  const tip = mark.behind ? [plug[0] - 130 * k, plug[1] - 40 * k] : [plug[0] - 60 * k, plug[1] - 90 * k]
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${3.4 * k})`}><Laptop dark={dark} /></g>
      <path data-cable={moves} d={`M${from[0]} ${from[1]}C${from[0] + 130 * k} ${from[1]} ${plug[0] - 150 * k} ${plug[1] + 20 * k} ${plug[0]} ${plug[1]}`} fill="none" stroke={line} strokeWidth={9 * k} strokeLinecap="round" />
      {mark.behind ? null : <circle cx={plug[0]} cy={plug[1]} r={15 * k} fill={line} />}
      {moves !== "still" ? <path d={moves === "in" ? `M${tip[0]} ${tip[1]}h${70 * k}m${-24 * k} ${-20 * k}l${24 * k} ${20 * k}l${-24 * k} ${20 * k}` : `M${tip[0] + 70 * k} ${tip[1]}h${-70 * k}m${24 * k} ${-20 * k}l${-24 * k} ${20 * k}l${24 * k} ${20 * k}`} fill="none" stroke={line} strokeWidth={9 * k} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </g>
  )
}

/** The picture of a step with what is drawn over it, and what is said below. */
function Scene({ picture, mark, big, small, cable, mood, children }: { picture: ReactNode; mark?: FirstMark; big: string; small: string; /** Which way the cable goes, or that it is in. */ cable?: "in" | "out" | "still"; mood: Mood; children?: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* The computer needs its room beside the robot. */}
      <div className={clsx("relative min-h-[120px] flex-1", cable && "translate-x-[7%]")}>
        {picture}
        {mark && cable ? <svg viewBox={box(mark)} className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden><Cable mark={mark} moves={cable} /></svg> : null}
        {mark ? <svg viewBox={box(mark)} className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden><Eyes mark={mark} mood={mood} />{children}</svg> : null}
      </div>
      <div role="status" className="flex min-h-[152px] w-full shrink-0 flex-col items-center gap-1 pt-4 text-center [@media(max-height:760px)]:min-h-[104px]">
        <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{big}</p>
        <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty text-ink-soft">{small}</p>
      </div>
    </div>
  )
}

/** One of the two answers: the wheel with an arrow that way, and the word under it. */
function Answer({ picture, mark, back = false, disabled, onClick, children }: { picture: ReactNode; mark: FirstMark; back?: boolean; disabled: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="flex h-full min-w-0 flex-1 cursor-pointer flex-col overflow-hidden rounded-content border border-panel-edge text-ink hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default">
      {/* The word is the whole answer: a picture's own name in front of it would be read out first. */}
      <span aria-hidden className="relative block min-h-0 w-full flex-1 overflow-hidden bg-raised">
        {/* A step's picture has room around it for words, and here are none. */}
        <span className="absolute inset-0 block scale-[1.3]">
          {picture}
          <svg viewBox={box(mark)} className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden data-testid={back ? "backward" : "forward"}>
            <Eyes mark={mark} mood="awake" />
            <Arrow points={back ? [...mark.arrow].reverse() : mark.arrow} k={mark.width / 1200} />
          </svg>
        </span>
      </span>
      <span className="flex h-14 w-full shrink-0 items-center justify-center text-[20px] leading-7 font-semibold">{children}</span>
    </button>
  )
}

/** The wires to look at when something stayed still, each with where it goes. */
function Wires({ rows }: { rows: { name: string; to: string; color: string; edge: string }[] }) {
  const dark = useIsDark()
  return (
    <ul className="mx-auto my-auto flex w-full max-w-[464px] flex-col gap-3 py-4">
      {rows.map(({ name, to, color, edge }) => (
        <li key={`${name} ${to}`} className="flex h-[72px] shrink-0 items-center gap-5 rounded-content border border-line px-5 [@media(max-height:760px)]:h-14">
          <svg width="70" height="12" viewBox="0 0 70 12" aria-hidden className="shrink-0">
            <path d="M6 6H64" stroke={edgeOn(dark, color, edge)} strokeWidth="11" strokeLinecap="round" />
            <path d="M6 6H64" stroke={color} strokeWidth="9" strokeLinecap="round" />
          </svg>
          <span className="min-w-0 flex-1 text-[17px] leading-6 font-semibold text-ink">{name}</span>
          <span className="text-[17px] leading-6 text-ink-soft">{to}</span>
        </li>
      ))}
    </ul>
  )
}

/** The wires of one thing in the design, by the names the list beside the steps has for them. */
export function wiresOf(what: string, circuit: Circuit, wires: WireGroup[]) {
  const mine = circuit.joins.filter(({ pairs }) => pairs.some((pair) => pair.some((end) => end.split(".")[0] === what))).map(({ n }) => n)
  const rows = wires.flatMap(({ rows }) => rows).filter(({ n }) => mine.includes(n))
  return { ns: mine, rows: rows.map(({ name, to, colors, edge }) => ({ name, to, color: colors[0], edge })) }
}

/**
 * The first try of something that drives, step by step: on its stand, each wheel, its own code, and the floor. nurb sees
 * only the cable. Whether the batteries are on, or anything moved, the person says, and no screen claims to know it.
 */
export function useFirstTry({ step, desk, circuit, wires, projectId, onAsk, onShowFolder, toWheels }: {
  step: ShownStep | undefined
  desk: Desk | null
  circuit: Circuit | null
  wires: WireGroup[]
  projectId: string
  onAsk?: (text: string) => void
  onShowFolder?: (path: string) => void
  /** Goes to the step with the test. */
  toWheels: () => void
}) {
  const is = step?.first?.is
  const board = desk?.board
  const [at, setAt] = useState<At>(() => (is ? begins(is, board) : { is: "stand" }))
  const [was, setWas] = useState(is)
  const [more, setMore] = useState(false)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<string | null>(null)
  // The answers as nurb kept them just now. The board's own state says them a little later, and until then a screen would tell of the old ones.
  const [kept, setKept] = useState<FirstTurn[] | null>(null)
  if (was !== is) {
    setWas(is)
    if (is) setAt(begins(is, board))
    setMore(false)
    setWrong(null)
    setKept(null)
  }
  const go = (to: At) => {
    setAt(to)
    setMore(false)
    setWrong(null)
  }
  const away = board?.state === "no_board"
  // Something else on the desk can stay plugged in.
  const out = away || (board?.state === "other_board" && !board.bare)
  const there = (is === "wheels" || is === "code") && hasIt(is, board)
  // The two things nurb sees by itself: what it put on is there, and the cable is out.
  useEffect(() => {
    if (at.is === "cable" && there && !busy && !desk?.putting) setAt({ is: "out" })
    if (at.is === "out" && out) setAt({ is: "on" })
    if (at.is === "cable" && away && !busy) setWrong(null)
  }, [at.is, there, away, out, busy, desk?.putting])

  if (!step?.first || !circuit) return null
  const { first } = step
  const turns = kept ?? board?.first?.turns ?? []
  const named = (what: number | "head" | "batteries") => (typeof what === "number" ? turns[what]?.motor : what === "head" ? "head" : circuit.devices.find((d) => /batter/i.test(d.name) && d.pins.some(({ does }) => does === "supply"))?.called) ?? ""
  const headOf = circuit.joins.find(({ pairs }) => pairs.some(([from, to]) => [from, to].some((end) => `board.${end.split(".")[1]}` === circuit.programs[0]?.signals.head)))?.pairs.flat().map((end) => end.split(".")[0]).find((one) => one !== circuit.programs[0]?.device)
  const still = at.is === "still" ? wiresOf(at.what === "head" ? (headOf ?? "head") : named(at.what), circuit, wires) : null

  const test = async () => {
    setBusy(true)
    setWrong(null)
    setKept(null)
    // Why it didn't work comes with the state too, and this says it at once.
    await testOnBoard(projectId).catch((failure) => setWrong(failure instanceof Error ? curly(failure.message) : "That didn’t work. Try once more."))
    desk?.refresh()
    setBusy(false)
  }
  const saw = async (n: number, wheel: string, forward: boolean) => {
    setBusy(true)
    try {
      const { board: now } = await sawWheel(projectId, turns[n].motor, wheel, forward)
      setKept(now.first?.turns ?? null)
      desk?.refresh()
      go(n + 1 < turns.length ? { is: "turn", n: n + 1 } : board?.first?.head ? { is: "head" } : { is: "moves" })
    } catch (failure) {
      setWrong(failure instanceof Error ? curly(failure.message) : "nurb didn’t get that. Tap it once more.")
    }
    setBusy(false)
  }

  /** Where Back goes inside the step, or null for the step before. */
  const before = (): At | null => {
    switch (at.is) {
      case "cable": return { is: "off" }
      case "out": return null
      case "on": return null
      case "press": return { is: "on" }
      case "turn": return at.other ? { is: "turn", n: at.n } : at.n ? { is: "turn", n: at.n - 1 } : { is: "press" }
      case "head": return { is: "turn", n: turns.length - 1 }
      case "moves": return board?.first?.head ? { is: "head" } : { is: "turn", n: Math.max(turns.length - 1, 0) }
      case "nothing": return { is: "press" }
      case "still": return at.what === "batteries" ? { is: "nothing" } : at.what === "head" ? { is: "head" } : { is: "turn", n: at.what }
      case "slow": return { is: "floor" }
      case "full": return { is: "slow" }
      default: return null
    }
  }

  return {
    /** The wires this screen is about, for the list beside it. */
    looking: still?.ns,
    /** `draw` gives the n-th picture of the step. */
    show(next: () => void, button: Ref<HTMLButtonElement>, draw: (n: number) => ReactNode) {
      const mark = first.marks[0]
      const back = before()
      const ink = (label: string, onClick: () => void) => <Button ref={button} variant="ink" size="md" className="min-w-20" onClick={onClick}>{label}</Button>
      const waits = (label: string) => <Button ref={button} variant="ink" size="md" disabled>{label}</Button>
      const two = (left: ReactNode, right: ReactNode) => <span className="flex gap-2">{left}{right}</span>
      const plain = (label: string, onClick: () => void) => <Button size="md" className="min-w-20" onClick={onClick}>{label}</Button>
      const shown = (body: ReactNode, foot: ReactNode, title?: string, words = "") => ({
        body, button: foot ?? <span className="min-w-20" />,
        first: { title: title ?? step.text, more: words, bare: !!title, back: back ? <Button size="md" className="min-w-20" onClick={() => go(back)}>Back</Button> : undefined },
      })
      const scene = (big: string, small: string, over: ReactNode = null, cable?: "in" | "out" | "still") => <Scene picture={draw(0)} mark={mark} big={big} small={small} cable={cable} mood={mood}>{over}</Scene>
      const battery = (says: string) => <Pointer mark={mark} to={mark.battery} says={says} side="right" />
      const press = <Pointer mark={mark} to={mark.button} says="Press here" side="left" />
      const again = first.is === "code"
      const mood: Mood = at.is === "moves" || at.is === "full" || (again && at.is === "off") ? "happy" : at.is === "head" || at.is === "slow" ? "awake" : "asleep"

      switch (at.is) {
        case "stand":
          return shown(scene("Both wheels hang in the air.", "Turn each one by hand. It should touch nothing.", <Pointer mark={mark} to={mark.stand} says="The stand" side="right" />), ink("Next", next))
        case "off":
          if (again && board?.first && !board.first.passed) return shown(scene("Try the wheels first.", "nurb doesn’t know yet which way they turn."), ink("Show me how", toWheels))
          return shown(scene(again ? "Switch the batteries off again." : "Switch the batteries off.", again ? "The robot can stay on its stand." : [first.switch, "Use freshly charged batteries for the first drive."].filter(Boolean).join(" "), battery("Off")), ink("They’re off", () => go({ is: "cable" })))
        case "cable": {
          const working = busy || desk?.putting || board?.state === "working"
          if (!working && (!board || away)) return shown(scene(again ? "Plug in the cable, one last time." : "Now plug in the cable.", board?.waited ? "nurb doesn’t see the robot yet. Push the plug in all the way, or try another cable: some carry no data." : "The wheels stay still as long as it’s in.", null, "in"), waits("Waiting for the cable…"))
          // Copying, somebody else's code and whatever is wrong with a board look here as they do for every board.
          if (working || !board || !HERE.includes(board.state) || board.blocked || (again && board.ask) || (again && (board.last || board.trouble))) {
            // Somebody else's code isn't what goes on here, so nobody is asked about it yet.
            const now = desk && { ...desk, board: again ? desk.board : { ...desk.board, ask: undefined, hash: undefined }, putting: !!working, put: again ? desk.put : () => void test() }
            // What the pretend room said is about its own code, and this is nurb's test.
            const about = again ? circuit : { ...circuit, programs: circuit.programs.map((one) => ({ ...one, week: undefined })) }
            return shown(<CodeStep desk={now} circuit={about} projectId={projectId} onShowFolder={onShowFolder} />, <CodeButton ref={button} desk={now} circuit={circuit} onNext={() => go({ is: "out" })} onFix={onAsk} />)
          }
          const put = <Button ref={button} variant="accent" size="md" onClick={again ? desk!.put : () => void test()}>{wrong ? "Try again" : again ? "Put the code on the robot" : "Put the test on the robot"}</Button>
          return shown(scene(wrong ? "That didn’t work." : "The robot is connected.", wrong ?? (again ? "Now it gets its own code. The first drive will be slow and short." : "nurb puts a short test on it. The wheels stay still as long as the cable is in."), null, "still"), put)
        }
        case "out":
          return shown(scene("Pull the cable out.", again ? "The robot has its own code now." : "The test is on the robot now.", null, "out"), waits("Waiting until it’s out…"))
        case "on":
          return shown(scene("Switch the batteries on.", "It won’t move yet. It waits for you to press its button.", battery("On")), ink("They’re on", () => (again ? next() : go({ is: "press" }))))
        case "press":
          return shown(scene("Press its button and wake it up.", `${first.button && !mark.button ? `${first.button} ` : ""}Watch its left wheel. That one turns first.`, press), two(plain("Nothing moved", () => go({ is: "nothing" })), ink("It moved", () => go({ is: "turn", n: 0 }))))
        case "turn": {
          if (!turns[at.n]) return shown(scene("Looking for the board.", ""), null)
          const wheel = asked(turns, at.n, at.other)
          const side = wheel.split("_").includes("left") ? "left" : "right"
          const n = Math.max(first.marks.findIndex((one) => one.side === side), 0)
          const answer = (forward: boolean) => () => void saw(at.n, wheel, forward)
          return shown(
            <div className="flex min-h-0 flex-1 flex-col items-center gap-3">
              <div className="flex h-[430px] min-h-[200px] w-full shrink gap-3 [@media(max-height:760px)]:h-[292px]">
                <Answer picture={draw(n)} mark={first.marks[n]} disabled={busy} onClick={answer(true)}>Yes</Answer>
                <Answer picture={draw(n)} mark={first.marks[n]} back disabled={busy} onClick={answer(false)}>No, backward</Answer>
              </div>
              {wrong ? <p role="alert" className="text-center text-[13px] leading-[18px] text-ink-soft">{wrong}</p> : null}
              <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={clsx("flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-[13px] leading-[18px] focus-visible:outline-2 focus-visible:outline-accent", more ? "text-ink" : "text-muted hover:text-ink")}>
                Something else <Icon name={more ? "chevron-up" : "chevron-down"} className="size-3" />
              </button>
              {/* Its room is kept, so the answers don't move when it opens. */}
              <div className={clsx("flex h-9 shrink-0 gap-2", !more && "invisible")}>
                  {/* The second one can only be the wheel that is left, so another answer there means that the first was wrong. */}
                  {at.other ? null : <Button size="md" onClick={() => go(at.n ? { is: "turn", n: 0 } : { is: "turn", n: 0, other: true })}>The other wheel turned</Button>}
                  <Button size="md" onClick={() => go({ is: "still", what: at.n })}>It didn’t turn</Button>
              </div>
            </div>, null, `Did the ${say(wheel)} wheel go forward?`,
            at.other ? "You saw this one turn. nurb swaps left and right for you." : at.n ? "Press the button on the robot again and watch this one. It turns second." : "Missed it? Press the button on the robot again. It does the same once more.",
          )
        }
        case "head":
          return shown(scene("Did its head look to both sides?", "Press the button on the robot once more. The head comes last."), two(plain("No", () => go({ is: "still", what: "head" })), plain("Yes", () => go({ is: "moves" }))))
        case "moves":
          return shown(scene("It moves, and you built it.", whatNurbDoes(turns)), ink("Next", next))
        case "nothing":
          return shown(scene("Nothing at all? Check three things.", "The cable is out, the switch is on, and all batteries are charged and sit the right way round.", battery("On")), two(plain("Check the wires", () => go({ is: "still", what: "batteries" })), ink("Try again", () => go({ is: "press" }))))
        case "still": {
          const one = still!.rows.length === 1
          const title = at.what === "batteries" ? "Nothing moved." : at.what === "head" ? "The head didn’t move." : `The ${say(named(at.what))} wheel didn’t turn.`
          return shown(
            <div className="flex min-h-0 flex-1 flex-col">
              <Wires rows={still!.rows} />
              <div role="status" className="flex min-h-[104px] shrink-0 flex-col items-center gap-1 text-center">
                <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{at.what === "head" ? "Push its plug on all the way." : `Pull gently at ${one ? "this wire" : "these two wires"}.`}</p>
                <p className="max-w-[520px] text-[13px] leading-[18px] text-pretty text-ink-soft">{at.what === "head" ? "All three pins belong in it, with the colors where the list says." : "If one slips out, that was it. Push it back in and tighten its screw."}</p>
              </div>
            </div>,
            at.what === "head" ? two(plain("Go on without it", () => go({ is: "moves" })), ink("Try again", () => go({ is: "head" }))) : ink("Try again", () => go({ is: "press" })),
            title, "Switch the batteries off before you touch a wire.",
          )
        }
        case "floor":
          return shown(scene("Put it on the floor, never on a table.", "Give it plenty of room in front."), ink("Next", () => go({ is: "slow" })))
        case "slow":
        case "full": {
          const tracks = mark.tracks?.map((line, n) => <path key={n} d={`M${line.map(([x, y]) => `${x} ${y}`).join("L")}`} fill="none" stroke="var(--color-panel-edge)" strokeWidth={9 * (mark.width / 1200)} strokeDasharray={`${22 * (mark.width / 1200)} ${18 * (mark.width / 1200)}`} />)
          if (at.is === "full") return shown(scene("Press it again. Now it really drives.", "Full speed this time. It stops when its code says so, or when you switch the batteries off.", tracks), ink("Done", next))
          return shown(
            scene("Press its button.", "The first drive of new code is slow, and after 20 seconds it stops by itself. To stop it sooner, switch the batteries off.", <>{tracks}{press}{battery("To stop")}</>),
            two(onAsk ? plain("Something was wrong", () => onAsk("I let it drive for the first time, and something was wrong. This is what it did: ")) : null, ink("It drove well", () => go({ is: "full" }))),
          )
        }
      }
    },
  }
}

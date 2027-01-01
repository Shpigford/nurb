import { useCallback, useEffect, useRef, useState } from "react"
import { motionUnit, sizeIn, words, type MotionTrack } from "@nurb/ui"
import { useLive } from "./live"

type Triple = [number, number, number]

/** What an agent points at, already held against the build it is about. */
export interface Show {
  id: string
  part_id: string
  run_id: string
  /** The message its agent is answering. */
  turn: string | null
  say: string
  /** The spot, where it stands in what is shown. */
  at: Triple
  from: Triple
  across: number
  /** An assembly's piece to outline, by its place in the set. */
  piece: number | null
  /** `mm` is in the part's own coordinates, and `up` counts from its low end. */
  cut: { axis: "x" | "y" | "z"; mm: number; up: number; away: 1 | -1 } | null
  /** A position the check stood at. */
  motion: { track: number; frame: number } | null
}

/** Long enough to look at the spot and read the sentence, about 200 words a minute. */
export const readingTime = (say: string) => 2_500 + say.length * 55
/** One for a build this page never gets to is let go after this. */
const LOST_MS = 10_000
/** An agent outside the app never says that its turn is over, so a quiet minute is. */
const QUIET_MS = 60_000
/** More than this waiting is a tour, and the newest are the ones that count. */
const WAITING = 4

interface Step {
  show: Show
  since: number
  /** The person turned the view: it is theirs, and what was opened or moved stays until they put it back. `known` says
   * an agent was seen at work then, so its leaving ends this too. */
  held: { known: boolean } | null
}

/**
 * The agent's pointers on one part, one at a time. Each stays up long enough to read, and the last until
 * its turn is over. The person stops them for the rest of the turn by turning the view or with Stop.
 */
export function useFollowing({ partId, runId, working, busy }: {
  partId: string | undefined
  runId: string | null
  /** Whether an agent is known to be at work here. */
  working: boolean
  /** The person is in the middle of something on the stage, which waits for nobody. */
  busy: boolean
}) {
  const [step, setStep] = useState<Step | null>(null)
  const now = useRef(step)
  now.current = step
  const waiting = useRef<{ show: Show; came: number }[]>([])
  const over = useRef(new Set<string>())
  const left = useRef<{ turn: string | null; at: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const seen = useRef({ partId, runId, working, busy })
  seen.current = { partId, runId, working, busy }

  const put = (next: Step | null) => {
    now.current = next
    setStep(next)
  }
  const go = useRef(() => {})
  go.current = () => {
    clearTimeout(timer.current)
    const { runId, working, busy } = seen.current
    const again = (ms: number) => { timer.current = setTimeout(() => go.current(), Math.max(16, ms)) }
    waiting.current = waiting.current.filter(({ show, came }) => show.run_id === runId || Date.now() - came < LOST_MS)
    const ended = ({ turn }: Show) => !working || (turn !== null && over.current.has(turn))
    const next = waiting.current.find(({ show }) => show.run_id === runId)
    const step = now.current
    // A new shape is not the one that was checked.
    if (step && step.show.run_id !== runId) put(null)
    else if (step?.held) {
      const { show, held } = step
      if ((show.turn !== null && over.current.has(show.turn)) || (held.known && !working)) put(null)
      else if (!next || next.show.turn === show.turn) return
    } else if (step) {
      const rest = step.since + readingTime(step.show.say) - Date.now()
      if (rest > 0) return again(rest)
      if (!next) return ended(step.show) ? put(null) : undefined
    }
    if (!waiting.current.length) return put(null)
    if (busy) {
      // Once its turn is over, nobody is waiting to be shown it.
      waiting.current = waiting.current.filter(({ show }) => !ended(show))
      return put(null)
    }
    if (!next) {
      // Its build may be on its way to this page.
      put(null)
      return again(waiting.current[0].came + LOST_MS - Date.now())
    }
    waiting.current.splice(waiting.current.indexOf(next), 1)
    put({ show: next.show, since: Date.now(), held: null })
    again(readingTime(next.show.say))
  }

  useLive((event) => {
    if (event.kind === "show_over") {
      over.current.add(event.id)
      go.current()
    } else if (event.kind === "show_stopped") {
      over.current.add(event.id)
      waiting.current = waiting.current.filter(({ show }) => show.turn !== event.id)
      if (now.current?.show.turn === event.id) put(null)
    } else if (event.kind === "show" && event.show && event.show.part_id === seen.current.partId) {
      const { show } = event
      const last = left.current
      if (last && last.turn === show.turn && (seen.current.working || Date.now() - last.at < QUIET_MS)) {
        last.at = Date.now()
        return
      }
      waiting.current = [...waiting.current, { show, came: Date.now() }].slice(-WAITING)
      go.current()
    }
  })
  useEffect(() => go.current(), [runId, working, busy])
  useEffect(() => {
    waiting.current = []
    put(null)
    return () => clearTimeout(timer.current)
  }, [partId])

  const leave = (next: Step | null) => {
    const { current } = now
    if (!current) return
    left.current = { turn: current.show.turn, at: Date.now() }
    waiting.current = []
    put(next)
  }
  /** Give the stage back, and show nothing more of this turn. */
  const stop = useCallback(() => leave(null), [])
  /** The person took the view. What was opened or moved stays while they look round it. */
  const turned = useCallback(() => {
    const { current } = now
    leave(current && (current.show.cut || current.show.motion) ? { ...current, held: { known: seen.current.working } } : null)
  }, [])
  return { show: step?.show ?? null, held: !!step?.held, stop, turned }
}

const SWING_MS = 900
const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

/** The position a shown motion is at: from where it was built, through the positions that were checked, to the one that is shown. */
export function useShownFrame(show: Show | null, tracks: MotionTrack[] | undefined): number | undefined {
  const motion = show?.motion
  const track = motion ? tracks?.[motion.track] : undefined
  const [at, setAt] = useState<{ id: string; frame: number } | null>(null)
  const start = track ? Math.max(0, track.positions.indexOf(track.at)) : 0
  // Where the one before left it, when that moved the same thing.
  // By name and not by object, because a project that is read again brings new objects.
  const key = show && motion ? `${show.run_id}:${motion.track}` : ""
  const last = useRef<{ key: string; frame: number } | null>(null)
  useEffect(() => {
    if (!show || !motion || !track) return void (last.current = null)
    const from = last.current?.key === key ? last.current.frame : start
    const go = (frame: number) => {
      last.current = { key, frame }
      setAt({ id: show.id, frame })
    }
    if (still() || from === motion.frame) return go(motion.frame)
    const began = performance.now()
    let raf = 0
    const tick = () => {
      const p = Math.min(1, (performance.now() - began) / SWING_MS)
      go(Math.round(from + (motion.frame - from) * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [show?.id, !!track])
  if (!show || !motion || !track) return undefined
  return at?.id === show.id ? at.frame : last.current?.key === key ? last.current.frame : start
}

/** What the build itself found at what is shown, so the person can hold the sentence against it. */
export function foundThere(show: Show, tracks: MotionTrack[] | undefined, unit?: "in"): string | undefined {
  const track = show.motion ? tracks?.[show.motion.track] : undefined
  if (track && show.motion) {
    const { frame } = show.motion
    const at = track.positions[frame]
    const state = track.states[frame]
    const kind = state === "catch" ? "catch" : "jam"
    const mark = (track.marks ?? []).filter((m) => m.kind === kind).sort((a, b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0]
    const found = {
      overlap: "jams",
      catch: mark?.depth ? `pushes past ${sizeIn(mark.depth, unit, 3)}` : "pushes past",
      contact: "rests", touch: "touches", near: "may rub", joint: "moves freely", clear: "clear",
    }[state]
    // The finding comes first, so a narrow bar cuts off the angle, which the handle says too.
    const which = tracks!.length > 1 ? `${words(track.name)}: ${found}` : words(found)
    return `${which} at ${motionUnit(track) === "mm" ? sizeIn(at, unit) : `${Number(at.toFixed(1))}°`}`
  }
  if (show.cut) return `Cut ${sizeIn(show.cut.up, unit, 3)} from the ${{ x: "left", y: "front", z: "bottom" }[show.cut.axis]}`
}

/** The agent's pointer: a mark on the spot, and its sentence beside it. */
export function ShowPointer({ say }: { say: string }) {
  return (
    <div className="pointer-events-none! -translate-x-2 -translate-y-2 flex w-max items-start gap-2.5 group-data-[flip]:translate-x-2 group-data-[flip]:flex-row-reverse">
      <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-[3px] border-ground bg-ink ring-[1.5px] ring-ink" />
      <p role="status" className="max-w-59 rounded-[6px] bg-ink px-3 py-2 text-[14px] leading-5 font-medium text-pretty text-ground">{say}</p>
    </div>
  )
}

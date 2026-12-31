import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react"
import { isDark, type Params, stageFor, StepStage, Thing, handOn, type Shown, type StageState } from "@nurb/ui"
import { useReducedMotion } from "motion/react"
import { absolute, fetchMoves, fetchShapes, fetchSteps, type AssemblyPlan } from "./api"
import type { ShownStep } from "./closing"
import { pageOf } from "./place"

/** The switch for steps that move. `VITE_NURB_MOVES=0` closes it for one build. While it is off, Assemble shows its pictures as before and never asks the engine for moves. */
export const MOVES_OPEN: boolean = import.meta.env.VITE_NURB_MOVES !== "0"

const ASKS = 700
/** An agent at work builds again and again. */
const CALM = 5000
/** What a drawn picture of a step measures, alone on the page and beside others (`instructions.STEP_PICTURE`). */
const [ALONE, BESIDE] = [1200 / 900, 720 / 600]

/** The film for whoever offers it beside the steps. */
export interface FilmOffer {
  /** Somebody asked for it, and it starts as soon as it can. */
  waits: boolean
  /** nurb still looks for ways in, and until it has one a piece just appears in its place. */
  looking: boolean
  /** Plays it from the start. */
  watch: () => void
}

/** Does this answer have a way for the step, or is it sure that there is none? */
const knows = (thing: Thing | null, id: string | undefined) => !!id && !!thing?.has(id)

/** How the pieces of these steps move. The first answer is here in a moment and the ways in come one after the other, so there can be a better `next` one: `take` goes over to it.
 * Null until then, where there is nothing to put together, and when something went wrong. */
function useThing(plan: Pick<AssemblyPlan, "moves" | "shapes" | "moving"> | null, steps: ShownStep[], at: string | undefined, on: boolean) {
  const [thing, setThing] = useState<Thing | null>(null)
  const [looking, setLooking] = useState(true)
  const [none, setNone] = useState(false)
  const now = useRef<Thing | null>(null)
  const next = useRef<Thing | null>(null)
  const here = useRef(at)
  here.current = at
  /** The film is on, or about to be, and nothing takes its thing away. */
  const hold = useRef(false)
  /** Asks for the next answer now. Null while nothing is to come. */
  const asleep = useRef<(() => void) | null>(null)
  const take = () => {
    if (!next.current) return now.current
    now.current = next.current
    next.current = null
    setThing(now.current)
    return now.current
  }
  const { moves, shapes, moving = moves } = plan ?? {}
  const urls = useRef({ moves, shapes })
  urls.current = { moves, shapes }
  // The page asks for its steps again and again, and the very same design can be built anew while somebody watches, as after an update of nurb. Only another shape or other steps start this over.
  const order = steps.map(({ id }) => id ?? "").join(" ")
  useEffect(() => {
    if (!on || !moving) return
    let live = true
    let had: number | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    setLooking(true)
    setNone(false)
    // Reading an answer about forty pieces takes the page a moment, which a film that plays would show.
    const again = () => {
      asleep.current = () => {
        asleep.current = null
        clearTimeout(timer)
        ask().catch(() => live && (now.current ? setLooking(false) : setNone(true)))
      }
      // Not while a film plays, and then as soon as it is closed.
      if (!hold.current) timer = setTimeout(asleep.current, ASKS)
    }
    const ask = async () => {
      const { moves, shapes } = urls.current
      if (!moves || !shapes) return
      const told = await fetchMoves(moves, here.current, had)
      if (!live) return
      if (told.state === "working") return again()
      if (told.state !== "ready" || !Object.values(told.steps).some((step) => "parts" in step)) return setNone(true)
      const numbers = await fetchShapes(`${shapes}?n=${told.n}`)
      if (!live) return
      had = told.n
      next.current?.dispose()
      next.current = new Thing(told, numbers, order.split(" "), now.current)
      // At once for the first one and for a step that waits for its way. A step that is being played isn't torn away.
      if (!now.current || (!hold.current && !knows(now.current, here.current) && knows(next.current, here.current))) take()
      if (told.more) again()
      else setLooking(false)
    }
    // The pictures stay, and there is no film. One that is there already stays too, also when nurb was started anew meanwhile.
    ask().catch(() => live && (now.current ? setLooking(false) : setNone(true)))
    return () => {
      live = false
      clearTimeout(timer)
      asleep.current = null
      next.current?.dispose()
      next.current = now.current = null
      setThing(null)
    }
  }, [moving, order, on])
  useEffect(() => () => thing?.dispose(), [thing])
  // Somebody went on to a step that only the newer answer knows, or came back to it from the film.
  const better = () => void (!hold.current && !knows(now.current, here.current) && knows(next.current, here.current) && take())
  useLayoutEffect(better, [at])
  const holds = (on: boolean) => {
    if (hold.current === on) return
    hold.current = on
    if (on) return
    better()
    asleep.current?.()
  }
  return { thing, looking, none, take, holds }
}

/** Has the engine work out how the pieces of an open design go together before somebody asks for it, once nothing has changed for a while. */
export function useMovesAhead(partId: string | null, buildId: string | null, values: Params) {
  const on = MOVES_OPEN && !useReducedMotion()
  const at = JSON.stringify(values)
  useEffect(() => {
    if (!on || !partId || !buildId) return
    const calledOff = new AbortController()
    let timer = setTimeout(async () => {
      const plan = await fetchSteps(partId, values, calledOff.signal, true).catch(() => null)
      if (!plan || calledOff.signal.aborted) return
      const { moves } = plan
      // The engine draws a picture when it is first asked for, so the page they will open on has its one by then.
      const first = plan.steps[plan.place ? pageOf(plan.place, plan.steps) : 0]?.pictures[0]
      if (first && !first.fits) new Image().src = `${absolute(first.url)}?theme=${isDark() ? "dark" : "light"}`
      const ask = async () => {
        if (!moves || calledOff.signal.aborted) return
        const told = await fetchMoves(moves).catch(() => null)
        // Asked seldom, the engine takes its time and leaves the computer alone.
        if (told && !calledOff.signal.aborted && (told.state === "working" || (told.state === "ready" && told.more))) timer = setTimeout(ask, 6000)
      }
      void ask()
    }, CALM)
    return () => {
      calledOff.abort()
      clearTimeout(timer)
    }
  }, [partId, buildId, at, on])
}

export interface Playing {
  /** Goes behind the words, over the whole panel. */
  host: RefObject<HTMLDivElement | null>
  /** Goes where the pictures are: the room that the words leave. */
  region: (element: HTMLDivElement | null) => void
  /** The moves are on the page, in place of the pictures. */
  covers: boolean
  state: StageState
  press: () => void
  turnBack: () => void
  film: {
    /** What to offer beside the steps, or null where there is no film. */
    offer: FilmOffer | null
    on: boolean
    seconds: number
    /** The step it shows, or null while it shows the whole thing. */
    step: ShownStep | null
    over: boolean
    stop: () => void
    seek: (at: number) => void
    hold: (paused: boolean) => void
    /** The step after or before the one that is on. */
    skip: (by: number) => void
    /** Called with each moment of it, because a page that drew itself anew for each would stutter. */
    hear: RefObject<((at: number) => void) | null>
  }
}

const OFF: StageState = { mode: "off", playing: false, paused: false, seen: 0, turned: false, beat: -1 }

/** Plays the steps on the page. A step without moves keeps its picture, and so does every one until its pieces are here. `plain` is a step that shows nothing but pictures. */
export function useMoves({ plan, steps, at, plain, on, onStep }: { plan: AssemblyPlan | null; steps: ShownStep[]; at: number; plain: boolean; on: boolean; onStep: (at: number) => void }): Playing {
  const { thing, looking, none, take, holds } = useThing(plan, steps, steps[at]?.id, on)
  const host = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLDivElement | null>(null)
  const stage = useRef<StepStage | null>(null)
  const [covers, setCovers] = useState(false)
  const [state, setState] = useState(OFF)
  const [filming, setFilming] = useState(false)
  const [waits, setWaits] = useState(false)
  // The graphics chip was taken away, so the pictures come back until these steps are opened again.
  const [lost, setLost] = useState(false)
  const hear = useRef<((at: number) => void) | null>(null)
  const step = steps[at]

  const off = useRef<(() => void) | null>(null)
  const region = useCallback((element: HTMLDivElement | null) => {
    off.current?.()
    off.current = element && host.current && on ? handOn(element, host.current, () => (stage.current?.state.mode === "off" ? null : stage.current)) : null
    area.current = element
  }, [on])

  // The stage is made once all pieces are, and the computer has shown that it keeps up. Until then the pictures stay, and for good where it doesn't.
  const [fitted, setFitted] = useState<StepStage | null>(null)
  useEffect(() => {
    setLost(false)
    if (!thing) return
    let live = true
    void (async () => {
      if (!(await thing.prepare([...new Set([...thing.needs(), ...thing.film.flatMap((one) => thing.needs(one))])], () => live)) || !host.current) return
      const it = await stageFor(plan?.moving ?? "", (grade) => new StepStage(host.current!, () => area.current, thing, { state: setState, film: (now) => hear.current?.(now), lost: () => setLost(true) }, grade), () => live)
      if (!live) return it?.dispose()
      stage.current = it
      if (it) setFitted(it)
      else setLost(true)
    })()
    return () => {
      live = false
      stage.current?.dispose()
      stage.current = null
      setFitted(null)
      setCovers(false)
      setFilming(false)
      setState(OFF)
    }
  }, [thing])

  /** The first picture that the page has for a step, and where it is. */
  const picture = (of: ShownStep): Shown | null => {
    const eye = (thing?.told.eyes?.[of.id!] ?? (of.closing ? thing?.told.eyes?.done : undefined))?.[0]
    const box = area.current?.querySelector("[data-picture]")?.getBoundingClientRect()
    const page = host.current?.getBoundingClientRect()
    if (!eye || !box?.width || !box.height || !page) return null
    const wide = of.pictures.length > 1 ? BESIDE : ALONE
    const height = Math.min(box.height, box.width / wide)
    return { eye, room: { left: box.left - page.left + (box.width - height * wide) / 2, top: box.top - page.top + (box.height - height) / 2, width: height * wide, height } }
  }

  useLayoutEffect(() => {
    if (lost) {
      setFilming(false)
      return setCovers(false)
    }
    const it = stage.current
    if (!thing || !it || !step || filming) return
    const moves = plain ? thing.steps.find(({ id }) => id === step.id) : undefined
    const from = it.state.mode !== "off" ? null : picture(step)
    if (moves) it.play(moves, from)
    else if (plain && step.closing) it.end(from)
    else return it.state.mode === "off" ? setCovers(false) : it.leave(plain ? picture(step) : null, () => setCovers(false))
    setCovers(true)
  }, [thing, step?.id, at, plain, filming, lost, fitted])

  useLayoutEffect(() => holds(filming), [filming])

  const film = stage.current?.film ?? null
  const beat = filming && thing ? thing.film[state.beat] : undefined
  // A computer that didn't keep up may have been busy looking for the ways in, and is tried again with the next answer.
  useEffect(() => void (lost && take()), [lost, looking])
  // Somebody asked for it, also before there was anything to show.
  const watch = () => {
    setWaits(true)
    take()
  }
  useEffect(() => {
    // A better answer can have taken the stage away a moment ago, and then the next one plays it.
    if (!waits || !fitted || stage.current !== fitted) return
    setWaits(false)
    setFilming(true)
    setCovers(true)
    fitted.watchFilm()
  }, [waits, fitted])
  // Two things that come together make a film. Until the first answer, what the list says counts.
  const several = thing ? thing.end.length > 1 && thing.film.length > 0 : (plan?.needs.pieces.reduce((sum, { count }) => sum + Math.max(count, 1), 0) ?? 0) + (plan?.needs.things.length ?? 0) > 1
  const offered = on && !!plan?.moves && !none && !lost && several
  const press = useRef(watch)
  press.current = watch
  const offer = useMemo(() => (offered ? { waits, looking, watch: () => press.current() } : null), [offered, waits, looking])
  return {
    host,
    region,
    covers,
    state,
    press: () => stage.current?.press(),
    turnBack: () => stage.current?.turnBack(),
    film: {
      offer,
      on: filming,
      seconds: film?.seconds ?? 0,
      step: beat ? (steps.find(({ id }) => id === beat.id) ?? null) : null,
      over: filming && !!film && !state.playing && state.beat >= film.marks.length,
      stop: () => {
        const to = beat ? steps.findIndex(({ id }) => id === beat.id) : -1
        setFilming(false)
        if (to >= 0 && to !== at) onStep(to)
      },
      seek: (to) => stage.current?.seek(to),
      hold: (paused) => stage.current?.hold(paused),
      skip: (by) => {
        if (!film || !stage.current) return
        const marks = [0, ...film.marks, film.end]
        stage.current.seek(marks[Math.max(0, Math.min(marks.length - 1, state.beat + 1 + by))])
      },
      hear,
    },
  }
}

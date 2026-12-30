import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { StepStage, Thing, handOn, type Shown, type StageState } from "@nurb/ui"
import { fetchMoves, fetchShapes, type AssemblyPlan } from "./api"
import type { ShownStep } from "./closing"

/** The switch for steps that move. `VITE_NURB_MOVES=0` closes it for one build. While it is off, Assemble shows its pictures as before and never asks the engine for moves. */
export const MOVES_OPEN: boolean = import.meta.env.VITE_NURB_MOVES !== "0"

const ASKS = 1500
/** What a drawn picture of a step measures, alone on the page and beside others (`instructions.STEP_PICTURE`). */
const [ALONE, BESIDE] = [1200 / 900, 720 / 600]

/** How the pieces of these steps move, once nurb has worked it out. Null until then, where nothing moves, and when something went wrong. */
function useThing(plan: Pick<AssemblyPlan, "moves" | "shapes" | "moving"> | null, steps: ShownStep[], on: boolean): Thing | null {
  const [thing, setThing] = useState<Thing | null>(null)
  const { moves, shapes, moving = moves } = plan ?? {}
  const urls = useRef({ moves, shapes })
  urls.current = { moves, shapes }
  // The page asks for its steps again and again, and the very same design can be built anew while somebody watches, as after an update of nurb. Only another shape or other steps start this over.
  const order = steps.map(({ id }) => id ?? "").join(" ")
  useEffect(() => {
    if (!on || !moving) return
    let live = true
    let made: Thing | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    const ask = async () => {
      const { moves, shapes } = urls.current
      if (!moves || !shapes) return
      const told = await fetchMoves(moves)
      if (!live) return
      if (told.state === "working") return void (timer = setTimeout(() => ask().catch(() => {}), ASKS))
      if (told.state !== "ready") return
      if (!Object.values(told.steps).some((step) => "parts" in step)) return
      const numbers = await fetchShapes(shapes)
      if (live) setThing((made = new Thing(told, numbers, order.split(" "))))
    }
    // The pictures stay, so nobody has to hear of it.
    ask().catch(() => {})
    return () => {
      live = false
      clearTimeout(timer)
      setThing(null)
      made?.dispose()
    }
  }, [moving, order, on])
  return thing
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
    /** There is one, and nothing keeps it from being watched. */
    there: boolean
    on: boolean
    /** Its pieces are being made. */
    waits: boolean
    seconds: number
    /** The step it shows, or null while it shows the whole thing. */
    step: ShownStep | null
    over: boolean
    watch: () => void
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
  const thing = useThing(plan, steps, on)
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

  useEffect(() => {
    setLost(false)
    return () => {
      stage.current?.dispose()
      stage.current = null
      setCovers(false)
      setFilming(false)
      setWaits(false)
      setState(OFF)
    }
  }, [thing])

  /** The stage, made when the first step needs it. Null where there is no WebGL. */
  const stageOf = useCallback(() => {
    if (!thing || !host.current) return null
    try {
      stage.current ??= new StepStage(host.current, () => area.current, thing, { state: setState, film: (now) => hear.current?.(now), lost: () => setLost(true) })
    } catch {
      setLost(true)
    }
    return stage.current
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
    if (!thing || !step || filming) return
    const moves = plain ? thing.steps.find(({ id }) => id === step.id) : undefined
    const whole = plain && !!step.closing
    if (!moves && !whole) {
      if (stage.current && stage.current.state.mode !== "off") stage.current.leave(plain ? picture(step) : null, () => setCovers(false))
      else setCovers(false)
    }
    let live = true
    const shows = moves ? thing.needs(moves) : whole ? thing.needs() : []
    const show = (from: Shown | null) => {
      const it = stageOf()
      if (!it) return
      if (moves) it.play(moves, from)
      else it.end(from)
      setCovers(true)
    }
    const next = () => {
      const after = thing.steps.find(({ id }) => id === steps[at + 1]?.id)
      if (live && after) void thing.prepare(thing.needs(after), () => live)
    }
    if (!shows.length) next()
    else if (thing.ready(shows)) {
      show(stage.current && stage.current.state.mode !== "off" ? null : picture(step))
      next()
    } else {
      setCovers(false)
      void thing.prepare(shows, () => live).then((made) => {
        if (!made || !live) return
        show(picture(step))
        next()
      })
    }
    return () => void (live = false)
  }, [thing, step?.id, at, plain, filming, lost])

  const film = stage.current?.film ?? null
  const beat = filming && thing ? thing.film[state.beat] : undefined
  const watch = () => {
    if (!thing || waits) return
    setWaits(true)
    void thing.prepare([...new Set([...thing.needs(), ...thing.film.flatMap((one) => thing.needs(one))])]).then((made) => {
      if (!made) return
      setWaits(false)
      const it = stageOf()
      if (!it) return
      setFilming(true)
      setCovers(true)
      it.watchFilm()
    })
  }
  return {
    host,
    region,
    covers,
    state,
    press: () => stage.current?.press(),
    turnBack: () => stage.current?.turnBack(),
    film: {
      there: !!thing && !lost && thing.steps.length > 1,
      on: filming,
      waits,
      seconds: film?.seconds ?? 0,
      step: beat ? (steps.find(({ id }) => id === beat.id) ?? null) : null,
      over: filming && !!film && !state.playing && state.beat >= film.marks.length,
      watch,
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

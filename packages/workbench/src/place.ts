import { useEffect, useRef } from "react"
import { fetchPlace, movePlace, type AssemblyStep, type Place } from "./api"
import type { ShownStep } from "./closing"
import { subscribe } from "./live"

const words = (step: AssemblyStep) => `${step.heading} ${step.text}`

/** Where somebody was before the engine kept it: this page remembered it by itself. Read until they move once. */
export function placeBefore(partId: string, steps: AssemblyStep[]): number {
  try {
    const { at, step, wire } = JSON.parse(localStorage.getItem(`nurb.assemble.${partId}`) ?? "{}") as { at?: number; step?: string; wire?: number }
    if (at !== undefined && steps[at] && words(steps[at]) === step) return at
    return wire === undefined ? 0 : Math.max(0, steps.findIndex((one) => one.wire === wire))
  } catch {
    return 0
  }
}

/** The page this place is on, or the start when that step says something else now. The last page has a name of its own on a phone. */
export function pageOf(place: Pick<Place, "step" | "end">, steps: ShownStep[]): number {
  const at = steps.findIndex((step) => step.id === place.step)
  return at < 0 && place.end === "last" ? steps.length - 1 : Math.max(0, at)
}

/**
 * Keeps the steps of this page and of a phone at the same one. Whoever moved last is right: `follow` is called with a
 * place somebody went to elsewhere. While this page still tells its own move, nothing it hears can be newer.
 */
export function usePlace(partId: string, follow: (place: Place) => void) {
  const known = useRef<{ place: Pick<Place, "step" | "end"> | null; moved: number; telling: number }>({ place: null, moved: 0, telling: 0 })
  const heard = useRef(follow)
  heard.current = follow
  const hear = (place: Place | null | undefined) => {
    const now = known.current
    if (!place || now.telling || place.moved <= now.moved) return
    const other = place.step !== now.place?.step
    known.current = { ...now, place, moved: place.moved }
    if (other) heard.current(place)
  }
  useEffect(() => subscribe((event) => {
    if (event.kind === "place" && event.id === partId) hear(event.place)
    // The line was cut, and somebody may have gone on meanwhile.
    if (!event.id && !event.project_id) void fetchPlace(partId).then(hear, () => {})
  }), [partId])
  return {
    /** Where steps that just came open: where this page is, or where the engine says when somebody moved since. */
    open: (place: Place | null | undefined): Pick<Place, "step" | "end"> | null => {
      const now = known.current
      if (place && !now.telling && place.moved > now.moved) known.current = { ...now, place, moved: place.moved }
      return known.current.place
    },
    go: (steps: ShownStep[], at: number) => {
      const step = steps[at]
      const place = { step: step.id!, ...(/^\d+$/.test(step.heading) ? { n: Number(step.heading) } : {}), of: steps.filter((one) => /^\d+$/.test(one.heading)).length, ...(at === 0 ? { end: "first" as const } : at === steps.length - 1 ? { end: "last" as const } : {}) }
      known.current = { ...known.current, place, telling: known.current.telling + 1 }
      void movePlace(partId, place).then(({ place }) => place, () => null).then((place) => {
        known.current.telling -= 1
        hear(place)
      })
    },
  }
}

// ---- a step that only this computer can do ----

/** The design whose steps somebody at the bench walks over here with, until Assemble shows them. */
let coming: { part: string; at: number } | null = null
let last = 0
const SOON = 60_000

/** Whether Assemble should open for this design now. It says so once. */
export function comesOver(partId: string): boolean {
  if (coming?.part !== partId || Date.now() - coming.at > SOON) return false
  coming = null
  return true
}

/** Calls `open` when a phone goes to a step that is done at this computer, which then has to be at it already. */
export function useComingOver(open: (partId: string, projectId: string) => void) {
  const heard = useRef(open)
  heard.current = open
  useEffect(() => subscribe((event) => {
    if (event.kind !== "place" || !event.place?.computer || event.place.coded) return
    // Two places listen, and what the first one opened isn't on its way any more.
    if (event.place.moved !== last) coming = { part: event.id, at: Date.now() }
    last = event.place.moved
    heard.current(event.id, event.project_id)
  }), [])
}

import { useSyncExternalStore } from "react"
import { makeVideo, type Told, type VideoShape, type VideoSize } from "@nurb/ui"
import { activity } from "./activity"
import { fetchMoves, fetchShapes, type AssemblyPlan } from "./api"
import type { ShownStep } from "./closing"

export type Film = [told: Told, numbers: ArrayBuffer, order: string[]]
export interface VideoAsk {
  /** The design it is of. */
  of: string
  title: string
  shape: VideoShape
  made: boolean
  size?: VideoSize
}
/** The video that is being made, or the last one. One at a time, and it goes on wherever somebody is in nurb. */
export interface VideoWork {
  ask: VideoAsk
  state: "making" | "saved" | "failed"
  /** From 0 to 1, or null while nurb still looks for ways in. */
  done: number | null
  /** Seconds, once that can be told. */
  left: number | null
  /** On this computer it would take this long, and a smaller one is offered. */
  slow: boolean
  /** Where it is, when that is known. */
  path?: string
  why?: string
}

const ASKS = 700
/** So long it looks for ways in. A piece without one just appears in its place. */
const LOOKS = 60_000
/** Longer than this, nobody waits. */
const LONG = 120
/** After so many seconds of drawing the rest can be told. */
const SURE = 3

let work: VideoWork | null = null
let running: AbortController | null = null
let again: ((size: VideoSize) => void) | null = null
const heard = new Set<() => void>()
const say = (now: VideoWork | null) => {
  work = now
  heard.forEach((tell) => tell())
}
export const useVideoWork = () => useSyncExternalStore((tell) => (heard.add(tell), () => heard.delete(tell)), () => work, () => null)

const pause = (ms: number, signal: AbortSignal) => new Promise<void>((done, stop) => {
  const timer = setTimeout(done, ms)
  signal.addEventListener("abort", () => (clearTimeout(timer), stop(signal.reason as Error)), { once: true })
})

/** How the pieces go together, once nurb knows. `whole` waits until it has looked for every way in. Null when there is nothing to put together. */
export async function filmFor(plan: Pick<AssemblyPlan, "moves" | "shapes">, steps: ShownStep[], signal: AbortSignal, whole = true): Promise<Film | null> {
  const began = performance.now()
  for (;;) {
    const told = await fetchMoves(plan.moves!)
    signal.throwIfAborted()
    if (told.state === "none") return null
    if (told.state === "ready" && (!told.more || !whole || performance.now() - began > LOOKS)) {
      const numbers = await fetchShapes(`${plan.shapes!}?n=${told.n}`)
      signal.throwIfAborted()
      return [told, numbers, steps.map(({ id }) => id ?? "")]
    }
    await pause(ASKS, signal)
  }
}

/** Makes the video and keeps it. Nobody has to wait for it. */
export function saveVideo(ask: VideoAsk, film: (signal: AbortSignal) => Promise<Film | null>, keep: (filename: string, blob: Blob) => Promise<string | void>): void {
  running?.abort()
  const stop = (running = new AbortController())
  const { signal } = stop
  const id = `video-${Date.now()}`
  const title = `Saving a video of ${ask.title}`
  const now = (more: Partial<VideoWork>) => running === stop && say({ ...work!, ...more })
  again = (size) => saveVideo({ ...ask, size }, film, keep)
  say({ ask, state: "making", done: null, left: null, slow: false })
  activity({ id, title, tone: "working" })
  void (async () => {
    try {
      const given = await film(signal)
      if (!given) throw new Error("This design has nothing to put together.")
      const began = performance.now()
      const blob = await makeVideo(...given, {
        ...ask,
        signal,
        progress: (done) => {
          const spent = (performance.now() - began) / 1000
          const left = spent > SURE ? (spent / done) * (1 - done) : null
          const slow = !!work?.slow || (ask.size !== 720 && left !== null && spent + left > LONG)
          // Often enough for the bar, and not for every picture.
          if (done === 1 || Math.floor(done * 100) !== Math.floor((work?.done ?? 0) * 100)) now({ done, left, slow })
        },
      })
      const path = await keep(`${ask.title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "Video"}, ${ask.shape}.mp4`, blob).catch((failure) => {
        console.error("the video could not be kept:", failure)
        throw new Error("The video is made, but nurb couldn’t save it to your Downloads folder.")
      })
      now({ state: "saved", done: 1, left: null, path: path || undefined })
      activity({ id, title, detail: path ? "Saved to Downloads" : "Saved", tone: "done" })
    } catch (failure) {
      if (signal.aborted) return
      console.error("no video:", failure)
      const why = failure instanceof Error && /[.!]$/.test(failure.message) ? failure.message : "The video could not be made on this computer."
      now({ state: "failed", why })
      activity({ id, title, detail: why, tone: "fail" })
    }
  })()
}

export function stopVideo(): void {
  running?.abort()
  running = null
  if (work?.state === "making") activity({ id: `video-stopped-${Date.now()}`, title: "The video was stopped", tone: "done" })
  say(null)
}
/** Starts over with a smaller one, which is quicker. */
export const smallerVideo = () => again?.(720)
export const forgetVideo = () => work?.state !== "making" && say(null)

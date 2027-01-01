import { useEffect, useRef, useState } from "react"
import { canMakeVideo, makeVideo } from "@nurb/ui"
import { fetchPublishVideo, fetchSteps, keepPublishVideo, publishVideoAt } from "./api"
import { filmFor, type Film } from "./savedVideo"
import { whyNoVideo } from "./SaveVideo"

/** The videos for a project's page, one for a light and one for a dark one. */
export type PageVideo =
  /** Nothing goes together here, or it isn't known yet. */
  | { state: "none" }
  /** From 0 to 1, or null while nurb still looks for ways in. */
  | { state: "making"; done: number | null }
  | { state: "ready"; light: string; dark: string }
  | { state: "failed"; why: string }
  /** It would take this many minutes, so nurb asks first. */
  | { state: "slow"; minutes: number; anyway: () => void }

/** What the rule allows for each: docs/people/PROTOCOL.md. */
const MOST = 15 * 1024 * 1024
/** Its name is in the video, so it waits until somebody has stopped typing it. */
const TYPED = 1200
/** Without a graphics chip every picture holds up the page for most of a second. Longer than this many seconds, nobody wants that unasked. */
const LONG = 90
/** After so many seconds of drawing the rest can be told. */
const SURE = 3
class Slow extends Error {
  constructor(readonly seconds: number) {
    super("slow")
  }
}

const pause = (ms: number, signal: AbortSignal) => new Promise<void>((done, stop) => {
  const timer = setTimeout(done, ms)
  signal.addEventListener("abort", () => (clearTimeout(timer), stop(signal.reason as Error)), { once: true })
})

/** Both of them, one after the other. `drawn` hears how far all of it is, from 0 to 1, and after how many seconds. */
async function both(film: Film, title: string, signal: AbortSignal, drawn: (all: number, spent: number) => void): Promise<Blob[]> {
  const videos: Blob[] = []
  const began = performance.now()
  for (const dark of [false, true]) videos.push(await makeVideo(...film, { shape: "square", title, made: false, size: 720, most: MOST, dark, signal, progress: (done) => drawn((videos.length + done) / 2, (performance.now() - began) / 1000) }))
  return videos
}

/** Those of a design as it is now, light and dark, for one that has some on its page already. Null when it has nothing to show, or this computer can't make them. */
export async function videosOf(partId: string, title: string, signal: AbortSignal, drawn: (all: number) => void): Promise<Blob[] | null> {
  const plan = await fetchSteps(partId, {}, signal)
  if (!plan.moves || !plan.shapes || !(await canMakeVideo())) return null
  const film = await filmFor(plan, plan.steps, signal)
  return film && both(film, title, signal, drawn)
}

/** Makes them while somebody types, and hands them to the engine, which sends them with the rest. Publishing never waits for this. `kept` is the name in the ones that the engine still has. */
export function usePageVideo({ partId, run, title, on, kept }: { partId: string; run: string | null; title: string; on: boolean; kept: string | null }): PageVideo {
  const [video, setVideo] = useState<PageVideo>({ state: "none" })
  const film = useRef<{ run: string; film: Film } | null>(null)
  const has = useRef<string | null>(null)
  const [patient, setPatient] = useState(false)
  useEffect(() => void (has.current = kept), [run, kept])
  useEffect(() => {
    if (!run || !on || !title) return setVideo({ state: "none" })
    const off = new AbortController()
    const { signal } = off
    const shown: string[] = []
    const show = (videos: Blob[]) => {
      // The web view of Linux plays nothing over about 2 MB out of the page's memory, and everything from an address. A Mac's only plays from an address that hands out pieces, which the engine doesn't.
      if (/Linux/.test(navigator.userAgent)) return setVideo({ state: "ready", light: publishVideoAt(partId, run!, false, title), dark: publishVideoAt(partId, run!, true, title) })
      shown.push(...videos.map((one) => URL.createObjectURL(one)))
      setVideo({ state: "ready", light: shown[0], dark: shown[1] })
    }
    void (async () => {
      if (has.current === title) {
        const videos = await Promise.all([fetchPublishVideo(partId, run, false), fetchPublishVideo(partId, run, true)])
        signal.throwIfAborted()
        return show(videos)
      }
      if (film.current?.run !== run) {
        const plan = await fetchSteps(partId, {}, signal)
        if (!plan.moves || !plan.shapes) return setVideo({ state: "none" })
        setVideo({ state: "making", done: null })
        if (!(await canMakeVideo())) return setVideo({ state: "failed", why: whyNoVideo().replace("To save videos", "To add a video") })
        const found = await filmFor(plan, plan.steps, signal)
        if (!found) return setVideo({ state: "none" })
        film.current = { run, film: found }
      } else setVideo({ state: "making", done: 0 })
      await pause(TYPED, signal)
      let last = -1
      const videos = await both(film.current!.film, title, signal, (all, spent) => {
        if (!patient && spent > SURE && spent / all - spent > LONG) throw new Slow(spent / all)
        const now = Math.floor(all * 100)
        if (now !== last) setVideo({ state: "making", done: (last = now) / 100 })
      })
      await Promise.all(videos.map((one, n) => keepPublishVideo(partId, run, n === 1, title, one, signal)))
      signal.throwIfAborted()
      has.current = title
      show(videos)
    })().catch((error) => {
      if (signal.aborted) return
      if (error instanceof Slow) return setVideo({ state: "slow", minutes: Math.ceil(error.seconds / 60), anyway: () => setPatient(true) })
      console.error("no video for the page:", error)
      setVideo({ state: "failed", why: "nurb couldn’t make a video of it on this computer." })
    })
    return () => {
      off.abort()
      shown.forEach((one) => URL.revokeObjectURL(one))
    }
  }, [partId, run, title, on, patient])
  return video
}

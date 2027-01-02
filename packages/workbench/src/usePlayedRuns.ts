import { useEffect, useState } from "react"
import { playedTracks, type MotionTrack } from "@nurb/ui"

const none: MotionTrack[] = []

/** The recorded runs of a design's job, once they are here. Another build of it has others. */
export function usePlayedRuns(played?: { job: string; which: string; url: string }[]): MotionTrack[] {
  const [got, setGot] = useState<{ of: string; tracks: MotionTrack[] }>()
  const of = (played ?? []).map((one) => one.url).join(" ")
  useEffect(() => {
    if (!of) return
    const over = new AbortController()
    Promise.all(of.split(" ").map((url) => fetch(url, { signal: over.signal }).then((said) => (said.ok ? said.json() : null)).then((said) => (said ? [said] : []))))
      .then((tracks) => setGot({ of, tracks: playedTracks(tracks.flat()) }))
      .catch(() => {}) // the page has moved on, or the engine has: then there is nothing to watch
    return () => over.abort()
  }, [of])
  return got && got.of === of ? got.tracks : none
}

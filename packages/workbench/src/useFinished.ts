import { useCallback, useEffect, useState } from "react"
import { fetchFinished, sayFinished, type Finished } from "./api"
import { subscribe } from "./live"

/** What somebody made of this design for real. Null until the engine has said, and from an engine that doesn't know. */
export function useFinished(partId: string | null): { finished: Finished | null; say: (said: Parameters<typeof sayFinished>[1]) => void } {
  const [known, setKnown] = useState<{ part: string; finished: Finished } | null>(null)
  useEffect(() => {
    // What was true the last time it was open may not be any more.
    setKnown(null)
    if (!partId) return
    let live = true
    const look = () => void fetchFinished(partId).then((finished) => { if (live) setKnown({ part: partId, finished }) }, () => {})
    look()
    // A print that finishes says so with the part.
    const off = subscribe((event) => { if (event.kind === "part" && event.id === partId) look() })
    return () => { live = false; off() }
  }, [partId])
  const say = useCallback((said: Parameters<typeof sayFinished>[1]) => {
    if (partId) void sayFinished(partId, said).then((finished) => setKnown((was) => (was && was.part !== partId ? was : { part: partId, finished })), () => {})
  }, [partId])
  return { finished: known && known.part === partId ? known.finished : null, say }
}

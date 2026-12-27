import { useCallback, useEffect, useRef, useState } from "react"
import type { Params } from "@nurb/ui"
import { buildWithParams, callOffParams } from "./api"

type Edit = { partId: string; values: Params; revision?: string | null; typed?: string[] }

/** Aborting a fetch doesn't stop the kernel. Give it one job at a time and keep
 * just the newest edit while it works. A size being dragged waits until it is let go;
 * anything else settles for `wait` first. */
export function useParamBuild() {
  const [building, setBuilding] = useState(false)
  const [buildError, setBuildError] = useState<string | null>(null)
  const [holding, setHolding] = useState(false)
  const held = useRef(false)
  const current = useRef<AbortController | null>(null)
  const queued = useRef<Edit | null>(null)
  const sent = useRef<{ partId: string; attempt: string } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelDrag = useCallback(() => {
    current.current?.abort()
    current.current = null
    queued.current = null
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    // What was being held belongs to what was cancelled. A pointer still down just builds as it moves.
    held.current = false
    setHolding(false)
  }, [])
  useEffect(() => cancelDrag, [cancelDrag])

  const flush = useCallback(async () => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    if (held.current || !queued.current) return
    if (current.current) {
      // The shape at the last size is up and its checks can take seconds. Nobody waits for those now.
      const { partId, attempt } = sent.current!
      if (queued.current.partId === partId) void callOffParams(partId, attempt).catch(() => {})
      return
    }
    const controller = new AbortController()
    current.current = controller
    setBuilding(true)
    while (queued.current && timer.current === null && !held.current) {
      const { partId, values, revision, typed } = queued.current
      queued.current = null
      const attempt = crypto.randomUUID()
      sent.current = { partId, attempt }
      try {
        const { build } = await buildWithParams(partId, values, controller.signal, revision, attempt, typed)
        if (controller.signal.aborted) return
        if (!queued.current) setBuildError(build.status === "error" ? build.error : null)
      } catch (failure) {
        if (controller.signal.aborted) return
        if (!queued.current) setBuildError(failure instanceof Error ? failure.message : "The rebuild did not finish.")
      }
    }
    current.current = null
    if (!queued.current || held.current) setBuilding(false)
  }, [])

  const sendParams = useCallback((partId: string, values: Params, wait = 0, revision?: string | null, typed?: string[]) => {
    queued.current = { partId, values, revision, typed }
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    if (held.current) return
    if (wait) timer.current = setTimeout(flush, wait)
    else void flush()
  }, [flush])

  /** Take hold of a size, or let go of it and build. `asBuilt` says a drag ended back where the shape already is. */
  const hold = useCallback((on: boolean, asBuilt?: (values: Params) => boolean) => {
    held.current = on
    setHolding(on)
    if (on) return
    if (!current.current && queued.current && asBuilt?.(queued.current.values)) queued.current = null
    void flush()
  }, [flush])

  return {
    building, setBuilding, buildError, setBuildError, sendParams, cancelDrag, hold, holding,
    pending: () => !!(current.current || queued.current),
  }
}

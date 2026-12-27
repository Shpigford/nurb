import { useCallback, useEffect, useRef, useState } from "react"
import type { Params } from "@nurb/ui"
import { buildWithParams, callOffParams, stopAttempt } from "./api"

type Edit = { partId: string; values: Params; revision?: string | null; typed?: string[] }

/** Aborting a fetch doesn't stop the kernel. Give it one job at a time and keep
 * just the newest edit while it works. An edit settles for `wait` first. */
export function useParamBuild() {
  const [building, setBuilding] = useState(false)
  const [buildError, setBuildError] = useState<string | null>(null)
  const current = useRef<AbortController | null>(null)
  const queued = useRef<Edit | null>(null)
  const sent = useRef<{ partId: string; attempt: string } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelBuild = useCallback(() => {
    current.current?.abort()
    current.current = null
    queued.current = null
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }, [])
  useEffect(() => cancelBuild, [cancelBuild])

  /** End the build on its way, and the one waiting behind it. */
  const stopBuild = useCallback(() => {
    if (current.current && sent.current) void stopAttempt(sent.current.partId, sent.current.attempt).catch(() => {})
    cancelBuild()
    setBuilding(false)
  }, [cancelBuild])

  const flush = useCallback(async () => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    if (!queued.current) return
    if (current.current) {
      // The shape at the last size is up and its checks can take seconds. Nobody waits for those now.
      const { partId, attempt } = sent.current!
      if (queued.current.partId === partId) void callOffParams(partId, attempt).catch(() => {})
      return
    }
    const controller = new AbortController()
    current.current = controller
    setBuilding(true)
    while (queued.current && timer.current === null) {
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
    if (!queued.current) setBuilding(false)
  }, [])

  const sendParams = useCallback((partId: string, values: Params, wait = 0, revision?: string | null, typed?: string[]) => {
    queued.current = { partId, values, revision, typed }
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    if (wait) timer.current = setTimeout(flush, wait)
    else void flush()
  }, [flush])

  return {
    building, setBuilding, buildError, setBuildError, sendParams, cancelBuild, stopBuild,
    pending: () => !!(current.current || queued.current),
  }
}

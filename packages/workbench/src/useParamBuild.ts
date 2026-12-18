import { useCallback, useEffect, useRef, useState } from "react"
import type { Params } from "@nurb/ui"
import { buildWithParams } from "./api"

type Edit = { partId: string; values: Params; revision?: string | null }

/** Aborting a fetch doesn't stop the kernel. Give it one job at a time and keep
 * just the newest edit while it works. A release can bypass the settling timer. */
export function useParamBuild() {
  const [building, setBuilding] = useState(false)
  const [buildError, setBuildError] = useState<string | null>(null)
  const current = useRef<AbortController | null>(null)
  const queued = useRef<Edit | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelDrag = useCallback(() => {
    current.current?.abort()
    current.current = null
    queued.current = null
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }, [])
  useEffect(() => cancelDrag, [cancelDrag])

  const flush = useCallback(async () => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    if (current.current || !queued.current) return
    const controller = new AbortController()
    current.current = controller
    setBuilding(true)
    while (queued.current && timer.current === null) {
      const { partId, values, revision } = queued.current
      queued.current = null
      try {
        const { build } = await buildWithParams(partId, values, controller.signal, revision)
        if (controller.signal.aborted) return
        if (!queued.current) setBuildError(build.status === "error" ? build.error?.trim().split("\n").at(-1) ?? null : null)
      } catch (failure) {
        if (controller.signal.aborted) return
        if (!queued.current) setBuildError(failure instanceof Error ? failure.message : "The rebuild did not finish.")
      }
    }
    current.current = null
    if (!queued.current) setBuilding(false)
  }, [])

  const sendParams = useCallback((partId: string, values: Params, wait = 0, revision?: string | null) => {
    queued.current = { partId, values, revision }
    if (timer.current !== null) clearTimeout(timer.current)
    if (wait) timer.current = setTimeout(flush, wait)
    else void flush()
  }, [flush])

  return {
    building, setBuilding, buildError, setBuildError, sendParams, cancelDrag, flush,
    pending: () => !!(current.current || queued.current),
  }
}

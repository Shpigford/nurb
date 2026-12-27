import { useEffect, useMemo, useState, type ReactNode } from "react"
import type { InsideLook, Params, Ruler } from "@nurb/ui"
import { absolute, fetchInside, type Inside } from "./api"
import { useLive } from "./live"

/**
 * The look inside the case of a design with electronics. It opens when somebody asks whether it all fits or clicks a
 * board, and closes with Done, Escape or any tool. What it shows is measured on the build on the stage, so another
 * build asks again.
 */
export function useInside({ partId, runId, able, values }: { partId: string | undefined; runId: string | null | undefined; able: boolean; values: Params }) {
  const [open, setOpen] = useState<string | null>(null)
  const [seen, setSeen] = useState<Inside | null>(null)
  const on = !!partId && open === partId && able
  useLive((event) => {
    if (event.kind === "inside" && event.id === partId) setOpen(event.id)
  })
  useEffect(() => {
    if (!on || !runId || !partId) return setSeen(null)
    let gone = false
    fetchInside(partId, values).then(
      (next) => { if (!gone) setSeen(next) },
      () => { if (!gone) setOpen(null) }
    )
    return () => { gone = true }
  }, [on, partId, runId])
  const shown = on && seen && seen.id === runId ? seen : null
  const look = useMemo<(InsideLook & { url: (path: string) => string }) | null>(() => (shown ? { ...shown, url: absolute } : null), [shown])
  const rulers = useMemo<Ruler<ReactNode>[]>(
    () =>
      (shown?.lines ?? []).map((line) => ({
        key: line.says,
        from: line.from,
        to: line.to,
        node: (
          <div className="flex flex-col rounded-[6px] border border-panel-edge bg-ground px-[11px] py-[7px] whitespace-nowrap shadow-[0_1px_2px_#182a4a14] in-data-[theme=dark]:shadow-none">
            <span className="text-[13px] leading-[18px] font-medium text-ink">{line.says}</span>
            <span className={`text-[12px] leading-4 ${line.short ? "font-medium text-fail" : "text-muted"}`}>{line.why}</span>
          </div>
        ),
      })),
    [shown]
  )
  return { look, soon: on, rulers, open: () => partId && setOpen(partId), close: () => setOpen(null), on: !!look }
}

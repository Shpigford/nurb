import { useEffect, useState, type ReactNode } from "react"
import { brand, maskOf } from "../brand"
import { elapsedLabel } from "../format"

/** How long a wait is ordinary, in seconds. After it, the page says that it can be left. */
const LONG = 12

/**
 * The stage while there is nothing to show yet but something is being made: what, right now,
 * and how far along when that is known. `done` of `total` is a count of real things and never
 * a guess, so without one there is no bar.
 */
export function StageWaiting({ title, doing, done, total, longer }: {
  title: string
  doing: string
  done?: number | null
  total?: number | null
  /** Said once the wait is long. */
  longer?: ReactNode
}) {
  const [started] = useState(() => performance.now())
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSeconds((performance.now() - started) / 1000), 100)
    return () => clearInterval(timer)
  }, [started])
  const counted = !!done && !!total && done <= total
  return (
    <div className="relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center">
      <span aria-hidden="true" style={maskOf(brand.markOutline)} className="size-14 bg-ink" />
      <div className="flex w-[300px] max-w-full flex-col items-center gap-2">
        <p className="text-label text-on-stage-muted">{title}</p>
        <p role="status" className="max-w-full truncate text-[15px] leading-[22px] text-ink-soft">{doing}</p>
        <div className="flex h-5 w-full items-center gap-3">
          {counted ? (
            <span role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="h-1 flex-1 overflow-hidden rounded-[2px] bg-panel-edge">
              <span className="block h-full origin-left bg-accent transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${done / total})` }} />
            </span>
          ) : (
            <span className="flex flex-1 justify-end">
              <span aria-hidden className="size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />
            </span>
          )}
          <span className={`text-label font-normal text-muted tabular-nums ${counted ? "min-w-11 text-right" : "flex-1 text-left"}`}>
            {counted ? `${done} of ${total}` : elapsedLabel(seconds)}
          </span>
        </div>
        <p className="min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted">{seconds >= LONG ? longer : null}</p>
      </div>
    </div>
  )
}

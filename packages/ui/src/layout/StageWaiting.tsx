import { useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion, usePresence } from "motion/react"
import clsx from "clsx"
import { brand, maskOf } from "../brand"
import { elapsedLabel } from "../format"
import { duration } from "../motion/tokens"
import TapeMeasure from "../motion/TapeMeasure"

/** How long a wait is ordinary, in seconds. After it, the page says that it can be left. */
const LONG = 12
/** How long the tape stays out without a count, in ms. Between two kinds of work there is none for a moment. */
const BETWEEN = 700

type Waits = {
  title: string
  doing: string
  done?: number | null
  total?: number | null
  /** Said once the wait is long. */
  longer?: ReactNode
}

/**
 * The stage while there is nothing to show yet but something is being made: what, right now,
 * and how far along when that is known. `done` of `total` is a count of real things and never
 * a guess, so without one there is no tape measure.
 *
 * It owns its presence, like StageBuilding: flip `open` and what comes next can be there at once.
 * The tape snaps back under it.
 */
export function StageWaiting({ open = true, ...waits }: Waits & { open?: boolean }) {
  return <AnimatePresence>{open ? <Waiting key="waiting" {...waits} /> : null}</AnimatePresence>
}

function Waiting({ title, doing, done, total, longer }: Waits) {
  const [present, gone] = usePresence()
  const [started] = useState(() => performance.now())
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSeconds((performance.now() - started) / 1000), 100)
    return () => clearInterval(timer)
  }, [started])
  // One thing is not a count of anything.
  const known = done != null && !!total && total > 1 && done >= 0 && done <= total
  const [last, setLast] = useState<{ done: number; total: number } | null>(null)
  const [over, setOver] = useState(false)
  useEffect(() => {
    if (known) {
      setLast({ done, total })
      return setOver(false)
    }
    const timer = setTimeout(() => setOver(true), BETWEEN)
    return () => clearTimeout(timer)
  }, [known, done, total])
  const count = known ? { done, total } : last
  const snapped = useRef(false)
  const away = () => {
    if (!present) return gone()
    snapped.current = true
    setLast(null)
  }
  // Without a tape nothing keeps this here.
  useEffect(() => {
    if (!present && !count) gone()
  }, [present, count === null])
  return (
    <div aria-hidden={present ? undefined : true} className={clsx("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", present ? "relative" : "pointer-events-none absolute inset-0")}>
      <span aria-hidden="true" style={maskOf(brand.markOutline)} className="size-14 bg-ink" />
      <div className="flex w-[300px] max-w-full flex-col items-center gap-2">
        <p className="text-label text-on-stage-muted">{title}</p>
        <p role="status" className="max-w-full truncate text-[15px] leading-[22px] text-ink-soft">{doing}</p>
        <div className="relative flex h-9 w-full items-end justify-center">
          {count ? (
            <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3">
              <TapeMeasure {...count} label={title} over={!present || (over && !known)} onGone={away} />
              {/* As wide as it gets, so the tape stays where it is. */}
              <span className="text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums" style={{ minWidth: `${2 * `${count.total}`.length + 2.2}ch` }}>
                {known ? `${done} of ${total}` : null}
              </span>
            </div>
          ) : null}
          {count ? null : (
            <motion.span initial={snapped.current ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: duration.tick }} className="flex h-[18px] w-full items-center gap-3">
              <span className="flex flex-1 justify-end">
                <span aria-hidden className="size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />
              </span>
              <span className="text-label flex-1 text-left font-normal text-muted tabular-nums">{elapsedLabel(seconds)}</span>
            </motion.span>
          )}
        </div>
        <p className="min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted">{seconds >= LONG ? longer : null}</p>
      </div>
    </div>
  )
}

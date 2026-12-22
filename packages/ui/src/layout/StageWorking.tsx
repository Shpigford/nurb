import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { duration, ease } from "../motion/tokens"

const OUT = ease.out as [number, number, number, number]
const FINISHED_MS = 3_000

/** A frame around the window while somebody works on the part. It goes beside the stage's own stacks, not inside one: WebKit paints none of it there. */
export function WorkingFrame({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <AnimatePresence>
      {on ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : duration.settle, ease: OUT }}
          aria-hidden
          data-testid="working-frame"
          className="pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
        />
      ) : null}
    </AnimatePresence>
  )
}

/**
 * Who is at work on the part: a bar naming them, what they are doing and how to stop them. `finished` says a turn that just ended did what it was
 * asked, and the bar says so for a moment.
 */
export function StageWorking({ who, doing, finished = false, onStop }: {
  who?: string | null
  doing?: string
  finished?: boolean
  onStop?: () => void
}) {
  const reduced = useReducedMotion()
  const was = useRef(who)
  const [done, setDone] = useState(false)
  const [stopping, setStopping] = useState(false)
  useEffect(() => {
    const before = was.current
    was.current = who
    setStopping(false)
    if (who || !before || !finished) return setDone(false)
    setDone(true)
    const timer = setTimeout(() => setDone(false), FINISHED_MS)
    return () => clearTimeout(timer)
  }, [who])
  const shown = who ? "working" : done ? "finished" : null
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: reduced ? 0 : duration.settle, ease: OUT },
  }
  return (
    <div role="status" className="pointer-events-none flex max-w-full justify-center empty:hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        {shown ? (
          <motion.div
            key={shown}
            {...fade}
            className="panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]"
          >
            {shown === "working" ? (
              <>
                <span
                  aria-hidden
                  className="size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
                />
                <span className="shrink-0 font-semibold whitespace-nowrap text-ink">{who} is working</span>
                {doing ? <span className="truncate text-muted max-sm:hidden">{doing}</span> : null}
                {onStop ? (
                  <button
                    type="button"
                    disabled={stopping}
                    onClick={() => {
                      setStopping(true)
                      onStop()
                    }}
                    className="ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted"
                  >
                    <span aria-hidden className="size-2 rounded-[1px] bg-current" />
                    {stopping ? "Stopping" : "Stop"}
                  </button>
                ) : (
                  <span className="w-1.5" />
                )}
              </>
            ) : (
              <>
                <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-pass">
                  <path d="M2 7.5L5.5 11L12 3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="pr-2 font-semibold text-ink">Finished</span>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

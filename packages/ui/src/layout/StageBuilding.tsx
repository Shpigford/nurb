import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { elapsedLabel } from "../format"
import { duration, ease } from "../motion/tokens"

const OUT = ease.out as [number, number, number, number]

// While a change rebuilds, the model on the stage is the old one. The pill says so where
// the eye already is, counts the wait, and fills a bar over the last build's time so the
// wait has a length. The bar stops short of full: the new model arriving is what ends it.
// It owns its presence, like the failure banner, so the caller flips `open`.
// `label` names other work the stage is waiting on, and `onStop` ends it.
export function StageBuilding({ open, expected, label = "Rebuilding", onStop }: { open: boolean; expected?: number | null; label?: string; onStop?: () => void }) {
  return <AnimatePresence>{open ? <Pill key="building" expected={expected ?? null} label={label} onStop={onStop} /> : null}</AnimatePresence>
}

function Pill({ expected, label, onStop }: { expected: number | null; label: string; onStop?: () => void }) {
  const reduced = useReducedMotion()
  const [started] = useState(() => performance.now())
  const [seconds, setSeconds] = useState(0)
  const [filling, setFilling] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setSeconds((performance.now() - started) / 1000), 100)
    const frame = requestAnimationFrame(() => setFilling(true))
    return () => {
      clearInterval(timer)
      cancelAnimationFrame(frame)
    }
  }, [started])

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: reduced ? 0 : -6 }}
      // A rebuild that takes a blink is over before there is anything to say about it.
      animate={{ opacity: 1, y: 0, transition: { duration: duration.settle, ease: OUT, delay: 0.15 } }}
      exit={{ opacity: 0, y: reduced ? 0 : -6 }}
      transition={{ duration: duration.settle, ease: OUT }}
      className="panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3"
    >
      <span
        aria-hidden
        className="size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
      />
      <span className="text-label whitespace-nowrap text-ink">{label}</span>
      <span className="text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums">{elapsedLabel(seconds)}</span>
      {onStop ? (
        <button
          type="button"
          title="Stop, and put the old value back"
          onClick={onStop}
          className="text-label pointer-events-auto -mr-1.5 rounded-[4px] px-1.5 py-0.5 font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          Stop
        </button>
      ) : null}
      {expected ? (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-accent/15">
          <span
            className="block h-full origin-left bg-accent ease-out"
            style={{
              transform: `scaleX(${filling ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: reduced ? "0ms" : `${Math.max(0.3, expected) * 1000}ms`,
            }}
          />
        </span>
      ) : null}
    </motion.div>
  )
}

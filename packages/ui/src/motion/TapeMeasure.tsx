import { useEffect, useId, useRef, useState } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { duration, ease } from "./tokens"

const OUT = ease.out as [number, number, number, number]
const BOTH = ease.inOut as [number, number, number, number]

// Where the hook rests at the case and where the job ends, in px.
const CASE = 31
const END = 226
const REACH = END - CASE
/** How long a lower count has to last before the tape goes back to it, in ms. The engine counts each kind of work from the start. */
const SETTLES = 700
/** The least room between two marks. */
const APART = 7

/** Where the marks go: one for each thing, or for every 2, 5, 10 and so on when there are too many to tell apart. */
export function marksOf(total: number): { at: number; long: boolean }[] {
  const steps = [1, 2, 5].flatMap((n) => [n, n * 10, n * 100, n * 1000]).sort((a, b) => a - b)
  const every = steps.find((n) => (REACH / total) * n >= APART) ?? total
  return Array.from({ length: Math.ceil(total / every) - 1 }, (_, i) => ({ at: CASE - 1 + ((i + 1) * every * REACH) / total, long: (i + 1) % 5 === 0 }))
}

/**
 * How far a job is, as a tape measure: `done` of `total` real things. It pulls out as they get done. With `over` it snaps
 * back and calls `onGone`. Nothing may wait for that, so what comes next goes over it.
 */
export default function TapeMeasure({ done, total, label, over = false, onGone }: { done: number; total: number; label: string; over?: boolean; onGone?: () => void }) {
  const still = useReducedMotion() === true
  const clip = useId()
  const x = useMotionValue(CASE)
  const kick = useMotionValue(0)
  const gone = useRef(onGone)
  gone.current = onGone
  const [of, setOf] = useState(total)
  const to = CASE + REACH * Math.min(1, Math.max(0, done / total))
  const latest = useRef({ to, total })
  latest.current = { to, total }
  const aim = useRef(CASE)
  const back = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    if (over) return
    const pull = (slow: boolean) => {
      clearTimeout(back.current)
      back.current = undefined
      aim.current = latest.current.to
      setOf(latest.current.total)
      if (still) x.jump(aim.current)
      else animate(x, aim.current, slow ? { duration: duration.arrive, ease: BOTH } : { duration: duration.settle, ease: OUT })
    }
    if (to >= aim.current) pull(false)
    else back.current ??= setTimeout(() => pull(true), SETTLES)
  }, [to, total, over, still])
  useEffect(() => () => {
    clearTimeout(back.current)
    back.current = undefined
  }, [])

  useEffect(() => {
    if (!over) return
    clearTimeout(back.current)
    back.current = undefined
    aim.current = CASE
    if (still) return gone.current?.()
    let hit: ReturnType<typeof animate> | undefined
    const snap = animate(x, CASE, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        hit = animate(kick, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => gone.current?.() })
      },
    })
    return () => {
      snap.stop()
      hit?.stop()
    }
  }, [over, still])

  const rest = useTransform(x, (x) => Math.min(x + 4, END))
  const wide = useTransform(x, (x) => Math.max(0, x - 24))
  const out = useTransform(x, (x) => (x > CASE + 0.5 ? 1 : 0))
  return (
    <span role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="block shrink-0">
      <svg aria-hidden width="236" height="30" viewBox="0 0 236 30" fill="none" strokeLinecap="round" className="block overflow-visible">
        <g stroke="var(--color-panel-edge)" strokeWidth="1.5">
          <motion.line x1={rest} x2={END} y1="22.5" y2="22.5" />
          <path d={`M${END} 18.5V26.5`} />
        </g>
        <clipPath id={clip}>
          <motion.rect x="24" y="0" width={wide} height="30" />
        </clipPath>
        <motion.g style={{ opacity: out }}>
          <motion.rect x="24" y="17" width={wide} height="9" fill="#FFD25E" stroke="#8A6A1A" />
          <path clipPath={`url(#${clip})`} d={marksOf(of).map(({ at, long }) => `M${at.toFixed(1)} 17.5v${long ? 6 : 3.5}`).join("")} stroke="#4A3A10" strokeLinecap="butt" />
        </motion.g>
        <motion.g style={{ x }}>
          <path d="M0 16V28.5" stroke="#2B3748" strokeWidth="3.4" />
          <path d="M0 16V28.5" stroke="#CBD3DE" strokeWidth="1.4" />
        </motion.g>
        <motion.g style={{ x: kick }} stroke="#A32409" strokeWidth="1.1" strokeLinejoin="round">
          <path d="M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z" fill="#F0421F" />
          <circle cx="14.5" cy="14" r="7" fill="#FF7050" />
          <circle cx="14.5" cy="14" r="2" fill="#A32409" stroke="none" />
        </motion.g>
      </svg>
    </span>
  )
}

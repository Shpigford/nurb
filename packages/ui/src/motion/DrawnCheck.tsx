import { motion, useReducedMotion } from "motion/react"
import { duration, ease } from "./tokens"

const OUT = ease.out as [number, number, number, number]

/** The check that says something is done. With `draw` it is drawn as somebody would, for what has finished just now while they look. */
export default function DrawnCheck({ draw = false, size = 12, className }: { draw?: boolean; size?: number; className?: string }) {
  const still = useReducedMotion() === true
  return (
    <svg aria-hidden data-drawn={draw && !still ? "" : undefined} width={size} height={size} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.path d="m1.76,7.004l2.25,3L10.24,1.746" initial={draw && !still ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: duration.arrive, ease: OUT }} />
    </svg>
  )
}

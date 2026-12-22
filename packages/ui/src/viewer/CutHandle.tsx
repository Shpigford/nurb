import { useRef, type Ref } from "react"
import type { Section } from "./section"

/**
 * The arrow on the edge of a section cut. Dragging it moves the cut through the part. The
 * slider in the bar does the same from the keyboard, so this one stays out of the tab order.
 */
export default function CutHandle({ ref, section, onSection, spot }: {
  ref: Ref<HTMLButtonElement>
  section: Section
  onSection: (section: Section) => void
  /** Which way a drag goes on screen, and how much of the part each pixel is. */
  spot: () => { dir: [number, number]; perPx: number } | null
}) {
  const drag = useRef<{ x: number; y: number; t: number; dir: [number, number]; perPx: number } | null>(null)
  const end = () => { drag.current = null }
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      title="Drag to move the cut"
      className="absolute top-0 left-0 z-20 grid size-9 cursor-grab touch-none place-items-center rounded-full border-[1.5px] border-ink bg-ground text-ink shadow-[var(--shadow-panel)] hover:bg-raised active:cursor-grabbing pointer-coarse:size-11"
      style={{ visibility: "hidden" }}
      onPointerDown={(e) => {
        e.stopPropagation()
        const at = e.button === 0 ? spot() : null
        if (!at) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, y: e.clientY, t: section.t, dir: at.dir, perPx: at.perPx }
      }}
      onPointerMove={(e) => {
        e.stopPropagation()
        const was = drag.current
        if (!was) return
        const along = (e.clientX - was.x) * was.dir[0] + (e.clientY - was.y) * was.dir[1]
        onSection({ ...section, t: Math.max(0, Math.min(1, was.t + along * was.perPx)) })
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        end()
      }}
      onLostPointerCapture={end}
      onPointerCancel={end}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" />
      </svg>
    </button>
  )
}

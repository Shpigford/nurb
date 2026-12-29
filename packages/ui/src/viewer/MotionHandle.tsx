import { useRef, useState, type Ref } from "react"
import { useSizeSaid } from "../unit"
import { motionUnit, nearestFrame, slides, type MotionTrack } from "./assemblyMotion"

/** Where one motion's handle and its number stand on screen. */
export interface HandleEls {
  handle: HTMLButtonElement | null
  tag: HTMLDivElement | null
}

/**
 * The handle beside what moves: curved arrows on a hinge, straight ones on a slide. It is drawn small, and answers the pointer all round. Dragging it takes
 * the piece along its own path, to the positions that were checked, and the number beside it says
 * where. The slider in the Move bar does the same from the keyboard, so this one stays out of the tab order.
 */
export default function MotionHandle({ ref, track, frame, path, onSeek }: {
  ref: Ref<HandleEls>
  track: MotionTrack
  frame: number
  /** Where a hand on it would be at each position, on screen now. */
  path: () => { x: number; y: number }[]
  onSeek: (frame: number) => void
}) {
  const els = useRef<HandleEls>({ handle: null, tag: null })
  const drag = useRef<{ id: number; dx: number; dy: number; frame: number } | null>(null)
  // A click that moved nothing was meant for the part under the handle, so it goes on to the stage.
  const sought = useRef(false)
  const [held, setHeld] = useState(false)
  const end = () => {
    drag.current = null
    setHeld(false)
  }
  const hold = (key: keyof HandleEls) => (el: HTMLElement | null) => {
    ;(els.current as unknown as Record<string, HTMLElement | null>)[key] = el
    if (typeof ref === "function") ref(els.current)
    else if (ref) ref.current = els.current
  }
  const slide = slides(track)
  const said = useSizeSaid()
  const unit = motionUnit(track)
  const moved = track.positions[frame] !== track.at
  const at = Number(track.positions[frame].toFixed(unit === "mm" ? 1 : 0))
  return (
    <>
      <button
        ref={hold("handle")}
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        data-motion={track.name}
        title={slide ? "Drag to slide it" : "Drag to swing it"}
        className="group absolute top-0 left-0 z-20 grid size-8 cursor-grab touch-none place-items-center rounded-full outline-none active:cursor-grabbing pointer-coarse:size-11"
        style={{ visibility: "hidden" }}
        onPointerDown={(e) => {
          sought.current = false
          if (e.button !== 0) return
          const here = path()[frame]
          const ground = e.currentTarget.offsetParent?.getBoundingClientRect()
          if (!here || !ground) return
          e.currentTarget.setPointerCapture(e.pointerId)
          // The handle can stand off the path, kept clear of a panel, so what counts is how far the hand goes.
          drag.current = { id: e.pointerId, dx: here.x - (e.clientX - ground.left), dy: here.y - (e.clientY - ground.top), frame }
          setHeld(true)
        }}
        onPointerMove={(e) => {
          e.stopPropagation()
          const was = drag.current
          const ground = e.currentTarget.offsetParent?.getBoundingClientRect()
          if (!was || was.id !== e.pointerId || !ground) return
          const next = nearestFrame(path(), was.frame, e.clientX - ground.left + was.dx, e.clientY - ground.top + was.dy)
          if (next === was.frame) return
          was.frame = next
          sought.current = true
          onSeek(next)
        }}
        onPointerUp={(e) => {
          if (sought.current) e.stopPropagation()
          end()
        }}
        // A wheel over it zooms, the same as anywhere else on the stage.
        onWheel={(e) => e.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", e.nativeEvent))}
        onLostPointerCapture={end}
        onPointerCancel={end}
      >
        <span className="grid size-[18px] place-items-center rounded-full border border-panel-edge bg-ground text-ink-soft shadow-[var(--shadow-control)] transition-colors group-hover:border-ink group-hover:text-ink group-active:border-ink group-active:text-ink pointer-coarse:size-6">
        <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={slide ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12"} />
        </svg>
        </span>
      </button>
      <div
        ref={hold("tag")}
        aria-hidden="true"
        data-motion-at={track.name}
        hidden={!held && !moved}
        className="mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink"
        style={{ visibility: "hidden" }}
      >
        {unit === "mm" ? said(at) : `${at}°`}
      </div>
    </>
  )
}

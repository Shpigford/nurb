import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Icon, cue, decimals, rangeFor, tidy, type Param } from "@nurb/ui"

/** Travel before a press on the name counts as a drag rather than a click. */
const DRAG_PX = 3
/** Quiet enough that a fast drag ticks, not buzzes, as on the rail. */
const TICK_MS = 60

/**
 * One of the part's main sizes, standing on the edge it measures. The arrows nudge it a
 * step (shift for ten), the number is typed into, and the name drags along the edge.
 * Every change goes out through `onValue`, the same path the rail's slider takes.
 */
export function SizeTag({ param, value, onValue, onRelease }: { param: Param; value: number; onValue: (value: number) => void; onRelease?: () => void }) {
  const range = rangeFor(param, false)
  const step = Math.min(range.step, 10 ** -decimals(param.default as number))
  // The rail's range is soft, so only a declared bound or zero stops a size.
  const floor = param.min ?? step
  const bound = (v: number) => Math.min(param.max ?? Infinity, Math.max(floor, v))
  // A drag and the arrows land on the grid; a typed number is kept as typed.
  const clamp = (v: number) => tidy(bound(v), step)
  const places = Math.max(1, -Math.floor(Math.log10(step)), decimals(value))
  const shown = value.toFixed(places)
  const [text, setText] = useState<string | null>(null)
  const drag = useRef<{ x: number; y: number; from: number; dir: [number, number]; pxMm: number; moved: boolean } | null>(null)
  const ticked = useRef(0)
  const name = param.name.replace(/_/g, " ")

  const nudge = (steps: number) => {
    const next = clamp(value + steps * step)
    if (next !== value) onValue(next)
  }

  const commit = () => {
    const parsed = Number(text)
    setText(null)
    // Focusing and leaving the field is not an edit.
    if (text === null || text === shown || text.trim() === "" || !Number.isFinite(parsed)) return
    const next = bound(parsed)
    if (next !== value) onValue(next)
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") commit()
    if (e.key === "Escape") setText(null)
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault()
      setText(null)
      nudge((e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1))
    }
  }

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    // The viewer writes the edge's screen direction and scale onto the tag's holder.
    const holder = e.currentTarget.closest<HTMLElement>("[data-px-mm]")
    const pxMm = Number(holder?.dataset.pxMm)
    if (!holder || !(pxMm > 0)) return
    drag.current = { x: e.clientX, y: e.clientY, from: value, dir: [Number(holder.dataset.dx), Number(holder.dataset.dy)], pxMm, moved: false }
    // Captured at once, so a flick off the small name still ends where it started.
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const held = drag.current
    if (!held || !e.buttons) return
    const dx = e.clientX - held.x
    const dy = e.clientY - held.y
    if (!held.moved) {
      if (Math.hypot(dx, dy) < DRAG_PX) return
      held.moved = true
    }
    const next = clamp(held.from + (dx * held.dir[0] + dy * held.dir[1]) / held.pxMm)
    if (next === value) return
    onValue(next)
    const now = Date.now()
    if (now - ticked.current >= TICK_MS) {
      ticked.current = now
      cue("tick")
    }
  }
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current?.moved) onRelease?.()
    drag.current = null
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const arrow =
    "flex h-full w-[22px] shrink-0 items-center justify-center text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
  return (
    <div
      role="group"
      aria-label={`${name} size`}
      className="mono-caption flex h-6 items-stretch whitespace-nowrap rounded-[3px] border border-ink bg-ground text-ink shadow-sm"
    >
      <button type="button" className={`${arrow} border-r border-line`} title={`Make ${name} smaller (shift for ten steps)`} aria-label={`Decrease ${name}`} onClick={(e) => nudge(e.shiftKey ? -10 : -1)}>
        <Icon name="minus" />
      </button>
      <span className="flex items-center gap-1.5 px-2">
        <button
          type="button"
          title={`Drag along the edge to change ${name}`}
          className="cursor-ew-resize touch-none text-muted uppercase [letter-spacing:0.06em] hover:text-ink"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onLostPointerCapture={() => (drag.current = null)}
        >
          {name}
        </button>
        <input
          value={text ?? shown}
          onFocus={(e) => {
            setText(shown)
            e.currentTarget.select()
          }}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={onKey}
          inputMode="decimal"
          aria-label={`${name} in mm`}
          style={{ width: `${Math.max(shown.length, (text ?? "").length, 3) + 0.5}ch` }}
          className="mono-value rounded-[2px] border-0 bg-transparent p-0 text-right font-medium text-ink focus:bg-raised focus:outline-1 focus:outline-accent"
        />
        <span className="text-faint">mm</span>
      </span>
      <button type="button" className={`${arrow} border-l border-line`} title={`Make ${name} bigger (shift for ten steps)`} aria-label={`Increase ${name}`} onClick={(e) => nudge(e.shiftKey ? 10 : 1)}>
        <Icon name="plus" />
      </button>
    </div>
  )
}

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Icon, cue, decimals, rangeFor, tidy, typedNumber, paramWords, saidIn, type Param } from "@nurb/ui"

/** Travel before a press on the name counts as a drag rather than a click. */
const DRAG_PX = 3
/** Quiet enough that a fast drag ticks, not buzzes, as on the rail. */
const TICK_MS = 60

/**
 * One of the part's main sizes, standing on the edge it measures. The arrows nudge it a
 * step (shift for ten), the number is typed into, and the name drags along the edge.
 * Every change goes out through `onValue`, the same path its number box takes.
 */
export function SizeTag({ param, value, onValue, onDrag }: {
  param: Param
  value: number
  onValue: (value: number) => void
  /** The name is held, and then let go. */
  onDrag?: (active: boolean) => void
}) {
  const range = rangeFor(param, param.kind === "int")
  const said = saidIn(param)
  const step = param.kind === "int" ? 1 : said ? said.step : Math.min(range.step, 10 ** -decimals(param.default as number))
  // The rail's range is soft, so only a declared bound or zero stops a size.
  const floor = param.min ?? step
  const bound = (v: number) => Math.min(param.max ?? Infinity, Math.max(floor, v))
  // A drag and the arrows land on the grid; a typed number is kept as typed.
  const clamp = (v: number) => (said ? said.snap(bound(v)) : tidy(bound(v), step))
  const places = Math.max(1, -Math.floor(Math.log10(step)), decimals(value))
  const shown = said ? said.text(value) : value.toFixed(places)
  const [text, setText] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; from: number; dir: [number, number]; pxMm: number; moved: boolean } | null>(null)
  const ticked = useRef(0)
  const name = param.name.replace(/_/g, " ")

  const cancel = () => {
    const held = drag.current
    drag.current = null
    if (!held) return
    if (held.moved) onValue(held.from)
    onDrag?.(false)
  }

  useEffect(() => {
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && drag.current) {
        event.preventDefault()
        cancel()
      }
    }
    window.addEventListener("keydown", escape, true)
    return () => window.removeEventListener("keydown", escape, true)
  })

  // A build landing mid-drag can take the tag off the part. The hold ends with it.
  const letGo = useRef(onDrag)
  letGo.current = onDrag
  useEffect(() => () => { if (drag.current) letGo.current?.(false) }, [])

  const nudge = (steps: number) => {
    const next = clamp(value + steps * step)
    if (next !== value) onValue(next)
  }

  const commit = () => {
    const parsed = said ? said.read(text ?? "") : typedNumber(text ?? "")
    setText(null)
    // Focusing and leaving the field is not an edit.
    if (text === null || text === shown || said?.same(text, value) || !Number.isFinite(parsed)) return
    const next = bound(param.kind === "int" ? Math.round(parsed) : parsed)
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
    if (e.button !== 0 || drag.current) return
    // The viewer writes the edge's screen direction and scale onto the tag's holder.
    const holder = e.currentTarget.closest<HTMLElement>("[data-px-mm]")
    const pxMm = Number(holder?.dataset.pxMm)
    if (!holder || !(pxMm > 0)) {
      input.current?.focus()
      return
    }
    onDrag?.(true)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: value, dir: [Number(holder.dataset.dx), Number(holder.dataset.dy)], pxMm, moved: false }
    // Captured at once, so a flick off the small name still ends where it started.
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const held = drag.current
    if (!held || held.id !== e.pointerId || !e.buttons) return
    const dx = e.clientX - held.x
    const dy = e.clientY - held.y
    if (!held.moved) {
      if (Math.hypot(dx, dy) < DRAG_PX) return
      held.moved = true
    }
    const by = (dx * held.dir[0] + dy * held.dir[1]) / held.pxMm / (said ? param.mm! : 1)
    const next = said && Math.abs(by) < step / 2 ? held.from : clamp(held.from + by)
    if (next === value) return
    onValue(next)
    const now = Date.now()
    if (now - ticked.current >= TICK_MS) {
      ticked.current = now
      cue("tick")
    }
  }
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current?.id !== e.pointerId) return
    if (!drag.current.moved) input.current?.focus()
    onDrag?.(false)
    drag.current = null
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const arrow =
    "flex h-full w-[24px] pointer-coarse:w-11 shrink-0 items-center justify-center text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
  return (
    <div
      role="group"
      aria-label={`${name} size`}
      className="text-caption flex h-[26px] items-stretch whitespace-nowrap rounded-[4px] border border-ink bg-ground text-ink shadow-sm"
    >
      <button type="button" className={`${arrow} border-r border-line`} title={`Make ${name} smaller (shift for ten steps)`} aria-label={`Decrease ${name}`} onClick={(e) => nudge(e.shiftKey ? -10 : -1)}>
        <Icon name="minus" />
      </button>
      <span className="flex items-center gap-1.5 px-2">
        <button
          type="button"
          title={`Drag to change ${name} or tap to type`}
          onClick={(e) => { if (e.detail === 0) input.current?.focus() }}
          className="h-full cursor-ew-resize touch-none font-medium text-ink-soft hover:text-ink"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={(e) => { if (drag.current?.id === e.pointerId) cancel() }}
          onLostPointerCapture={(e) => { if (drag.current?.id === e.pointerId) cancel() }}
        >
          {paramWords(param)}
        </button>
        <input
          ref={input}
          value={text ?? shown}
          onFocus={(e) => {
            setText(shown)
            e.currentTarget.select()
          }}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={onKey}
          inputMode="decimal"
          aria-label={`${name} in ${said?.unit === "in" ? "inches" : "mm"}`}
          style={{ width: `${Math.max(shown.length, (text ?? "").length, 3) + 0.5}ch` }}
          className="mono-value h-full rounded-[2px] border-0 bg-transparent p-0 text-right font-medium text-ink focus:bg-raised focus:outline-1 focus:outline-accent"
        />
        <span className="text-muted">{said?.unit ?? "mm"}</span>
      </span>
      <button type="button" className={`${arrow} border-l border-line`} title={`Make ${name} bigger (shift for ten steps)`} aria-label={`Increase ${name}`} onClick={(e) => nudge(e.shiftKey ? 10 : 1)}>
        <Icon name="plus" />
      </button>
    </div>
  )
}

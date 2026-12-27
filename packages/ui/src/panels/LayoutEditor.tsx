import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react"
import clsx from "clsx"
import Icon from "../Icon"
import { words } from "../format"
import type { Param } from "../types"
import { closure, compartments, inside, join, MOST, parse, serialize, split, withCols, withRows, type Grid, type Span } from "./layoutGrid"

// The plan's width inside its box in the print card, the tallest it may grow, and the gap
// that stands for the walls between compartments.
const WIDE = 198
const HINT_KEY = "nurb.layout-hint"
const TALL = 220
const GAP = 4

/**
 * A layout parameter drawn as the tray seen from above, back at the top. Drag across
 * cells (or click one, shift-click another) to pick them, then join them into one
 * compartment or split a compartment back into its cells. Each edit goes out as the
 * layout text. The row it opens under says its name and how many compartments there are.
 */
export default function LayoutEditor({
  param,
  value,
  footprint,
  sizes,
  onValue,
}: {
  param: Param
  value: string
  /** The part's size across and deep in mm, so the plan has the tray's proportions. */
  footprint?: [number, number] | null
  /** Each compartment's inside size in mm, by name, measured by a build of this exact layout. */
  sizes?: Record<string, [number, number]> | null
  onValue: (value: string) => void
}) {
  // Said once, the first time somebody opens one there.
  const [hint] = useState(() => {
    try {
      const first = !localStorage.getItem(HINT_KEY)
      localStorage.setItem(HINT_KEY, "1")
      return first
    } catch {
      return false
    }
  })
  const grid = useMemo(() => parse(value), [value])
  const [picked, setPicked] = useState<Span | null>(null)
  const anchor = useRef<{ col: number; row: number } | null>(null)
  const plan = useRef<HTMLDivElement>(null)
  // A layout changed from elsewhere (a saved size, the agent) may not have the
  // cells the old pick named.
  useEffect(() => setPicked(null), [value])

  if (!grid) {
    // Written by hand into something this cannot draw: say so rather than guess.
    return (
      <p className="p-2 text-xs leading-4 text-ink-soft">This layout cannot be drawn. Ask in the chat to fix it.</p>
    )
  }

  const cols = grid[0].length
  const rows = grid.length
  const [w, d] = footprint && footprint[0] > 0 && footprint[1] > 0 ? footprint : [cols, rows]
  const scale = Math.min(WIDE / w, TALL / d)
  const width = Math.round(w * scale)
  const height = Math.round(d * scale)
  const cellW = (width - GAP) / cols
  const cellH = (height - GAP) / rows
  const all = compartments(grid)
  const span = picked ? closure(grid, picked) : null
  const chosen = span ? inside(grid, span) : []
  const joinable = chosen.length > 1
  const lone = chosen.length === 1 && chosen[0].cols * chosen[0].rows > 1 ? chosen[0] : null
  const isPicked = (name: string) => chosen.some((c) => c.name === name)
  const mm = (name: string) => {
    const s = sizes?.[name]
    return s ? `${Math.round(s[0])} × ${Math.round(s[1])}` : null
  }

  const commit = (next: Grid | null) => {
    if (!next) return
    setPicked(null)
    const text = serialize(next)
    if (text !== value) onValue(text)
  }

  const cellAt = (e: PointerEvent) => {
    const box = plan.current!.getBoundingClientRect()
    const col = Math.min(cols - 1, Math.max(0, Math.floor((e.clientX - box.left - GAP / 2) / cellW)))
    const row = Math.min(rows - 1, Math.max(0, Math.floor((e.clientY - box.top - GAP / 2) / cellH)))
    return { col, row }
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const at = cellAt(e)
    // Shift extends what is picked, the way a list does.
    const from = e.shiftKey && picked ? { col: picked.c0, row: picked.r0 } : at
    anchor.current = from
    setPicked({ c0: from.col, r0: from.row, c1: at.col, r1: at.row })
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!anchor.current || !e.buttons) return
    const at = cellAt(e)
    setPicked({ c0: anchor.current.col, r0: anchor.current.row, c1: at.col, r1: at.row })
  }
  const onUp = () => {
    anchor.current = null
  }

  const counter = (label: string, count: number, set: (n: number) => Grid | null) => (
    <div className="flex h-7 min-w-0 flex-1 items-center justify-between rounded-control border border-line text-xs whitespace-nowrap text-ink-soft">
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        disabled={count <= 1}
        onClick={() => commit(set(count - 1))}
        className="size-6 shrink-0 rounded-control text-muted hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
      >
        <Icon name="minus" className="mx-auto" />
      </button>
      <span className="tabular-nums">
        {count} {label}
      </span>
      <button
        type="button"
        aria-label={`More ${label}`}
        disabled={count >= MOST}
        onClick={() => commit(set(count + 1))}
        className="size-6 shrink-0 rounded-control text-muted hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
      >
        <Icon name="plus" className="mx-auto" />
      </button>
    </div>
  )

  return (
    <div className="flex flex-col gap-2 p-2" role="group" aria-label={`${words(param.name)}: ${all.length} compartments`}>
      <div className="flex flex-col items-center">
        <div
          ref={plan}
          data-testid="layout-plan"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={(e) => {
            if (e.key === "Escape") setPicked(null)
          }}
          className="relative touch-none rounded-[6px] border-[1.5px] border-transparent select-none"
          style={{ width: width + 3, height: height + 3 }}
        >
          {all.map((c) => {
            const tileW = c.cols * cellW - GAP
            const tileH = c.rows * cellH - GAP
            const label = mm(c.name)
            // About 6px a character at 11px; a tile too small for its size shows it once picked.
            const fits = label && tileW >= label.length * 6 + 8 && tileH >= 18
            return (
              <button
                key={c.name}
                type="button"
                aria-pressed={isPicked(c.name)}
                aria-label={label ? `Compartment ${label} mm` : `Compartment ${c.cols} by ${c.rows} ${c.cols * c.rows === 1 ? "cell" : "cells"}`}
                // Pointer picking happens on the plan; this is the keyboard's way in.
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return
                  e.preventDefault()
                  const one = { c0: c.col, r0: c.row, c1: c.col + c.cols - 1, r1: c.row + c.rows - 1 }
                  setPicked(e.shiftKey && picked ? { c0: Math.min(picked.c0, one.c0), r0: Math.min(picked.r0, one.r0), c1: Math.max(picked.c1, one.c1), r1: Math.max(picked.r1, one.r1) } : one)
                }}
                className={clsx(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  isPicked(c.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                )}
                style={{
                  left: GAP / 2 + c.col * cellW + GAP / 2,
                  top: GAP / 2 + c.row * cellH + GAP / 2,
                  width: tileW,
                  height: tileH,
                }}
              >
                {fits ? label : null}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex gap-1.5">
        <button
          type="button"
          disabled={!joinable}
          onClick={() => span && commit(join(grid, span))}
          className={clsx(
            "h-7 flex-1 rounded-control text-xs font-medium transition-colors",
            joinable ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          )}
        >
          {joinable ? `Join ${chosen.length}` : "Join"}
        </button>
        <button
          type="button"
          disabled={!lone}
          onClick={() => lone && commit(split(grid, lone.name))}
          className={clsx(
            "h-7 flex-1 rounded-control text-xs transition-colors",
            lone ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          )}
        >
          Split
        </button>
      </div>
      <div className="flex gap-1.5">
        {counter("across", cols, (n) => withCols(grid, n))}
        {counter("deep", rows, (n) => withRows(grid, n))}
      </div>
      {hint && !span ? <p className="text-xs leading-4 text-muted">Drag across compartments to join them.</p> : null}
    </div>
  )
}

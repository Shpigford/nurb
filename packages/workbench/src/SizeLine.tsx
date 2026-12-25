import { Fragment, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import clsx from "clsx"
import { Button, decimals, readSize, rangeFor, saidIn, tidy, unitOf, type Param } from "@nurb/ui"
import type { Axis } from "./sizeHandles"
import { lineText, nameOf, valueSaid, wasSaid, type TypedRow } from "./useTypedSizes"

/** One of the three numbers. Without `param` nothing here can say which size drives it, so it is only read. */
export interface LineSize {
  axis: Axis
  /** What the part measures along it, in mm. */
  mm: number
  /** The size that is this number, said in the line's unit, and what it is set to. */
  param?: Param
  value?: number
  /** There is no shape at this number, or it is past what the size can be. */
  bad?: boolean
}

const HINT_KEY = "nurb.size-hint"
const HINTS = 3

/** Whether to say what Enter and Tab do, which somebody has read after three times. */
function hintLeft(): boolean {
  try {
    const seen = Number(localStorage.getItem(HINT_KEY)) || 0
    if (seen >= HINTS) return false
    localStorage.setItem(HINT_KEY, String(seen + 1))
    return true
  } catch {
    return false
  }
}

const stepOf = (param: Param, value: number) =>
  param.kind === "int" ? 1 : saidIn(param)?.step ?? Math.min(rangeFor(param, false).step, 10 ** -decimals(value), 1)

/** Why a number can't be this size, with the one it can be. Null when it can. */
export function limitOf(param: Param, value: number): { why: string; near?: number } | null {
  const said = (v: number) => valueSaid(param, v)
  if (param.max !== undefined && value > param.max) return { why: `${said(param.max)} is the most.`, near: param.max }
  if (param.min !== undefined && value < param.min) return { why: `${said(param.min)} is the least.`, near: param.min }
  if (value <= 0 && (param.default as number) > 0) return { why: `${nameOf(param)} has to be more than 0.` }
  return null
}

/**
 * The part's size over the button, where a number that a size drives can be typed in. One click takes the whole
 * number, Enter or leaving it saves, Escape puts it back and Tab goes on to the next.
 */
export default function SizeLine({ sizes, unit, fading, onPoint, onTyping, onSave }: {
  sizes: LineSize[]
  unit?: "in"
  fading?: boolean
  /** The number under the pointer, for the part to show what it measures. */
  onPoint: (axis: Axis | null) => void
  /** Where the number being typed would put it, or null when nobody types. */
  onTyping: (axis: Axis | null, value: number | null) => void
  onSave: (axis: Axis, value: number) => void
}) {
  const [open, setOpen] = useState<Axis | null>(null)
  const [hint, setHint] = useState(false)
  return (
    <div>
      {open && hint ? <p className="pb-[9px] text-xs leading-4 text-muted">Enter to change it, Tab for the next size</p> : null}
      <div role="group" aria-label="Size of the part" className={clsx("mono-value flex h-4 items-center gap-[7px] transition-opacity", fading && !open && "opacity-50")}>
        {sizes.map((size, i) => (
          <Fragment key={size.axis}>
            {i > 0 ? <span aria-hidden="true" className="font-normal text-muted">×</span> : null}
            {size.param && typeof size.value === "number" ? (
              <SizeField
                param={size.param}
                value={size.value}
                shown={lineText(size.value * (size.param.mm ?? 1), unit)}
                bad={size.bad}
                onOpen={(on) => {
                  setOpen((was) => (on ? size.axis : was === size.axis ? null : was))
                  // Tab goes from one to the next without closing the line, so that is still the same time.
                  if (on && open === null) setHint(hintLeft())
                }}
                onPoint={(on) => onPoint(on ? size.axis : null)}
                onTyping={(value) => onTyping(value === null ? null : size.axis, value)}
                onSave={(value) => onSave(size.axis, value)}
              />
            ) : (
              <span className="text-ink">{lineText(size.mm, unit)}</span>
            )}
          </Fragment>
        ))}
        <span className="font-normal text-muted">{unit ?? "mm"}</span>
      </div>
    </div>
  )
}

/** One number that can be typed in. It is a text field all along, so Tab, screen readers and undo know what it is. */
export function SizeField({ param, value, shown, label, bad, onOpen, onPoint, onTyping, onSave }: {
  param: Param
  value: number
  /** What it reads at rest, which can say less than it holds. */
  shown?: string
  /** What to call it, where its own name says too little. */
  label?: string
  bad?: boolean
  onOpen?: (on: boolean) => void
  onPoint?: (on: boolean) => void
  onTyping: (value: number | null) => void
  onSave: (value: number) => void
}) {
  const own = saidIn(param)?.text(value) ?? String(+value.toFixed(4))
  const [text, setText] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  // Escape and Enter both leave the field, and only one of them has anything left to save.
  const left = useRef(false)
  const typing = text !== null
  const reads = text ?? shown ?? own

  // The whole number is taken after the field has it, because the short one can be another number.
  useLayoutEffect(() => {
    if (typing) input.current?.select()
  }, [typing])

  const read = (typed: string): number | null => {
    if (typed.trim() === own || saidIn(param)?.same(typed, value)) return value
    const next = readSize(param, typed)
    if (!Number.isFinite(next)) return null
    return param.kind === "int" ? Math.round(next) : next
  }
  const type = (next: string) => {
    setText(next)
    const number = read(next)
    onTyping(number !== null && number > 0 ? number : value)
  }
  const close = (save: boolean) => {
    if (left.current) return
    left.current = true
    const next = save && text !== null ? read(text) : null
    setText(null)
    onTyping(null)
    onOpen?.(false)
    if (next !== null && next !== value) onSave(next)
  }
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      close(event.key === "Enter")
      event.currentTarget.blur()
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault()
      const from = read(text ?? own) ?? value
      const step = stepOf(param, from)
      const by = (event.key === "ArrowUp" ? 1 : -1) * (event.shiftKey ? 10 : 1) * step
      const said = saidIn(param)
      const next = said ? said.snap(from + by) : tidy(from + by, step)
      const kept = Math.min(param.max ?? Infinity, Math.max(param.min ?? (value > 0 ? step : -Infinity), next))
      type(said ? said.text(kept) : String(kept))
    }
  }

  const words = unitOf(param)
  return (
    <span data-size-line className={clsx("group/size relative inline-flex h-4 items-center", bad && !typing && "mx-[6px]")} onPointerEnter={(e) => e.pointerType !== "touch" && onPoint?.(true)} onPointerLeave={() => onPoint?.(false)}>
      {/* What makes it easy to hit, without making the row higher. */}
      <span
        aria-hidden="true"
        className={clsx(
          "absolute rounded-[3px]",
          typing
            ? "-inset-y-1 -inset-x-px border-2 border-accent bg-ground"
            : bad
              ? "-inset-y-1 -inset-x-[7px] border-2 border-fail"
              : "-inset-x-[5px] -inset-y-[3px] transition-colors group-hover/size:bg-raised"
        )}
      />
      {/* The line's whole height answers, and more under a finger. */}
      <label aria-hidden="true" className="absolute -inset-x-[3px] -inset-y-2 cursor-pointer group-focus-within/size:hidden pointer-coarse:-inset-y-3.5" onPointerDown={(event) => { event.preventDefault(); input.current?.focus() }} />
      <input
        ref={input}
        value={reads}
        inputMode={param.kind === "int" ? "numeric" : "text"}
        autoComplete="off"
        spellCheck={false}
        aria-label={label ?? `${nameOf(param)}${words === "mm" ? " in mm" : words === "in" ? " in inches" : words === "°" ? " in degrees" : ""}`}
        aria-invalid={bad || undefined}
        style={{ width: `calc(${Math.max(reads.length, 1)}ch + ${typing ? 14 : 0}px)` }}
        onPointerDown={(event) => {
          // A press that would put the cursor in the middle takes the whole number instead. The next one is the cursor's.
          if (event.button !== 0 || document.activeElement === event.currentTarget) return
          event.preventDefault()
          event.currentTarget.focus()
        }}
        onFocus={() => {
          left.current = false
          setText(own)
          onOpen?.(true)
          onTyping(value)
        }}
        onChange={(event) => type(event.target.value)}
        onBlur={() => close(true)}
        onKeyDown={onKey}
        className={clsx(
          "relative box-border h-4 cursor-text border-0 bg-transparent text-left text-ink caret-accent outline-none select-text selection:bg-accent/18 selection:text-ink",
          "[&:not(:focus)]:cursor-pointer",
          typing ? "px-[7px]" : "p-0"
        )}
      />
      {/* The dashed line that says it can be changed. */}
      {!typing && !bad ? <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-0.5 border-b border-dashed border-panel-edge group-hover/size:opacity-0" /> : null}
    </span>
  )
}

/** What the last typed size did, with the way back. */
export function SizeRow({ row, onUndo, onUse, onAgain }: { row: TypedRow | null; onUndo: () => void; onUse: (param: Param, value: number) => void; onAgain: () => void }) {
  const link = "shrink-0 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  const near = row?.kind === "held" ? row.near : undefined
  return (
    <div role="status" className="text-xs leading-4 empty:hidden">
      {row ? (
        <div className="border-b border-line px-3.5">
          <div className={clsx("flex min-h-9 items-center gap-2", row.kind === "note" && "py-2")}>
            <span className={clsx("min-w-0 flex-1", row.kind === "held" ? "font-semibold text-fail" : "text-muted")}>
              {row.kind === "saved" ? wasSaid(row.param, row.from)
                : row.kind === "held" ? "Not saved yet"
                : row.kind === "lost" ? "Not saved. Try again."
                : row.text}
            </span>
            {row.kind === "saved" || row.kind === "held" ? (
              <button type="button" onClick={onUndo} title={row.param.kind === "layout" ? "Put it back the way it was" : `Put ${nameOf(row.param).toLowerCase()} back to ${valueSaid(row.param, row.from)}`} className={link}>Undo</button>
            ) : row.kind === "lost" ? (
              <button type="button" onClick={onAgain} className={link}>Try again</button>
            ) : null}
          </div>
          {row.kind === "held" ? <p className="-mt-0.5 pb-2.5 break-words text-ink">{row.why.replace(/(\d) mm\b/g, "$1\u00a0mm")}</p> : null}
          {row.kind === "held" && near !== undefined ? (
            <div className="pb-2.5"><Button variant="ink" onClick={() => onUse(row.param, near)}>Use {valueSaid(row.param, near)}</Button></div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import clsx from "clsx"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Button from "../Button"
import Icon from "../Icon"
import LoadingButton from "../motion/LoadingButton"
import { duration, ease } from "../motion/tokens"
import { DetentMarks, useSliderDetents } from "../motion/useSliderDetents"
import { words } from "../format"
import { cue } from "../sound"
import type { BuildStats, Param, Params, FontChoice, Variant } from "../types"
import FontPicker from "./FontPicker"
import LayoutEditor from "./LayoutEditor"
import { VariantNamer } from "./VariantPicker"
import {
  adjustable,
  choiceRows,
  countName,
  isCount,
  decimals,
  detentsFor,
  dirtyValues,
  paramLayout,
  rangeFor,
  restLabel,
  splitParams,
  unitOf,
  TEXT_MAX,
  tidy,
  type Fold,
  type Measurement,
} from "./paramsState"

// motion wants a tuple; ease.out is a plain number[].
const OUT = ease.out as [number, number, number, number]

// No part declares a unit. Every dimension the engine reports is millimetres.
const UNIT = "mm"

// Horizontal travel that buys one step when scrubbing the number field.
const SCRUB_PX = 4
// Quiet enough that a fast scrub ticks, not buzzes.
const TICK_MS = 60
// How far past the end of the track a drag has to travel before it counts as a
// push rather than a thumb parked on the last stop.
const OVERSHOOT_PX = 6

export interface ParamsPanelProps {
  holes?: BuildStats["hole_controls"]
  revealSize?: { param: string }
  onSizeHighlight?: (source: "focus" | "hover", name?: string) => void
  params: Param[]
  /** Whether the sizes are open under the choices. Without `onOpen` there is no row to close them with. */
  open?: boolean
  onOpen?: (open: boolean) => void
  /** Leads the card: a part's saved variants. */
  top?: ReactNode
  /** Rows about the part itself, under its sizes. */
  details?: ReactNode
  /** Session values keyed by parameter name; anything missing reads its default. */
  values: Params
  onChange: (values: Params) => void
  /** A slider or a number is held, and then let go wherever the pointer ends up. */
  onHold?: (held: boolean) => void
  /** The edited values only, keyed by name. An untouched panel never gets here. */
  onApply: (values: Params) => void
  /** The last build's numbers, for a layout's compartments. */
  stats?: BuildStats | null
  /** A build that failed at these values; the panel keeps showing the controls. */
  error?: string | null
  /** What Apply said, once it landed. */
  note?: string | null
  /** The project's logos and drawings, for an artwork parameter's tiles, and the way to add one. */
  artwork?: ArtworkSource
  /** Asks the agent for colors. Given only where there is a chat to ask in. */
  onSuggestColors?: (hasColors: boolean) => void
  /** The part's saved variants, so naming one can say when it replaces another. Picking them is VariantPicker's, in the rail's title. */
  variants?: Variant[]
  onSaveVariant?: (name: string) => Promise<void>
  /** The fonts a part can name, from GET /api/fonts. A font choice draws each one in its face. */
  fonts?: FontChoice[]
}

export interface ArtworkSource {
  /** Each kept drawing by name, with the URL of its outlines as a part gets them. */
  kept: { name: string; picture: string }[]
  /** Keeps a file with the project and answers the name it was kept under. */
  onAdd: (file: File) => Promise<string>
}

function dimensions(size: number[]): string {
  return size.map((n) => Math.round(n * 10) / 10).join(" × ") + " mm"
}

function formatValue(value: number, int: boolean, step: number): string {
  return int ? String(Math.round(value)) : String(tidy(value, step))
}

/** "holster.stl and truck_insert.stl", the names the person attached them under. */
export function meshNames(paths: string[]): string {
  const names = paths.map((path) => path.split("/").pop() ?? path)
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

function SectionRule({ children }: { children: string }) {
  return (
    <div className="chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2">
      <span className="text-caption text-faint">{children}</span>
      <span className="h-px flex-1 bg-line-soft" />
    </div>
  )
}

// A group the part declared, folded under its heading. A folded group holding a
// changed value shows the same dot a changed row does, so nothing moved is hidden.
function FoldSection({
  fold,
  open,
  changed,
  onToggle,
  children,
}: {
  fold: Fold
  open: boolean
  changed: boolean
  onToggle: () => void
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  const body = useId()
  return (
    <div className="border-t border-line-soft last:border-b">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={body}
        onClick={onToggle}
        className="chrome flex h-9 w-full items-center gap-2 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <span className="text-caption min-w-0 truncate text-ink-soft">{fold.name}</span>
        {changed && !open ? (
          <span className="size-1.5 shrink-0 rounded-full bg-accent">
            <span className="sr-only">, has changes</span>
          </span>
        ) : null}
        <span className="flex-1" />
        <span className="text-caption text-faint tabular-nums">{fold.params.length}</span>
        <span className={clsx("text-faint transition-transform", !open && "-rotate-90")}>
          <Icon name="chevron-down" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={body}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            onAnimationComplete={() => {
              const active = document.activeElement
              if (active?.matches("input[aria-describedby]") && document.getElementById(body)?.contains(active)) {
                active.scrollIntoView?.({ block: "nearest" })
              }
            }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : duration.settle, ease: OUT }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 pt-1 pb-3">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

// The dirty mark doubles as the way back: one click returns the declared default.
function ResetDot({ param, onReset }: { param: Param; onReset: () => void }) {
  return (
    <button
      type="button"
      title={`Default ${param.default}`}
      onClick={onReset}
      aria-label={`Reset ${param.name} to default`}
      className="size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    />
  )
}

/** A number you can type, drag sideways or step with the arrow keys. Spread onto an input. */
function useNumberField({ value, int, step, param, floor = -Infinity, onValue }: {
  value: number
  int: boolean
  step: number
  /** Whose declared limits nothing goes past, typed or dragged. */
  param?: Param
  /** Where dragging and the arrow keys stop. Typing can still go under it. */
  floor?: number
  onValue: (value: number) => void
}) {
  const [text, setText] = useState(() => formatValue(value, int, step))
  const editing = useRef(false)
  if (!editing.current) {
    const shown = formatValue(value, int, step)
    if (shown !== text) setText(shown)
  }

  const within = (n: number) => Math.min(param?.max ?? Infinity, Math.max(param?.min ?? -Infinity, n))
  const commitText = () => {
    editing.current = false
    const parsed = Number(text)
    const next = within(int ? Math.round(parsed) : parsed)
    // Blur is a commit, so clicking in and out would rebuild the part, and slice it,
    // at the number it already had.
    if (text.trim() === "" || !Number.isFinite(parsed) || next === value) {
      setText(formatValue(value, int, step))
      return
    }
    onValue(next)
  }

  // The grid is passed in, never read at the time of the move: a gesture that
  // crosses a decimal boundary would otherwise finish on a step ten times the one
  // it started with, and jump.
  const stepFrom = (from: number, steps: number, grid: number) => {
    const next = within(Math.max(Math.min(floor, value), int ? Math.round(from + steps * grid) : tidy(from + steps * grid, grid)))
    if (next !== value) onValue(next)
    return next
  }

  // Scrubbing the field. Nothing is captured until the pointer actually travels,
  // so a plain click still places the caret and typing works as it always did.
  const drag = useRef<{ x: number; from: number; step: number; scrubbing: boolean } | null>(null)
  const ticked = useRef(0)

  const onFieldPointerDown = (event: PointerEvent<HTMLInputElement>) => {
    if (event.button !== 0) return
    drag.current = { x: event.clientX, from: value, step, scrubbing: false }
  }

  const onFieldPointerMove = (event: PointerEvent<HTMLInputElement>) => {
    const held = drag.current
    if (!held) return
    const dx = event.clientX - held.x
    if (!held.scrubbing) {
      if (Math.abs(dx) < SCRUB_PX) return
      held.scrubbing = true
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    const before = value
    const next = stepFrom(held.from, Math.round(dx / SCRUB_PX), held.step)
    if (next === before) return
    const now = Date.now()
    if (now - ticked.current >= TICK_MS) {
      ticked.current = now
      cue("tick")
    }
  }

  const onFieldPointerUp = (event: PointerEvent<HTMLInputElement>) => {
    const held = drag.current
    drag.current = null
    if (held?.scrubbing && event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return {
    value: text,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      editing.current = true
      setText(e.target.value)
    },
    onBlur: commitText,
    onPointerDown: onFieldPointerDown,
    onPointerMove: onFieldPointerMove,
    onPointerUp: onFieldPointerUp,
    onPointerCancel: onFieldPointerUp,
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") commitText()
      if (e.key === "Escape") {
        // Escape mid-scrub puts back the number the drag started from.
        const held = drag.current
        drag.current = null
        editing.current = false
        if (held?.scrubbing) onValue(held.from)
        else setText(formatValue(value, int, step))
      }
      // Up and down step the value. Left and right stay with the caret,
      // because this is still a field someone types into.
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault()
        stepFrom(value, (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1), step)
      }
    },
  }
}

function WasButton({ param, onValue }: { param: Param; onValue: (value: number) => void }) {
  return (
    <button
      type="button"
      title={`Back to ${param.default}`}
      aria-label={`Reset ${param.name} to default`}
      onClick={() => onValue(param.default as number)}
      className="text-caption shrink-0 rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
    >
      was {param.default}
    </button>
  )
}

const rowLabel = (dirty: boolean) => clsx("text-label min-w-0 flex-1 truncate", dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")

// One size: its name and a box to type in. The box drags sideways too.
function SizeRow({ id, param, value, dirty, holeCount, onSizeHighlight, onValue }: {
  id: string
  param: Param
  value: number
  dirty: boolean
  holeCount?: number
  onSizeHighlight?: ParamsPanelProps["onSizeHighlight"]
  onValue: (value: number) => void
}) {
  const int = param.kind === "int"
  // A typed 9.25 keeps its own decimals when it is stepped.
  const step = int ? 1 : Math.min(rangeFor(param, int).step, 10 ** -decimals(value))
  const field = useNumberField({ value, int, step, param, floor: (param.default as number) > 0 ? 0 : undefined, onValue })
  const unit = unitOf(param)
  const describe = holeCount ? `${id}-holes` : undefined
  return (
    <div
      className="flex h-[30px] items-center gap-2 px-3.5"
      onFocus={() => onSizeHighlight?.("focus", param.name)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onSizeHighlight?.("focus")
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onSizeHighlight?.("hover", param.name)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") onSizeHighlight?.("hover")
      }}
    >
      {describe ? <span className="sr-only" id={describe}>Sizes {holeCount === 1 ? "one through hole" : `${holeCount} through holes`}.</span> : null}
      <label htmlFor={id} title={param.description} className={rowLabel(dirty)}>
        {words(param.name)}
      </label>
      {dirty ? <WasButton param={param} onValue={onValue} /> : null}
      <span className="flex h-6 w-[76px] shrink-0 items-center gap-1 rounded-[4px] border border-line px-[7px] focus-within:border-accent">
        <input
          id={id}
          {...field}
          inputMode={int ? "numeric" : "decimal"}
          aria-label={`${param.name} value`}
          aria-describedby={describe}
          className={clsx("mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-right text-ink outline-none", dirty && "font-bold")}
        />
        {unit ? <span aria-hidden="true" className="mono-value font-normal text-muted">{unit}</span> : null}
      </span>
    </div>
  )
}

// A count: one less, the number, one more. The number can still be typed.
function Stepper({ id, param, value, narrow, onValue }: { id: string; param: Param; value: number; narrow?: boolean; onValue: (value: number) => void }) {
  const min = param.min ?? ((param.default as number) >= 1 ? 1 : (param.default as number) >= 0 ? 0 : -Infinity)
  const max = param.max ?? Infinity
  const field = useNumberField({ value, int: true, step: 1, param, floor: min, onValue })
  const button = (by: -1 | 1) => (
    <button
      type="button"
      aria-label={`${by < 0 ? "Fewer" : "More"} ${words(countName(param.name)).toLowerCase()}`}
      title={by < 0 ? "One less" : "One more"}
      disabled={by < 0 ? value <= min : value >= max}
      onClick={() => onValue(value + by)}
      className="flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent"
    >
      <Icon name={by < 0 ? "minus" : "plus"} />
    </button>
  )
  return (
    <span className={clsx("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", narrow ? "w-[66px]" : "w-[74px]")}>
      {button(-1)}
      <input
        id={id}
        {...field}
        inputMode="numeric"
        aria-label={`${param.name} value`}
        className="mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-center text-ink outline-none"
      />
      {button(1)}
    </span>
  )
}

function CountRow({ id, param, value, dirty, onValue }: { id: string; param: Param; value: number; dirty: boolean; onValue: (value: number) => void }) {
  return (
    <div className="flex h-8 items-center gap-2 px-3.5">
      <label htmlFor={id} title={param.description} className={rowLabel(dirty)}>
        {words(countName(param.name))}
      </label>
      {dirty ? <WasButton param={param} onValue={onValue} /> : null}
      <Stepper id={id} param={param} value={value} onValue={onValue} />
    </div>
  )
}

/** The row that opens and closes the sizes. */
export function SizesToggle({ label, open, onOpen }: { label: string; open: boolean; onOpen: (open: boolean) => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => onOpen(!open)}
      className={clsx(
        "text-label chrome flex h-9 w-full shrink-0 items-center gap-2 px-3.5 text-left transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        open ? "font-semibold text-ink" : "font-normal text-ink-soft"
      )}
    >
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <Icon name={open ? "chevron-up" : "chevron-down"} className="text-ink-soft" />
    </button>
  )
}

// Label and value on one baseline, the slider beneath. The value is still a
// field: click it to type an exact number, or drag it sideways to scrub.
// Exported as ParamSlider: the project panel tunes a shared file's numbers with the
// same control a part's rail uses.
export function NumberRow({
  id,
  param,
  value,
  dirty,
  measurements,
  nozzle,
  restLabel,
  unit,
  invalid,
  holeCount,
  onSizeHighlight,
  onValue,
}: {
  id: string
  param: Param
  value: number
  dirty: boolean
  measurements?: Measurement[]
  nozzle?: number
  /** What the stop at the starting value is called: a part's default, a project's saved number. */
  restLabel?: string
  unit?: string
  invalid?: boolean
  holeCount?: number
  onSizeHighlight?: ParamsPanelProps["onSizeHighlight"]
  onValue: (value: number) => void
}) {
  const int = param.kind === "int"
  const range = rangeFor(param, int)
  const lo = Math.min(range.lo, value)
  const hi = Math.max(range.hi, value)
  // A typed 9.25 must stay on the grid too, or the thumb parks beside the fill.
  const step = int ? 1 : Math.min(range.step, 10 ** -decimals(value))
  const reduced = useReducedMotion()
  const detents = useMemo(
    () => detentsFor(param, measurements, nozzle, restLabel),
    [param, measurements, nozzle, restLabel],
  )
  const slider = useSliderDetents({
    value,
    onValueChange: onValue,
    min: lo,
    max: hi,
    step,
    detents,
    pull: (hi - lo) * 0.045,
  })

  // The end of the track, said once. A native range clamps in silence, so without
  // this the thumb simply stops and never says why it stopped there.
  const [limit, setLimit] = useState<{ end: "min" | "max" } | null>(null)
  const [bump, setBump] = useState(0)
  useEffect(() => {
    if (!limit) return
    setBump(limit.end === "max" ? 3 : -3)
    const spring = setTimeout(() => setBump(0), reduced ? 0 : duration.tick * 1000)
    const hide = setTimeout(() => setLimit(null), 1200)
    return () => {
      clearTimeout(spring)
      clearTimeout(hide)
    }
  }, [limit, reduced])
  // A fresh object every time, so pushing at the end twice replays the nudge.
  const flash = (end: "min" | "max") => setLimit({ end })

  const onSliderChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (int) {
      onValue(Math.round(Number(event.target.value)))
      return
    }
    slider.onChange(event)
  }

  // A range at its bound emits no change event, so a drag that keeps pushing is
  // silent to onChange. The pointer's own position is what says the push happened.
  const dragging = useRef(false)
  const outside = useRef(false)

  const onTrackPointerDown = (event: PointerEvent<HTMLInputElement>) => {
    if (event.button !== 0) return
    dragging.current = true
    outside.current = false
  }

  const onTrackPointerMove = (event: PointerEvent<HTMLInputElement>) => {
    if (!dragging.current) return
    const rect = event.currentTarget.getBoundingClientRect()
    const past =
      event.clientX > rect.right + OVERSHOOT_PX ? "max" : event.clientX < rect.left - OVERSHOOT_PX ? "min" : null
    if (!past) {
      // Back over the track. The next push out earns its own line.
      outside.current = false
      return
    }
    if (outside.current) return
    if (past === "max" && value >= hi) {
      outside.current = true
      flash("max")
    } else if (past === "min" && value <= lo) {
      outside.current = true
      flash("min")
    }
  }

  const endTrackDrag = () => {
    dragging.current = false
    outside.current = false
  }

  const onSliderKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const up = event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "PageUp"
    const down = event.key === "ArrowLeft" || event.key === "ArrowDown" || event.key === "PageDown"
    if (up && value >= hi) flash("max")
    else if (down && value <= lo) flash("min")
    slider.onKeyDown(event)
  }

  const field = useNumberField({ value, int, step, onValue })
  const describe = holeCount ? `${id}-holes` : undefined
  return (
    <div
      className="flex flex-col gap-1 px-3.5"
      onFocus={() => onSizeHighlight?.("focus", param.name)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onSizeHighlight?.("focus")
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onSizeHighlight?.("hover", param.name)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") onSizeHighlight?.("hover")
      }}
    >
      {describe && <span className="sr-only" id={describe}>Sizes {holeCount === 1 ? "one through hole" : `${holeCount} through holes`}.</span>}
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          title={param.description}
          className={clsx("text-label min-w-0 truncate", invalid ? "text-fail" : dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")}
        >
          {words(param.name)}
        </label>
        <div className="flex shrink-0 items-baseline gap-1.5">
          {/* At its starting value a row has nothing to add; the mark under the track says where that is. */}
          {slider.activeLabel && value !== param.default ? <span className="text-caption text-muted">{slider.activeLabel}</span> : null}
          {dirty ? (
            <button
              type="button"
              title={`Back to ${param.default}`}
              aria-label={`Reset ${param.name} to default`}
              onClick={() => onValue(param.default as number)}
              className="text-caption rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              was {param.default}
            </button>
          ) : null}
          <input
            {...field}
            aria-describedby={unit ? `${id}-unit` : describe}
            aria-invalid={invalid}
            inputMode={int ? "numeric" : "decimal"}
            aria-label={`${param.name} value`}
            className={clsx(
              "mono-value w-12 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              invalid ? "text-fail" : "text-ink",
              dirty && "font-bold"
            )}
          />
          {unit && <span id={`${id}-unit`} className="text-caption text-muted">{unit}</span>}
        </div>
      </div>
      <motion.div
        className="relative"
        animate={{ x: bump }}
        transition={{ duration: reduced ? 0 : duration.tick, ease: OUT }}
      >
        <input
          id={id}
          type="range"
          aria-describedby={describe}
          min={lo}
          max={hi}
          step={step}
          value={value}
          onChange={onSliderChange}
          onKeyDown={onSliderKeyDown}
          onPointerDown={onTrackPointerDown}
          onPointerMove={onTrackPointerMove}
          onPointerUp={endTrackDrag}
          onPointerCancel={endTrackDrag}
          onLostPointerCapture={endTrackDrag}
          aria-label={words(param.name)}
          aria-invalid={invalid}
          aria-valuetext={unit ? `${value} ${unit}` : `${value}`}
          className="param-slider w-full"
          style={{ "--pct": hi === lo ? 0 : (value - lo) / (hi - lo) } as CSSProperties}
        />
        <DetentMarks detents={slider.detents} min={lo} max={hi} activeDetent={slider.activeDetent} />
      </motion.div>
      <AnimatePresence>
        {limit ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : duration.settle, ease: OUT }}
            className="text-caption text-accent-ink"
          >
            {limit.end === "max"
              ? `${formatValue(hi, int, step)} ${unit ?? UNIT} · widest this will go`
              : `${formatValue(lo, int, step)} ${unit ?? UNIT} · thinnest this will go`}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function BoolRow({
  id,
  param,
  value,
  dirty,
  onValue,
}: {
  id: string
  param: Param
  value: boolean
  dirty: boolean
  onValue: (value: boolean) => void
}) {
  return (
    <div className="flex items-center gap-2 px-3.5 py-1">
      <label
        htmlFor={id}
        title={param.description}
        className={clsx("text-label min-w-0 truncate", dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")}
      >
        {words(param.name)}
      </label>
      {dirty ? <ResetDot param={param} onReset={() => onValue(param.default as boolean)} /> : null}
      <span className="flex-1" />
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={words(param.name)}
        onClick={() => onValue(!value)}
        className={clsx(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          value ? "bg-ink" : "bg-line"
        )}
      >
        <span
          className={clsx(
            "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
            value ? "left-3.5" : "left-0.5"
          )}
        />
      </button>
    </div>
  )
}

// Text the part prints. The box is the whole interface: every keystroke goes to the
// host, which already waits for a pause before it rebuilds, so the part follows the
// typing without a build per letter.
function TextRow({
  id,
  param,
  value,
  dirty,
  onValue,
}: {
  id: string
  param: Param
  value: string
  dirty: boolean
  onValue: (value: string) => void
}) {
  const before = useRef(value)
  return (
    <div className="flex flex-col gap-1.5 px-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <label
            htmlFor={id}
            title={param.description}
            className={clsx("text-label min-w-0 truncate", dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")}
          >
            {words(param.name)}
          </label>
          {dirty ? <ResetDot param={param} onReset={() => onValue(param.default as string)} /> : null}
        </div>
        {value.length > TEXT_MAX * 0.8 ? (
          <span className="text-caption shrink-0 text-faint tabular-nums">
            {value.length} / {TEXT_MAX}
          </span>
        ) : null}
      </div>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={TEXT_MAX}
        spellCheck={false}
        autoComplete="off"
        onFocus={() => {
          before.current = value
        }}
        onChange={(e) => onValue(e.target.value)}
        onKeyDown={(e) => {
          // Back to what the box held when it was clicked into, not to the default:
          // Escape undoes this edit, and the reset dot is the way to the default.
          if (e.key === "Escape") onValue(before.current)
        }}
        className={clsx(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          dirty ? "border-accent/60" : "border-line"
        )}
      />
    </div>
  )
}

// A short list of named options: a segmented control when they fit on one line, a
// menu when they do not.
function ChoiceRow({
  id,
  param,
  value,
  dirty,
  onValue,
  fonts,
  sample = "",
}: {
  id: string
  param: Param
  value: string
  dirty: boolean
  onValue: (value: string) => void
  fonts?: FontChoice[]
  sample?: string
}) {
  const options = param.options ?? []
  const lettering = Boolean(param.font && fonts?.length)
  const segmented = options.length <= 3 && options.every((o) => o.length <= 10)
  return (
    <div className="flex flex-col gap-1.5 px-3.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <label
          htmlFor={id}
          id={`${id}-label`}
          title={param.description}
          className={clsx("text-label min-w-0 truncate", dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")}
        >
          {words(param.name)}
        </label>
        {dirty ? <ResetDot param={param} onReset={() => onValue(param.default as string)} /> : null}
      </div>
      {lettering ? (
        <FontPicker id={id} options={options} fonts={fonts ?? []} value={value} sample={sample} onValue={onValue} />
      ) : segmented ? (
        <div
          id={id}
          role="radiogroup"
          aria-labelledby={`${id}-label`}
          className="grid overflow-hidden rounded-control border border-line"
          style={{ gridTemplateColumns: `repeat(${options.length}, auto)` }}
        >
          {options.map((option, i) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === value}
              onClick={() => onValue(option)}
              className={clsx(
                "truncate px-1.5 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                i > 0 && "border-l border-line",
                option === value ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
              )}
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <select
          id={id}
          value={value}
          onChange={(e) => onValue(e.target.value)}
          className="w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}

// Filament colors most people have on the shelf. The last swatch opens a picker for
// anything else, so a preset row never limits what a part can be.
export const FILAMENTS: { name: string; hex: string }[] = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" },
]

// A color the part prints in. A row of filament swatches, and a picker for the rest.
function ColorRow({
  id,
  param,
  value,
  dirty,
  onValue,
}: {
  id: string
  param: Param
  value: string
  dirty: boolean
  onValue: (value: string) => void
}) {
  const current = value.toLowerCase()
  const preset = FILAMENTS.some((f) => f.hex === current)
  return (
    <div className="flex flex-col gap-1.5 px-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            id={`${id}-label`}
            title={param.description}
            className={clsx("text-label min-w-0 truncate", dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")}
          >
            {words(param.name)}
          </span>
          {dirty ? <ResetDot param={param} onReset={() => onValue(param.default as string)} /> : null}
        </div>
        <span className={clsx("mono-value shrink-0 uppercase", dirty ? "font-semibold text-ink" : "text-ink")}>{current}</span>
      </div>
      {/* Nine of these, and the ring round the last, fit across the choices card. */}
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex items-center gap-1.5">
        {FILAMENTS.map((f) => (
          <button
            key={f.hex}
            type="button"
            role="radio"
            aria-checked={f.hex === current}
            aria-label={f.name}
            title={f.name}
            onClick={() => onValue(f.hex)}
            className={clsx(
              "size-[18px] shrink-0 rounded-control border border-line transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              f.hex === current && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
            )}
            style={{ background: f.hex }}
          />
        ))}
        <label
          title="Any other color"
          className={clsx(
            "relative size-[18px] shrink-0 cursor-pointer overflow-hidden rounded-control border border-line focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            !preset && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          )}
          style={{
            background: preset
              ? "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)"
              : current,
          }}
        >
          <input
            id={id}
            type="color"
            value={current}
            onChange={(e) => onValue(e.target.value)}
            aria-label={`${words(param.name)}, any other color`}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  )
}

// A logo or drawing the part reads by name. A tile for each one kept with the project,
// the same way a color shows its filaments, and a last tile that adds a file.
function ArtworkRow({
  id,
  param,
  value,
  dirty,
  source,
  onValue,
}: {
  id: string
  param: Param
  value: string
  dirty: boolean
  source?: ArtworkSource
  onValue: (value: string) => void
}) {
  const [adding, setAdding] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const kept = source?.kept ?? []
  // Tracing a photo takes seconds. What it answers goes to the values on screen then,
  // not the ones from when the file was picked, and nowhere once the row is gone.
  const latest = useRef(onValue)
  latest.current = onValue
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const add = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || !source) return
    setAdding(true)
    setProblem(null)
    try {
      const name = await source.onAdd(file)
      if (mounted.current) latest.current(name)
    } catch (failure) {
      if (mounted.current) setProblem(`${file.name} was not added: ${failure instanceof Error ? failure.message : String(failure)}`)
    } finally {
      if (mounted.current) setAdding(false)
    }
  }
  const tile =
    "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  return (
    <div className="flex flex-col gap-1.5 px-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            id={`${id}-label`}
            title={param.description}
            className={clsx("text-label min-w-0 truncate", dirty ? "font-semibold text-ink" : "font-normal text-ink-soft")}
          >
            {words(param.name)}
          </span>
          {dirty ? <ResetDot param={param} onReset={() => onValue(param.default as string)} /> : null}
        </div>
        <span className={clsx("text-label min-w-0 truncate", dirty ? "font-semibold text-ink" : "text-ink")}>{words(value)}</span>
      </div>
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-wrap items-center gap-2">
        {kept.map((art) => (
          <button
            key={art.name}
            type="button"
            role="radio"
            aria-checked={art.name === value}
            aria-label={words(art.name)}
            title={words(art.name)}
            onClick={() => {
              setProblem(null)
              onValue(art.name)
            }}
            className={clsx(
              tile,
              // The outlines are black on white paper in either theme, like a printout.
              "border-line bg-white p-1.5",
              art.name === value && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
            )}
          >
            <img src={art.picture} alt="" className="size-full object-contain" draggable={false} />
          </button>
        ))}
        {source ? (
          <label
            title="Add a logo or drawing: an SVG, PNG or JPG"
            className={clsx(
              tile,
              "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
              adding && "animate-pulse cursor-progress"
            )}
          >
            <Icon name="plus" />
            <input
              id={id}
              type="file"
              accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg"
              disabled={adding}
              onChange={(e) => void add(e)}
              aria-label={`${words(param.name)}, add a logo or drawing`}
              className="sr-only"
            />
          </label>
        ) : null}
      </div>
      {problem ? (
        <p role="alert" className="text-xs leading-4 text-fail">
          {problem}
        </p>
      ) : null}
    </div>
  )
}

// Live parameter controls. Every change hands the host the whole value map, so
// the host owns the rebuild; Apply hands it only the values that moved, which
// is what gets written into the part's keyword defaults.
// How a split part's pieces line up, after "prints in N pieces".
const JOINED = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat",
} as const

export default function ParamsPanel({
  holes,
  revealSize,
  onSizeHighlight,
  params,
  open = true,
  onOpen,
  top,
  details,
  values,
  onChange,
  onHold,
  onApply,
  stats,
  error,
  note,
  artwork,
  onSuggestColors,
  variants = [],
  onSaveVariant,
  fonts,
}: ParamsPanelProps) {
  // Read as the hold ends, because the part can be another build by then.
  const latestHold = useRef(onHold)
  latestHold.current = onHold
  const rows = useMemo(() => params.filter(adjustable), [params])
  const pinned = useMemo(() => params.filter((p) => !adjustable(p)), [params])
  const { choices, rest } = useMemo(() => splitParams(rows), [rows])
  // Words and drawings first: on a part with words on it, they are what people change most.
  const leading = useMemo(() => {
    const first = (p: Param) => p.kind === "layout" || p.kind === "artwork" || p.kind === "str"
    return choiceRows([...choices.filter(first), ...choices.filter((p) => !first(p))])
  }, [choices])
  // The part's own groups, when it declares any.
  const { lead, folds } = useMemo(() => paramLayout(rest), [rest])
  // Folded while the card leads with something; with nothing over them, closed groups would be an empty panel.
  const [opened, setOpened] = useState<Record<string, boolean>>({})
  const isOpen = (name: string) => opened[name] ?? choices.length === 0
  // The words a font picker draws each font with: the part's text, by that name when it has one.
  const lettering = rows.find((p) => p.kind === "str" && p.name === "text") ?? rows.find((p) => p.kind === "str")
  const sample = lettering ? String(values[lettering.name] ?? lettering.default) : ""
  const dirty = useMemo(() => dirtyValues(params, values), [params, values])
  const dirtyCount = Object.keys(dirty).length
  const onlySizes = !choices.some((p) => p.name in dirty) && rest.every((p) => !(p.name in dirty) || p.kind === "int" || p.kind === "float")
  const [naming, setNaming] = useState(false)
  const message = naming ? null : note
  const status = useRef<HTMLParagraphElement>(null)
  // A successful save removes the button. Keep keyboard users in this panel
  // unless they have already moved on to another control.
  const saveBar = useCallback((bar: HTMLDivElement | null) => {
    if (!bar) return
    return () => {
      if (!bar.contains(document.activeElement)) return
      // React removes the bar before it updates the live region.
      queueMicrotask(() => {
        if (document.activeElement === document.body && status.current?.textContent) status.current.focus()
      })
    }
  }, [])
  // Back at the defaults there is nothing to name, so the field closes with the bar.
  if (naming && dirtyCount === 0) setNaming(false)
  // Two panels on one page (a compare view) must not share control ids.
  const prefix = useId()

  const revealed = useRef<typeof revealSize>(undefined)
  useLayoutEffect(() => {
    if (!revealSize || revealed.current === revealSize) return
    const fold = folds.find((f) => f.params.some((p) => p.name === revealSize.param))
    if (fold && !isOpen(fold.name)) {
      setOpened((o) => ({ ...o, [fold.name]: true }))
      return
    }
    revealed.current = revealSize
    const input = document.getElementById(prefix + revealSize.param)
    input?.focus({ preventScroll: true })
    input?.scrollIntoView?.({ block: "nearest" })
  }, [revealSize, folds, opened, prefix])

  const setValue = (name: string, value: number | boolean | string) => {
    onChange({ ...values, [name]: value })
  }
  const footprint = stats?.size_mm ? ([stats.size_mm[0], stats.size_mm[1]] as [number, number]) : null
  const layoutEditor = (param: Param, dirty: boolean) => {
    const value = String(values[param.name] ?? param.default)
    return (
      <LayoutEditor
        key={param.name}
        param={param}
        value={value}
        dirty={dirty}
        footprint={footprint}
        // Only sizes a build measured for this exact layout: mid-rebuild they would be the old ones.
        sizes={stats?.compartments?.find((c) => c.layout === value)?.cells ?? null}
        reset={dirty ? <ResetDot param={param} onReset={() => setValue(param.name, param.default)} /> : null}
        onValue={(v) => setValue(param.name, v)}
      />
    )
  }

  const number = (param: Param) => (values[param.name] ?? param.default) as number
  // One row of whatever kind, in the part's own order.
  const control = (param: Param) => {
    const common = { id: `${prefix}${param.name}`, param, dirty: param.name in dirty }
    const current = values[param.name] ?? param.default
    if (param.kind === "bool") return <BoolRow key={param.name} {...common} value={current as boolean} onValue={(v) => setValue(param.name, v)} />
    if (isCount(param)) return <CountRow key={param.name} {...common} value={number(param)} onValue={(v) => setValue(param.name, v)} />
    if (param.kind === "int" || param.kind === "float") {
      const holeCount = holes?.filter((h) => h.param === param.name).length
      return (
        <SizeRow
          key={param.name}
          {...common}
          holeCount={holeCount}
          onSizeHighlight={holeCount ? onSizeHighlight : undefined}
          value={current as number}
          onValue={(v) => setValue(param.name, v)}
        />
      )
    }
    if (param.kind === "choice")
      return <ChoiceRow key={param.name} {...common} value={String(current)} onValue={(v) => setValue(param.name, v)} fonts={fonts} sample={sample} />
    if (param.kind === "artwork")
      return <ArtworkRow key={param.name} {...common} value={String(current)} source={artwork} onValue={(v) => setValue(param.name, v)} />
    if (param.kind === "layout") return layoutEditor(param, common.dirty)
    const Row = param.kind === "str" ? TextRow : ColorRow
    return <Row key={param.name} {...common} value={String(current)} onValue={(v) => setValue(param.name, v)} />
  }

  const choiceRow = (row: Param | [Param, Param]) => {
    if (Array.isArray(row)) {
      const [x, y] = row
      const moved = x.name in dirty || y.name in dirty
      const name = words(x.name.slice(0, -2))
      return (
        <div key={x.name} role="group" aria-label={name} className="flex h-8 items-center gap-1.5 px-3.5">
          <span title={[x.description, y.description].filter(Boolean).join("\n")} className={clsx("text-label min-w-0 truncate", moved ? "font-semibold text-ink" : "font-normal text-ink-soft")}>
            {name}
          </span>
          {moved ? (
            <button
              type="button"
              title={`Back to ${x.default} × ${y.default}`}
              aria-label={`Reset ${name.toLowerCase()} to default`}
              onClick={() => onChange({ ...values, [x.name]: x.default, [y.name]: y.default })}
              className="size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          ) : null}
          <span className="flex-1" />
          <Stepper narrow id={prefix + x.name} param={x} value={number(x)} onValue={(v) => setValue(x.name, v)} />
          <span aria-hidden="true" className="text-label font-normal text-muted">×</span>
          <Stepper narrow id={prefix + y.name} param={y} value={number(y)} onValue={(v) => setValue(y.name, v)} />
        </div>
      )
    }
    return control(row)
  }

  if (rows.length === 0 && !onSuggestColors && !onOpen) return null

  return (
    <div className="flex shrink-0 flex-col" role="group" aria-label="Part sizes">
      <div
        className="flex flex-col"
        onPointerDown={(event) => {
          const input = event.target
          if (!onHold || event.button || !(input instanceof HTMLInputElement)) return
          // The number beside a slider drags too.
          if (input.type !== "range" && !["numeric", "decimal"].includes(input.inputMode)) return
          onHold(true)
          // On the window, because a drag can end outside the panel or with the app behind another.
          const ends = ["pointerup", "pointercancel", "blur"] as const
          const letGo = () => {
            for (const end of ends) window.removeEventListener(end, letGo)
            latestHold.current?.(false)
          }
          for (const end of ends) window.addEventListener(end, letGo)
        }}
      >
        {top}
        {leading.length > 0 ? <div className="flex flex-col gap-2 py-2">{leading.map(choiceRow)}</div> : null}
        {/* Everything that is not a choice, behind one row. A part with nothing in here shows no row for it. */}
        <div className={clsx("flex flex-col not-first:border-t not-first:border-line-soft", !open && "has-[>[data-rest]:empty]:hidden")}>
          {onOpen ? <SizesToggle label={rest.length > 0 ? restLabel(rest) : "More"} open={open} onOpen={onOpen} /> : null}
          <div data-rest hidden={!open} className={open ? "peer flex flex-col empty:hidden" : undefined}>
            {error ? (
              <div className="border-b border-line-soft bg-fail-wash px-3.5 py-2.5">
                <p className="text-label flex items-center gap-2 text-fail">
                  <Icon name="warning" />
                  Build failed at these values
                </p>
                <p className="mt-1 text-xs leading-4 text-ink-soft">{error}</p>
                <p className="mt-0.5 text-xs leading-4 text-muted">Showing the last part that built.</p>
              </div>
            ) : null}
            {pinned.length > 0 ? (
              <>
                <SectionRule>Set by the plan</SectionRule>
                <dl className="flex flex-col">
                  {pinned.map((param) => (
                    <div key={param.name} className="flex items-center gap-[9px] px-3.5 py-1.5" title={param.description}>
                      <span className="text-muted">
                        <Icon name="lock" />
                      </span>
                      <dt className="text-caption min-w-0 flex-1 truncate text-muted">
                        {words(param.name)}
                      </dt>
                      <dd className="mono-value text-muted">{String(values[param.name] ?? param.default)}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : null}
            {lead.length > 0 ? <div className="flex flex-col pb-2">{lead.map(control)}</div> : null}
            {folds.length > 0 ? (
              <div className="flex flex-col">
                {folds.map((fold) => (
                  <FoldSection
                    key={fold.name}
                    fold={fold}
                    open={isOpen(fold.name)}
                    changed={fold.params.some((p) => p.name in dirty)}
                    onToggle={() => setOpened((o) => ({ ...o, [fold.name]: !isOpen(fold.name) }))}
                  >
                    {fold.params.map(control)}
                  </FoldSection>
                ))}
              </div>
            ) : null}
            {details}
            {onSuggestColors ? (
              <button
                type="button"
                title="Writes the request in the chat for you to send"
                onClick={() => onSuggestColors(params.some((p) => p.kind === "color"))}
                className="text-label chrome flex h-9 items-center gap-2 border-t border-line-soft px-3.5 text-left font-normal text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <Icon name="chat" />
                {params.some((p) => p.kind === "color") ? "Suggest other colors" : "Suggest colors"}
              </button>
            ) : null}
          </div>
          {open && onOpen ? <p className="text-label hidden px-3.5 pb-3 font-normal text-muted peer-empty:block">Nothing else to change on this part.</p> : null}
        </div>
      </div>

      {/* Always mounted: a live region only announces text that changes inside it. */}
      <p
        ref={status}
        tabIndex={-1}
        role="status"
        className={message ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only"}
      >
        {message}
      </p>

      {dirtyCount > 0 && naming && onSaveVariant ? (
        <div ref={saveBar} className="chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3">
          <VariantNamer
            variants={variants}
            onSave={onSaveVariant}
            onDone={() => setNaming(false)}
          />
        </div>
      ) : dirtyCount > 0 ? (
        <div ref={saveBar} className="chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3">
          <div className="flex h-[22px] items-center gap-2">
            <span className="text-label flex-1 whitespace-nowrap text-ink-soft">
              {dirtyCount} unsaved {onlySizes ? (dirtyCount === 1 ? "size" : "sizes") : dirtyCount === 1 ? "change" : "changes"}
            </span>
            <button
              type="button"
              onClick={() => onChange({})}
              className="text-label shrink-0 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Reset
            </button>
          </div>
          <div className="flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs">
            <span className="flex min-w-0 flex-1 [&>*]:w-full" title="Make these values the part's defaults, so it opens and downloads this way.">
              <LoadingButton
                label="Save as default"
                pendingLabel="Saving"
                successLabel="Saved"
                errorLabel="Try again"
                resetAfter={1400}
                variant="ink"
                onAction={() => onApply(dirty)}
              />
            </span>
            {onSaveVariant ? (
              <Button
                title="Keep these values under a name, and switch between them at the top of this card."
                onClick={() => setNaming(true)}
                className="min-w-0 flex-1 text-ink"
              >
                Save as variant
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** How big the part prints, and in how many pieces. */
export function PartSize({ stats, building, now, room, onChooseJoint }: {
  stats?: BuildStats | null
  /** A rebuild is on its way, so these are the numbers of the shape still on the stage. */
  building?: boolean
  /** Its size with the pieces where a motion has put them. */
  now?: [number, number, number]
  /** What it needs around it to move. */
  room?: { text: string; title: string }
  /** Writes a request in the chat to offer the joint between a split part's pieces as a choice. */
  onChooseJoint?: () => void
}) {
  if (!stats?.size_mm) return null
  const split = stats.pieces && stats.pieces > 1 ? stats.pieces : null
  return (
    <div className="chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft">
      {stats.finished_bbox ? <Dimensions label="Finished" size={stats.finished_bbox} /> : null}
      <Dimensions label={stats.finished_bbox ? "With fins" : undefined} size={now ?? stats.size_mm} fading={building} />
      {room ? <span className="text-xs leading-4" title={room.title}>{room.text}</span> : null}
      {split ? (
        <span className="text-caption">
          Prints in {split} pieces{stats.joint ? `, ${JOINED[stats.joint]}` : null}
        </span>
      ) : null}
      {split && stats.joint && onChooseJoint ? (
        <Button className="mt-1" icon="chat" title="Writes the request in the chat for you to send" onClick={onChooseJoint}>
          Choose how the pieces join
        </Button>
      ) : null}
      {stats.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        <span className="text-xs leading-4" data-testid="mesh-sources">
          Made from {meshNames(stats.meshes)}
        </span>
      ) : null}
    </div>
  )
}

function Dimensions({ label, size, fading }: { label?: string; size: number[]; fading?: boolean }) {
  return (
    <span className={clsx("text-caption transition-opacity", fading && "opacity-50")}>
      {label ? `${label} ` : null}
      <span className="mono-value font-normal">{dimensions(size)}</span>
    </span>
  )
}

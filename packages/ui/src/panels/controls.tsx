import { useRef, useState, type ChangeEvent, type KeyboardEvent } from "react"
import clsx from "clsx"
import Icon from "../Icon"
import { words } from "../format"
import type { Param, Params } from "../types"
import { countName, decimals, isCount, rangeFor, readSize, saidIn, tidy, typedNumber, unitOf, TEXT_MAX, type Numbered } from "./paramsState"

export interface ArtworkSource {
  /** Each kept drawing by name, with the URL of its outlines as a part gets them. */
  kept: { name: string; picture: string }[]
  /** Keeps a file with the project and answers the name it was kept under. */
  onAdd: (file: File) => Promise<string>
}

function formatValue(value: number, int: boolean, step: number): string {
  return int ? String(Math.round(value)) : String(tidy(value, step))
}

/** A number you can type or step with the arrow keys. Spread onto an input. */
function useNumberField({ value, int, step, param, floor = -Infinity, onValue }: {
  value: number
  int: boolean
  step: number
  /** Whose declared limits nothing goes past, typed or stepped. */
  param?: Param
  /** Where the arrow keys stop. Typing can still go under it. */
  floor?: number
  onValue: (value: number) => void
}) {
  const said = param ? saidIn(param) : null
  const show = () => (said ? said.text(value) : formatValue(value, int, step))
  const [text, setText] = useState(show)
  const editing = useRef(false)
  if (!editing.current) {
    const shown = show()
    if (shown !== text) setText(shown)
  }

  const within = (n: number) => Math.min(param?.max ?? Infinity, Math.max(param?.min ?? -Infinity, n))
  const commitText = () => {
    editing.current = false
    // The box can say less than the size holds, like 0.705 for 17.9 mm, so what it said is no change.
    if (said?.same(text, value)) return setText(show())
    const parsed = param ? readSize(param, text) : typedNumber(text)
    const next = within(int ? Math.round(parsed) : parsed)
    // Blur is a commit, so clicking in and out would rebuild the part, and slice it,
    // at the number it already had.
    if (!Number.isFinite(parsed) || next === value) {
      setText(show())
      return
    }
    onValue(next)
  }

  const stepBy = (steps: number) => {
    const next = within(Math.max(Math.min(floor, value), int ? Math.round(value + steps * step) : said ? said.snap(value + steps * step) : tidy(value + steps * step, step)))
    if (next !== value) onValue(next)
  }

  return {
    value: text,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      editing.current = true
      setText(e.target.value)
    },
    onBlur: commitText,
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") commitText()
      if (e.key === "Escape") {
        editing.current = false
        setText(show())
      }
      // Up and down step the value. Left and right stay with the caret,
      // because this is still a field someone types into.
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault()
        stepBy((e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1))
      }
    },
  }
}

// The number in front of a box in a numbered row.
const cellNumber = "mono-value shrink-0 font-normal text-muted"

/** The box a numbered size is typed in, with its number in front. */
function SizeBox({ id, param, value, number, onValue }: { id: string; param: Param; value: number; number: string; onValue: (value: number) => void }) {
  const int = param.kind === "int"
  const unit = unitOf(param)
  // A typed 9.25 keeps its own decimals when it is stepped.
  const step = int ? 1 : saidIn(param)?.step ?? Math.min(rangeFor(param, int).step, 10 ** -decimals(value))
  const field = useNumberField({ value, int, step, param, floor: (param.default as number) > 0 ? 0 : undefined, onValue })
  return (
    <span className="flex h-7 min-w-0 flex-1 items-center gap-1 rounded-[4px] border border-line px-[7px] focus-within:border-accent">
      <label htmlFor={id} className={cellNumber}>{number}</label>
      <input
        id={id}
        {...field}
        inputMode={int ? "numeric" : "decimal"}
        aria-label={`${param.name} value`}
        aria-describedby={unit ? `${id}-unit` : undefined}
        className="mono-value min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-ink outline-none"
      />
      {unit ? <span id={`${id}-unit`} aria-hidden="true" className="mono-value font-normal text-muted">{unit}</span> : null}
    </span>
  )
}

// A count: one less, the number, one more. The number can still be typed.
export function Stepper({ id, param, value, narrow, wide, onValue }: { id: string; param: Param; value: number; narrow?: boolean; wide?: boolean; onValue: (value: number) => void }) {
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
    <span className={clsx("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", narrow ? "w-[66px]" : wide ? "w-24" : "w-[74px]")}>
      {button(-1)}
      <input
        id={id}
        {...field}
        inputMode="numeric"
        aria-label={`${param.name} value`}
        className="mono-value min-w-0 flex-1 border-0 bg-transparent p-0 text-center text-ink outline-none"
      />
      {button(1)}
    </span>
  )
}

export function TextBox({ id, value, label, className, onValue }: { id: string; value: string; label?: string; className: string; onValue: (value: string) => void }) {
  const before = useRef(value)
  return (
    <input
      id={id}
      type="text"
      value={value}
      aria-label={label}
      maxLength={TEXT_MAX}
      spellCheck={false}
      autoComplete="off"
      onFocus={() => {
        before.current = value
      }}
      onChange={(e) => onValue(e.target.value)}
      onKeyDown={(e) => {
        // Back to what the box held when it was clicked into.
        if (e.key === "Escape") onValue(before.current)
      }}
      className={className}
    />
  )
}

// Settings the part numbers, under the one name they share: a box each, or a button each
// for on and off.
export function NumberedRow({ run, prefix, values, onValue }: {
  run: Numbered
  prefix: string
  values: Params
  onValue: (name: string, value: number | boolean | string) => void
}) {
  const { label, items } = run
  const [{ param: one }] = items
  const switches = one.kind === "bool"
  // By what the part was written with, so the boxes never move under someone typing.
  const wide = one.kind === "str" && items.some(({ param }) => String(param.default).length > 8)
  return (
    <div role="group" aria-label={label} className={clsx("flex px-3.5 py-1", switches ? "flex-wrap items-center justify-between gap-x-3 gap-y-1.5" : "flex-col gap-1.5")}>
      <span className="text-label min-w-0 truncate font-normal text-ink-soft">{label}</span>
      <div className={switches ? "flex flex-wrap gap-1" : clsx("grid gap-1.5", wide ? "grid-cols-1" : "grid-cols-2")}>
        {items.map(({ number, param }) => {
          const id = prefix + param.name
          const value = values[param.name] ?? param.default
          if (switches)
            return (
              <button
                key={id}
                id={id}
                type="button"
                role="switch"
                aria-checked={value as boolean}
                aria-label={words(param.name)}
                title={`${words(param.name)}: ${value ? "on" : "off"}${param.description ? `\n${param.description}` : ""}`}
                onClick={() => onValue(param.name, !value)}
                className={clsx(
                  "mono-value h-6 min-w-[26px] rounded-[4px] border px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  value ? "border-ink bg-ink text-ground" : "border-line font-normal text-muted hover:text-ink"
                )}
              >
                {number}
              </button>
            )
          if (param.kind === "str")
            return (
              <span key={id} title={param.description} className="flex h-7 min-w-0 items-center gap-1.5 rounded-[4px] border border-line px-[7px] focus-within:border-accent">
                <label htmlFor={id} className={cellNumber}>{number}</label>
                <TextBox id={id} label={words(param.name)} value={String(value)} onValue={(v) => onValue(param.name, v)} className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" />
              </span>
            )
          if (isCount(param))
            return (
              <span key={id} title={param.description} className="flex min-w-0 items-center justify-between gap-1">
                <label htmlFor={id} className={cellNumber}>{number}</label>
                <Stepper narrow id={id} param={param} value={value as number} onValue={(v) => onValue(param.name, v)} />
              </span>
            )
          return (
            <span key={id} title={param.description} className="flex min-w-0">
              <SizeBox id={id} param={param} number={number} value={value as number} onValue={(v) => onValue(param.name, v)} />
            </span>
          )
        })}
      </div>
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

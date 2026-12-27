import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent, type ReactNode } from "react"
import clsx from "clsx"
import { FILAMENTS, FontPicker, Icon, LayoutEditor, NumberedRow, SegmentedControl, Stepper, TextBox, choiceRows, colorName, compartments, countName, isCount, numberedRows, parseLayout, unitOf, words, type ArtworkSource, type BuildStats, type FontChoice, type Param, type Params } from "@nurb/ui"
import { SharedNote, SizeField } from "./SizeLine"
import { inUnit, nameOf } from "./useTypedSizes"

type Value = Params[string]

/** A stepper pressed five times, or a color dragged about, is one change once it rests this long. */
const REST_MS = 600
/** More rows than this fold, and then the first ones show. */
const FIRST = 4

/** Which parts have their other choices open, for as long as the app runs. */
const unfolded = new Set<string>()

const wordy = (p: Param) => p.kind === "layout" || p.kind === "artwork" || p.kind === "str"

/** The rows as the card shows them: words and drawings first, pairs and numbered runs as one. */
export const rowsOf = (choices: Param[]) => numberedRows(choiceRows([...choices.filter(wordy), ...choices.filter((p) => !wordy(p))]))

type Row = ReturnType<typeof rowsOf>[number]
const inRow = (row: Row): Param[] => (Array.isArray(row) ? row : "items" in row ? row.items.map((i) => i.param) : [row])

/** Its name, without the word its control already says. */
const labelOf = (param: Param) => (isCount(param) ? words(countName(param.name)) : param.kind === "color" ? nameOf({ ...param, name: param.name.replace(/_colou?r$/, "") }) : nameOf(param))

/** One width for every field, so they start on one line, and narrower where a name needs the room. */
const FIELDS = ["grid-cols-[minmax(0,1fr)_158px]", "grid-cols-[minmax(0,1fr)_132px]", "grid-cols-[minmax(0,1fr)_112px]"]
const fieldsFor = (params: Param[]) => {
  const longest = Math.max(0, ...params.filter((p) => p.kind === "layout" || (p.kind !== "bool" && typeof p.default === "string")).map((p) => (p.kind === "layout" ? 12 : labelOf(p).length)))
  return FIELDS[longest <= 7 ? 0 : longest <= 11 ? 1 : 2]
}

/**
 * What a person picks on this part, over its size: words, fonts, colors, counts, switches and options. Nothing here is
 * saved with a button. A pick saves at once, words when the field is left, and a count when it has rested.
 */
export default function Choices({ partId, unit, choices, values, fonts = [], artwork, stats, shared, onLight, flush, onHighlight, onTry, onSave }: {
  partId: string
  unit?: "in"
  choices: Param[]
  values: Params
  fonts?: FontChoice[]
  artwork?: ArtworkSource
  stats?: BuildStats | null
  /** What a pick does to other parts, and those parts while somebody points at that. */
  shared?: (param: Param) => { said: string; parts: string[] } | null
  onLight?: (parts: string[]) => void
  /** Set to what saves anything still resting at once, for an Undo that comes right after it. */
  flush?: { current: () => void }
  /** A size in the row is pointed at or typed in, for the part to show its holes. */
  onHighlight?: (source: "focus" | "hover", name?: string) => void
  /** Shows it on the part and saves nothing. */
  onTry: (name: string, value: Value) => void
  onSave: (param: Param, value: Value) => void
}) {
  const id = useId()
  const rows = useMemo(() => rowsOf(choices), [choices])
  // One row alone behind a fold saves nobody anything.
  const folds = rows.length > FIRST + 1
  const [open, setOpen] = useState(() => unfolded.has(partId))
  const unfold = (next: boolean) => {
    next ? unfolded.add(partId) : unfolded.delete(partId)
    setOpen(next)
  }
  // The chat changed something that is folded away, so it shows.
  const hidden = folds ? JSON.stringify(rows.slice(FIRST).flatMap(inRow).map((p) => [p.name, p.default])) : ""
  const was = useRef(hidden)
  useEffect(() => {
    if (was.current && hidden && was.current !== hidden) unfold(true)
    was.current = hidden
  }, [hidden])

  // The one row whose list is open under it.
  const [box, setBox] = useState<string | null>(null)
  const resting = useRef(new Map<string, { timer: ReturnType<typeof setTimeout>; go: () => void }>())
  const latest = useRef(onSave)
  latest.current = onSave
  const settle = (param: Param, value: Value) => {
    clearTimeout(resting.current.get(param.name)?.timer)
    const go = () => {
      resting.current.delete(param.name)
      latest.current(param, value)
    }
    resting.current.set(param.name, { timer: setTimeout(go, REST_MS), go })
    onTry(param.name, value)
  }
  const saveNow = () => [...resting.current.values()].forEach(({ timer, go }) => {
    clearTimeout(timer)
    go()
  })
  if (flush) flush.current = saveNow
  // Left while something still rests, it is saved now.
  useEffect(() => saveNow, [])

  const fields = fieldsFor(rows.flatMap((r) => (Array.isArray(r) || "items" in r ? [] : [r])))
  const at = (param: Param) => values[param.name] ?? param.default
  const text = choices.find((p) => p.kind === "str" && p.name === "text") ?? choices.find((p) => p.kind === "str")
  const sample = text ? String(at(text)) : ""

  const row = (item: Row): ReactNode => {
    if (Array.isArray(item)) return <Pair key={item[0].name} pair={item} at={at} onTry={onTry} onSave={onSave} />
    if ("items" in item) {
      const plain = item.items[0].param.kind
      return (
        <div key={item.items[0].param.name} className="-mx-3.5" onBlur={plain === "str" ? (e) => leave(e.target as HTMLElement, item.items.map((i) => i.param), id, at, onSave) : undefined} onKeyDown={plain === "str" ? enterLeaves : undefined}>
          <NumberedRow
            run={item}
            prefix={id}
            values={values}
            dirty={{}}
            holes={undefined}
            onSizeHighlight={undefined}
            onReset={() => {}}
            onValue={(name, value) => {
              const param = item.items.find((i) => i.param.name === name)!.param
              if (plain === "str") onTry(name, value)
              else if (isCount(param)) settle(param, value)
              else onSave(param, value)
            }}
          />
        </div>
      )
    }
    const param = item
    const field = `${id}${param.name}`
    const value = at(param)
    const label = labelOf(param)
    const toggle = () => setBox((now) => (now === param.name ? null : param.name))
    const shut = () => {
      setBox(null)
      document.getElementById(field)?.focus()
    }
    if (param.kind === "str")
      return (
        <Line key={param.name} id={field} label={label} param={param} fields={fields}>
          <div onKeyDown={enterLeaves} onBlur={() => onSave(param, at(param))}>
            <TextBox id={field} value={String(value)} onValue={(v) => onTry(param.name, v)} className="h-7 w-full rounded-control border border-line bg-ground px-2 text-[13px] leading-[18px] text-ink outline-none transition-colors hover:border-panel-edge focus:border-accent" />
          </div>
        </Line>
      )
    if (param.kind === "bool")
      return (
        <Line key={param.name} id={field} label={label} param={param}>
          <button
            id={field}
            type="button"
            role="switch"
            aria-checked={value as boolean}
            onClick={() => onSave(param, !value)}
            className={clsx("relative h-[18px] w-[30px] rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", value ? "bg-ink" : "bg-line")}
          >
            <span className={clsx("absolute top-0.5 size-3.5 rounded-full bg-ground transition-[left] motion-reduce:transition-none", value ? "left-3.5" : "left-0.5")} />
          </button>
        </Line>
      )
    if (isCount(param))
      return (
        <Line key={param.name} id={field} label={label} param={param}>
          <Stepper wide id={field} param={param} value={value as number} onValue={(v) => settle(param, v)} />
        </Line>
      )
    if (param.kind === "int" || param.kind === "float") {
      const said = inUnit(param, unit)
      return (
        <Line key={param.name} label={label} param={param}>
          <span className="mono-value flex h-7 items-center gap-[7px]">
            <SizeField param={said} value={value as number} onOpen={(on) => onHighlight?.("focus", on ? param.name : undefined)} onPoint={(on) => onHighlight?.("hover", on ? param.name : undefined)} onTyping={() => {}} onSave={(v) => onSave(said, v)} />
            <span aria-hidden="true" className="font-normal text-muted">{unitOf(said)}</span>
          </span>
        </Line>
      )
    }
    // Also before the fonts are in, which can take a moment on a computer with many.
    if (param.kind === "choice" && param.font)
      return (
        <Line key={param.name} id={field} label={label} param={param} fields={fields}>
          <FontPicker compact id={field} options={param.options ?? []} fonts={fonts} value={String(value)} sample={sample} onValue={(v) => onSave(param, v)} onOpen={(on) => setBox((now) => (on ? param.name : now === param.name ? null : now))} />
        </Line>
      )
    if (param.kind === "choice") {
      const options = param.options ?? []
      return (
        <Line key={param.name} id={field} label={label} param={param} fields={fields}>
          {options.length <= 3 && options.join("").length <= 15 ? (
            <SegmentedControl className="h-7 w-full" label={label} value={String(value)} options={options.map((o) => ({ value: o, label: o.charAt(0).toUpperCase() + o.slice(1) }))} onValueChange={(v) => onSave(param, v)} />
          ) : (
            <span className="relative block">
              <select id={field} value={String(value)} onChange={(e) => onSave(param, e.target.value)} className="h-7 w-full appearance-none truncate rounded-control border border-line bg-ground pr-7 pl-2 text-[13px] text-ink outline-none hover:border-panel-edge focus-visible:border-accent">
                {options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute top-2 right-2.5 text-muted" />
            </span>
          )}
        </Line>
      )
    }
    const on = box === param.name
    if (param.kind === "color")
      return (
        <Line key={param.name} id={field} label={label} param={param} fields={fields}>
          <Opener id={field} open={on} label={label} onToggle={toggle}>
            <span className="size-3.5 shrink-0 rounded-[2px] border border-ink/20" style={{ background: String(value) }} />
            <span title={String(value).toUpperCase()} className="min-w-0 flex-1 truncate">{colorName(String(value))}</span>
          </Opener>
          {on ? <Colors label={label} value={String(value)} onPick={(v) => { onSave(param, v); shut() }} onDrag={(v) => settle(param, v)} onClose={shut} /> : null}
        </Line>
      )
    if (param.kind === "artwork") {
      const picture = artwork?.kept.find((k) => k.name === value)?.picture
      return (
        <Line key={param.name} id={field} label={label} param={param} fields={fields}>
          <Opener tall id={field} open={on} label={label} onToggle={toggle}>
            {picture ? <img src={picture} alt="" draggable={false} className="size-[22px] shrink-0 rounded-[2px] border border-line bg-white object-contain p-0.5" /> : null}
            <span className="min-w-0 flex-1 truncate">{words(String(value))}</span>
          </Opener>
          {on ? <Logos label={label} value={String(value)} source={artwork} onPick={(v) => onSave(param, v)} onClose={shut} /> : null}
        </Line>
      )
    }
    if (param.kind === "layout") {
      const grid = parseLayout(String(value))
      const size = stats?.size_mm
      return (
        <Line key={param.name} id={field} label={label} param={param} fields={fields}>
          <Opener tall id={field} open={on} label={label} onToggle={toggle}>
            {grid ? <Plan grid={grid} /> : null}
            <span className="min-w-0 flex-1 truncate">{grid ? compartments(grid).length : "Not drawn"}</span>
          </Opener>
          {on ? (
            <Box onClose={shut} className="p-0!">
              <LayoutEditor
                compact
                param={param}
                value={String(value)}
                dirty={value !== param.default}
                footprint={size ? [size[0], size[1]] : null}
                sizes={stats?.compartments?.find((c) => c.layout === value)?.cells ?? null}
                reset={null}
                onValue={(v) => onSave(param, v)}
              />
            </Box>
          ) : null}
        </Line>
      )
    }
    return null
  }

  if (!rows.length) return null
  const shown = folds && !open ? rows.slice(0, FIRST) : rows
  return (
    <div role="group" aria-label="Choices" className={clsx("chrome flex flex-col gap-2.5 border-b border-line px-3.5", rows.length === 1 && !box ? "py-1" : "py-3")}>
      {shown.map((item) => {
        const note = shared && inRow(item).map(shared).find(Boolean)
        return note ? <div key={inRow(item)[0].name}>{row(item)}<SharedNote note={note} onLight={onLight} /></div> : row(item)
      })}
      {folds ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => unfold(!open)}
          className="-mx-1 flex h-6 items-center justify-between rounded-[3px] px-1 text-[13px] leading-[18px] font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          {open ? "Show less" : `${rows.length - FIRST} more`}
          <Icon name={open ? "chevron-up" : "chevron-down"} className="mr-1.5" />
        </button>
      ) : null}
    </div>
  )
}

/** Enter in a text field is done with it, which leaving it says too. */
const enterLeaves = (event: KeyboardEvent) => {
  if (event.key !== "Enter" || event.nativeEvent.isComposing) return
  event.preventDefault()
  ;(event.target as HTMLElement).blur()
}

/** Saves the one of these whose field was left. */
function leave(field: HTMLElement, params: Param[], prefix: string, at: (param: Param) => Value, onSave: (param: Param, value: Value) => void) {
  const param = params.find((p) => prefix + p.name === field.id)
  if (param) onSave(param, at(param))
}

/** A name and its control, and under both whatever the control opens. */
function Line({ id, label, param, fields, children }: { id?: string; label: string; param: Param; /** The class that says how wide the field is. Without one it is as wide as its control. */ fields?: string; children: ReactNode }) {
  return (
    <div className={clsx("grid min-h-7 items-center gap-x-2 gap-y-2.5", fields ?? "grid-cols-[minmax(0,1fr)_auto]")}>
      <label htmlFor={id} id={id && `${id}-label`} title={param.description} className="truncate text-[13px] leading-[18px] text-ink-soft">{label}</label>
      {children}
    </div>
  )
}

/** Two counts that belong together, each typed in like the size. */
function Pair({ pair, at, onTry, onSave }: { pair: [Param, Param]; at: (param: Param) => Value; onTry: (name: string, value: Value) => void; onSave: (param: Param, value: Value) => void }) {
  const name = nameOf({ ...pair[0], name: pair[0].name.slice(0, -2) })
  return (
    <div role="group" aria-label={name} className="flex h-7 items-center justify-between gap-2">
      <span title={pair.map((p) => p.description).filter(Boolean).join("\n") || undefined} className="truncate text-[13px] leading-[18px] text-ink-soft">{name}</span>
      <span className="mono-value flex items-center gap-[7px]">
        {pair.map((param, i) => (
          <span key={param.name} className="contents">
            {i ? <span aria-hidden="true" className="font-normal text-muted">×</span> : null}
            <SizeField label={`${name} ${i ? "deep" : "across"}`} param={param} value={at(param) as number} onTyping={(v) => v === null && onTry(param.name, at(param))} onSave={(v) => onSave(param, v)} />
          </span>
        ))}
      </span>
    </div>
  )
}

/** The field of a choice too big for one row: what is chosen, and the way to the rest. */
function Opener({ id, open, tall, label, onToggle, children }: { id: string; open: boolean; tall?: boolean; label: string; onToggle: () => void; children: ReactNode }) {
  return (
    <button
      id={id}
      type="button"
      aria-expanded={open}
      aria-labelledby={`${id}-label ${id}`}
      title={`Change ${label.toLowerCase()}`}
      onClick={onToggle}
      className={clsx("flex w-full items-center gap-2 rounded-control border px-2 text-left text-[13px] leading-[18px] text-ink outline-none transition-colors focus-visible:border-accent", tall ? "h-8" : "h-7", open ? "border-accent" : "border-line hover:border-panel-edge")}
    >
      {children}
      <Icon name={open ? "chevron-up" : "chevron-down"} className="shrink-0 text-muted" />
    </button>
  )
}

/** What opens under a row. Escape closes it, and it comes into view when the card has to scroll. */
function Box({ onClose, onDrop, className, children }: { onClose: () => void; onDrop?: (event: DragEvent) => void; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  // In braces: newer browsers answer this with a promise, which is no cleanup.
  useEffect(() => {
    root.current?.scrollIntoView?.({ block: "nearest" })
  }, [])
  return (
    <div
      ref={root}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }}
      onDragOver={onDrop && ((e) => e.preventDefault())}
      onDrop={onDrop}
      className={clsx("col-span-2 min-w-0 rounded-content border border-line p-2", className)}
    >
      {children}
    </div>
  )
}

const swatchRow = "flex h-7 min-w-0 items-center gap-2 rounded-control px-1.5 text-left text-xs text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"

/** The code of a color that is none of the eight, to read and to type. */
function ColorCode({ label, value, onPick }: { label: string; value: string; onPick: (hex: string) => void }) {
  const [text, setText] = useState<string | null>(null)
  const done = () => {
    const [, code] = /^\s*#?([0-9a-f]{6}|[0-9a-f]{3})\s*$/i.exec(text ?? "") ?? []
    setText(null)
    if (!code) return
    const hex = `#${code.length === 3 ? [...code].map((c) => c + c).join("") : code}`.toLowerCase()
    if (hex !== value.toLowerCase()) onPick(hex)
  }
  return (
    <input
      value={text ?? value.toUpperCase()}
      aria-label={`${label}, color code`}
      title="The color's code, like #1F2A44"
      spellCheck={false}
      autoComplete="off"
      maxLength={9}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setText(e.target.value)}
      onBlur={done}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault()
          e.currentTarget.blur()
        } else if (e.key === "Escape" && text !== null) {
          e.preventDefault()
          setText(null)
        }
      }}
      className="mono-value h-[22px] w-[68px] shrink-0 rounded-control border border-line bg-ground px-1.5 text-ink outline-none focus:border-accent"
    />
  )
}

function Colors({ label, value, onPick, onDrag, onClose }: { label: string; value: string; onPick: (hex: string) => void; onDrag: (hex: string) => void; onClose: () => void }) {
  const own = !FILAMENTS.some((f) => f.hex === value.toLowerCase())
  return (
    <Box onClose={onClose} className="p-1!">
      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-x-1">
        {FILAMENTS.map((f) => {
          const chosen = f.hex === value.toLowerCase()
          return (
            <button key={f.hex} type="button" role="radio" aria-checked={chosen} autoFocus={chosen} onClick={() => onPick(f.hex)} className={clsx(swatchRow, chosen && "bg-raised")}>
              <span className="size-3.5 shrink-0 rounded-[2px] border border-ink/20" style={{ background: f.hex }} />
              {f.name}
            </button>
          )
        })}
        <div className="col-span-2 flex items-center gap-1">
        <label className={clsx(swatchRow, "relative flex-1 cursor-pointer focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-accent", own && "bg-raised")}>
          <span className="size-3.5 shrink-0 rounded-[2px] border border-ink/20" style={{ background: own ? value : "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)" }} />
          Any other color
          <input type="color" autoFocus={own} value={value.toLowerCase()} onChange={(e) => onDrag(e.target.value)} aria-label={`${label}, any other color`} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <ColorCode label={label} value={value} onPick={onPick} />
        </div>
      </div>
    </Box>
  )
}

function Logos({ label, value, source, onPick, onClose }: { label: string; value: string; source?: ArtworkSource; onPick: (name: string) => void; onClose: () => void }) {
  const [adding, setAdding] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  // Tracing takes seconds. The answer goes nowhere once this is closed.
  const here = useRef(true)
  useEffect(() => {
    here.current = true
    return () => void (here.current = false)
  }, [])
  const add = async (file?: File) => {
    if (!file || !source || adding) return
    setAdding(true)
    setProblem(null)
    try {
      const name = await source.onAdd(file)
      if (here.current) onPick(name)
    } catch (failure) {
      if (here.current) setProblem(`${file.name} was not added: ${failure instanceof Error ? failure.message : String(failure)}`)
    } finally {
      if (here.current) setAdding(false)
    }
  }
  const tile = "flex size-11 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  return (
    <Box
      onClose={onClose}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void add(e.dataTransfer.files[0])
      }}
    >
      <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-[7px] p-0.5">
        {source?.kept.map((art) => {
          const chosen = art.name === value
          return (
            <button key={art.name} type="button" role="radio" autoFocus={chosen} aria-checked={chosen} aria-label={words(art.name)} title={words(art.name)} onClick={() => { setProblem(null); onPick(art.name) }} className={clsx(tile, "border-line bg-white p-1.5", chosen && "ring-2 ring-ink ring-offset-2 ring-offset-ground")}>
              <img src={art.picture} alt="" draggable={false} className="size-full object-contain" />
            </button>
          )
        })}
        {source ? (
          <label title="Add a logo or drawing: an SVG, PNG or JPG" className={clsx(tile, "cursor-pointer border-dashed border-panel-edge text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent hover:text-ink", adding && "cursor-progress motion-safe:animate-pulse")}>
            <Icon name="plus" />
            <input type="file" accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg" disabled={adding} aria-label={`${label}, add a logo or drawing`} className="sr-only" onChange={(e: ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; e.target.value = ""; void add(file) }} />
          </label>
        ) : null}
      </div>
      {problem ? <p role="alert" className="pt-2 text-xs leading-4 text-fail">{problem}</p> : <p className="pt-2 text-xs leading-4 text-muted">{adding ? "Adding it…" : "Add an SVG, PNG or JPG"}</p>}
    </Box>
  )
}

/** The compartments as a small drawing, back at the top. */
function Plan({ grid }: { grid: NonNullable<ReturnType<typeof parseLayout>> }) {
  const [w, h] = [26 / grid[0].length, 18 / grid.length]
  return (
    <svg aria-hidden="true" width={27} height={19} className="shrink-0 text-ink-soft" fill="none" stroke="currentColor">
      {compartments(grid).map((c) => <rect key={c.name} x={0.5 + c.col * w} y={0.5 + c.row * h} width={c.cols * w} height={c.rows * h} />)}
    </svg>
  )
}

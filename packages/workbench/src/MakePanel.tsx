import clsx from "clsx"
import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { Button, Icon, StageBuilding, StageColumn, StageWaiting, useBeside } from "@nurb/ui"
import { activity } from "./activity"
import type { setSheetSize } from "./api"
import SheetView, { AlsoNeeded, useSizes } from "./SheetView"
import ToolPicture from "./ToolPicture"

/** The person's machine, as the engine knows it. */
export interface Machine {
  name: string | null
  /** What it reaches, or its mat. */
  area: string
  guess: boolean
  /** The program its maker names, or null when nurb has no page that says so. */
  program: string | null
  /** The models to pick from while nobody knows which one it is. */
  models: string[] | null
}

/** One sheet the pieces come from, with whichever sizes matter to the machine. */
export interface Stock {
  material: string
  thick?: number
  said?: string
  measured?: string | null
  differs?: boolean
  sheet: string
  sheet_guess: boolean
  kerf?: string
  kerf_guess?: boolean
}

interface Piece { letter: string; name: string; count: number; size: string; about: string; material: string }
interface Sheet { number: number; material: string; thick?: number; selected: string; notes: string[]; pieces: { letter: string }[] }

/** What a plan or a refusal comes down to for the panel, whichever machine it is for. */
export interface Known<S extends Sheet> {
  unit: "in" | "mm"
  machine: Machine
  stocks: Stock[]
  bit?: { said: string; guess: boolean; room: string }
  plan: { pieces: Piece[]; sheets: S[]; joined?: boolean } | null
  refused: string[] | null
}

/** The words and drawings that differ from one machine to the next. */
export interface Tool {
  way: "laser" | "cnc" | "cutter"
  picture: string
  /** What it is called while nurb knows no more. */
  called: string
  /** The file it takes, as in "Download laser file". */
  file: string
  sheet: "sheet" | "mat"
  area: { kind: "area" | "reach" | "mat"; words: string; name: string; title: string; ask: string }
  /** Where the file is opened, when nurb doesn't know the program's name. */
  elsewhere: string
}

/** What to set in the other program: the words of a row, and what goes with them. */
export type Step = [what: string, set: string]

type Size = Parameters<typeof setSheetSize>[2]
const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const heading = "text-[13px] leading-[18px] font-semibold text-ink"
const soft = "text-[13px] leading-[18px] text-ink-soft"
const section = "shrink-0 border-b border-line-soft px-4 py-[13px] last:border-b-0"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const link = `text-[13px] leading-[18px] font-medium rounded-[3px] text-accent-ink hover:text-accent ${focus}`
const field = "h-8 rounded-[4px] border border-line bg-ground text-[13px] leading-[18px] text-ink placeholder:text-muted focus-within:border-accent focus:border-accent focus:outline-none"
const upper = (text: string) => text.replace(/^./, (c) => c.toUpperCase())
/** A size the way it goes to the engine, which wants a unit on it. */
const united = (typed: string, unit: string) => (/[a-z"″'′]\s*$/i.test(typed) ? typed : `${typed} ${unit}`)

function Warning({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={clsx(soft, "flex items-start gap-2", className)}>
      <Icon name="warning" className="mt-[3px] shrink-0 text-warn" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

/** A known size: text to read, which turns into a field in the same place when it is clicked. `more` shows while it is open. */
function Value({ label, value, unit, busy, quiet, more, onSize }: { label: string; value: string; unit?: string; busy: boolean; quiet?: boolean; more?: ReactNode; onSize: (size: string) => Promise<void> }) {
  const whole = unit ? `${value} ${unit}` : value
  const [typed, setTyped] = useState<string | null>(null)
  // What was sent stays in sight until the answer to it is, so the old size doesn't come back for a moment.
  const [sent, setSent] = useState<string | null>(null)
  const box = useRef<HTMLSpanElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const back = useRef(false)
  useEffect(() => {
    if (busy || sent === null) return
    const wait = setTimeout(() => setSent(null), 60)
    return () => clearTimeout(wait)
  }, [busy, sent, whole])
  useEffect(() => {
    if (typed === null && back.current) button.current?.focus()
    back.current = false
  }, [typed])
  const close = (save: boolean) => {
    const now = typed?.trim()
    setTyped(null)
    if (!save || !now || now === whole) return
    const size = unit ? united(now, unit) : now
    setSent(size)
    void onSize(size)
  }
  if (typed === null) {
    return (
      <button ref={button} type="button" aria-label={`${label}: ${whole}. Change it`} aria-disabled={busy} onClick={() => !busy && setTyped(whole)}
        className={clsx("cursor-pointer rounded-[2px] text-[13px] leading-[18px] underline-offset-4 aria-disabled:cursor-default", focus,
          quiet ? "text-ink-soft hover:underline hover:decoration-muted" : "shrink-0 font-medium text-ink underline decoration-panel-edge decoration-1 hover:decoration-ink", sent !== null && "opacity-60")}>
        {sent ?? whole}
      </button>
    )
  }
  return (
    <span ref={box} className="contents"
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) close(true) }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" && !(e.key === "Enter" && e.target instanceof HTMLInputElement)) return
        e.preventDefault()
        e.stopPropagation()
        back.current = true
        close(e.key === "Enter")
      }}>
      <input autoFocus aria-label={label} value={typed} onFocus={(e) => e.currentTarget.select()} onChange={(e) => setTyped(e.target.value)}
        style={{ width: `calc(${Math.max(7, typed.length + 1)}ch + 18px)` }}
        className={clsx("h-[26px] rounded-[4px] border border-accent bg-ground px-2 text-[13px] leading-[18px] font-medium text-ink outline-none", !quiet && "-mr-[9px] text-right")} />
      {more ? <span className="flex h-[26px] basis-full items-center justify-end">{more}</span> : null}
    </span>
  )
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-[26px] flex-wrap items-center justify-between gap-x-3">
    <span className={clsx(soft, "min-w-0 flex-1 truncate")} title={label}>{label}</span>
    {children}
  </div>
)

/** The one thing nurb needs to know next. */
function Ask({ title, children, controls }: { title: string; children: ReactNode; controls: ReactNode }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="-mx-2 flex flex-col gap-2.5 rounded-[6px] bg-raised p-3">
      <div className="flex flex-col gap-0.5">
        <h3 id={id} className={heading}>{title}</h3>
        <p className={soft}>{children}</p>
      </div>
      {controls}
    </div>
  )
}

/** Runs something as soon as nothing else is going on, so an answer typed while the last one is worked in isn't lost. */
function useWhenFree(busy: boolean, run: () => void) {
  const [due, setDue] = useState(false)
  useEffect(() => {
    if (!due || busy) return
    setDue(false)
    run()
  }, [due, busy])
  return () => setDue(true)
}

/** Where the answer is typed. Enter sends it, and so does leaving the field. */
function Answer({ label, unit, placeholder, busy, autoFocus, className, onSize, onEscape }: { label: string; unit: string; placeholder?: string; busy: boolean; autoFocus?: boolean; className?: string; onSize: (size: string) => Promise<void>; onEscape?: () => void }) {
  const [typed, setTyped] = useState("")
  const send = useWhenFree(busy, () => {
    if (typed.trim()) void onSize(united(typed.trim(), unit)).then(() => setTyped(""))
  })
  return (
    <label className={clsx(field, "flex items-center gap-[5px] px-[11px]", className)}>
      <input autoFocus={autoFocus} aria-label={label} value={typed} inputMode="decimal" placeholder={placeholder}
        onChange={(e) => setTyped(e.target.value)} onBlur={send}
        onKeyDown={(e) => {
          if (e.key === "Enter") send()
          if (e.key === "Escape") {
            setTyped("")
            onEscape?.()
          }
        }}
        className={clsx("w-0 min-w-0 flex-1 border-0 bg-transparent p-0 outline-none placeholder:text-muted", !placeholder && "text-right")} />
      {placeholder && !typed ? null : <span aria-hidden className="shrink-0 text-muted">{unit}</span>}
    </label>
  )
}

/** A model to pick from the ones nurb knows, by its name or by typing the start of it. */
function Models({ label, models, busy, onPick }: { label: string; models: string[]; busy: boolean; onPick: (model: string) => void }) {
  const [at, setAt] = useState<number | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: "", when: 0 })
  const id = useId()
  const open = at !== null
  useBeside(list, button, open, { align: "left", gap: 4 })
  useEffect(() => {
    if (!open) return
    list.current?.focus({ preventScroll: true })
    const outside = (event: PointerEvent) => {
      if (!list.current?.contains(event.target as Node) && !button.current?.contains(event.target as Node)) setAt(null)
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [open])
  useEffect(() => {
    if (at !== null) document.getElementById(`${id}-${at}`)?.scrollIntoView?.({ block: "nearest" })
  }, [at, id])
  const close = () => {
    setAt(null)
    button.current?.focus({ preventScroll: true })
  }
  const pick = (index: number) => {
    close()
    onPick(models[index])
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (at === null) return
    const last = models.length - 1
    const moves: Record<string, number> = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last, PageDown: Math.min(at + 7, last), PageUp: Math.max(at - 7, 0) }
    const now = Date.now()
    if (event.key in moves) setAt(moves[event.key])
    else if (event.key === "Enter" || (event.key === " " && now - typed.current.when > 700)) pick(at)
    else if (event.key === "Escape") close()
    else if (event.key === "Tab") return close()
    else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const text = (now - typed.current.when > 700 ? "" : typed.current.text) + event.key.toLowerCase()
      typed.current = { text, when: now }
      // "p2" finds the xTool P2 too, because people know the model better than its maker.
      const starts = models.findIndex((name) => name.toLowerCase().startsWith(text))
      const found = starts >= 0 ? starts : models.findIndex((name) => name.toLowerCase().includes(` ${text}`))
      if (found >= 0) setAt(found)
    } else return
    event.preventDefault()
    event.stopPropagation()
  }
  return (
    <>
      <button ref={button} type="button" aria-label={`${label} model`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} disabled={busy}
        onClick={() => setAt(open ? null : 0)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
          event.preventDefault()
          setAt(0)
        }}
        className={clsx(field, "chrome flex w-full items-center justify-between px-[11px] focus-visible:border-accent", open ? "border-accent" : "hover:border-panel-edge")}>
        <span className="text-muted">Choose a model</span>
        <Icon name="chevron-down" className="text-muted" />
      </button>
      {open ? (
        <div ref={list} id={id} role="listbox" tabIndex={-1} aria-label={`${label} models`} aria-activedescendant={`${id}-${at}`} onKeyDown={onKeyDown}
          className="chrome fixed z-30 flex max-h-[242px] w-[246px] flex-col overflow-y-auto rounded-[6px] border border-panel-edge bg-ground p-1 shadow-[0_2px_6px_#182a4a1f,0_24px_56px_#182a4a33] outline-none in-data-[theme=dark]:shadow-[0_2px_6px_#00000066,0_24px_56px_#00000099]">
          {models.map((name, i) => (
            <div key={name} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => pick(i)}
              className={clsx("flex h-[30px] shrink-0 items-center rounded-[3px] px-2 text-[13px] leading-[18px] text-ink", i === at && "bg-raised")}>
              <span className="truncate">{name}</span>
            </div>
          ))}
        </div>
      ) : null}
    </>
  )
}

/** Width and depth, sent together once both are there. */
function Area({ unit, busy, onSize }: { unit: string; busy: boolean; onSize: (size: string) => Promise<void> }) {
  const [sides, setSides] = useState(["", ""])
  const box = useRef<HTMLDivElement>(null)
  const send = useWhenFree(busy, () => {
    const [wide, deep] = sides.map((side) => side.trim())
    if (wide && deep) void onSize(united(`${wide} x ${deep}`, unit))
  })
  return (
    <div ref={box} className="flex items-center gap-2" onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) send() }}>
      {["Width", "Depth"].map((side, i) => (
        <span key={side} className="contents">
          {i ? <span className={soft}>×</span> : null}
          <input aria-label={side} placeholder={side} value={sides[i]} inputMode="decimal" className={clsx(field, "w-[90px] px-[11px]")}
            onChange={(e) => setSides(sides.map((was, k) => (k === i ? e.target.value : was)))}
            onKeyDown={(e) => { if (e.key === "Enter") send() }} />
        </span>
      ))}
      <span className={soft}>{unit}</span>
    </div>
  )
}

const COLOR = /\b(white|black|gr[ae]y|silver|red|orange|yellow|gold|green|teal|turquoise|aqua|blue|navy|purple|violet|lavender|pink|magenta|coral|burgundy|maroon|brown|tan|beige|cream|ivory|clear|rainbow|copper|mint|lime)\b/i
/** Each material's color, "navy" and "gold", or null when that doesn't tell them all apart. */
function colorsOf(materials: string[]): Map<string, string> | null {
  const own = materials.map((one) => COLOR.exec(one)?.[0].toLowerCase() ?? "")
  return own.every(Boolean) && new Set(own).size === own.length ? new Map(materials.map((one, i) => [one, own[i]])) : null
}

function Pieces({ tool, known, pieces, at, waiting, picked, onPick }: { tool: Tool; known: Known<Sheet> | null; pieces: Piece[]; at: number; waiting: boolean; picked: string | null; onPick: (letter: string | null) => void }) {
  const plan = known?.plan
  const lettered = tool.way !== "cutter"
  const materials = [...new Set(pieces.map((p) => p.material))]
  // On a cutting machine the color is what tells two pieces apart. A sheet of plywood gets a line of its own.
  const colors = materials.length > 1 && !lettered ? colorsOf(materials) : null
  const count = pieces.reduce((sum, p) => sum + p.count, 0)
  const title = `${known?.refused ? "" : "Cut "}${count} ${count === 1 ? "piece" : "pieces"}`
  const elsewhere = (letter: string) => {
    if (!plan || !lettered || plan.sheets.length < 2 || plan.sheets[at].pieces.some((p) => p.letter === letter)) return null
    return plan.sheets.find((sheet) => sheet.pieces.some((p) => p.letter === letter))?.number ?? null
  }
  return (
    <section aria-label="Pieces" className={section}>
      <div className="flex justify-between pb-[5px]">
        <h2 className={heading}>{title}</h2>
        {plan && !waiting ? <span className="text-[13px] leading-[18px] text-muted">{known.unit}</span> : null}
      </div>
      <ul onPointerLeave={() => onPick(null)}>
        {pieces.map((p, i) => {
          const color = colors?.get(p.material)
          const name = color && !p.name.toLowerCase().includes(color) ? `${p.name}, ${color}` : p.name
          const other = elsewhere(p.letter)
          const on = picked === p.letter
          return (
            <li key={p.letter} onPointerEnter={() => onPick(p.letter)}>
              {materials.length > 1 && !colors && p.material !== pieces[i - 1]?.material ? <p className={clsx("truncate pb-0.5 text-[13px] leading-[18px] text-muted", i > 0 && "pt-1.5")} title={p.material}>{upper(p.material)}</p> : null}
              <div title={p.size ? `${p.name}, ${p.size}${known ? ` ${known.unit}` : ""}` : p.name} className={clsx("-mx-2 flex h-[26px] items-center rounded-[3px] px-2 text-[13px] leading-[18px]", on && "bg-raised")}>
                {lettered ? <span className="w-[22px] shrink-0 font-semibold text-ink">{p.letter}</span> : null}
                <span className={clsx("min-w-0 truncate", on ? "text-ink" : "text-ink-soft")}>{name}{p.count > 1 ? ` ×${p.count}` : ""}</span>
                {other ? <span className="shrink-0 pl-2 text-muted">{tool.sheet} {other}</span> : null}
                <span className="ml-auto shrink-0 pl-3 font-medium text-ink">{waiting ? "" : p.about}</span>
              </div>
            </li>
          )
        })}
      </ul>
      {plan?.sheets[at].notes.map((why) => <Warning key={why} className="pt-[9px]">{why}</Warning>)}
    </section>
  )
}

/** What the sheet is, as nurb knows it, and one question for what it doesn't. */
function Material({ known, stock, silent, warning, busy, stale, writing, said, onSize, onTest }: { known: Known<Sheet>; stock: Stock; /** Something else is being asked. */ silent: boolean; warning: string | null; busy: boolean; stale: boolean; writing: boolean; said: ReactNode; onSize: (sent: Size) => Promise<void>; onTest: () => void }) {
  const [again, measureAgain] = useState(false)
  const { unit, bit, plan } = known
  const { material } = stock
  // Without a plan nobody has looked. A laser cuts joints more often than not, so it asks.
  const joined = plan ? !!plan.joined : stock.kerf !== undefined
  const thickness = (size: string) => onSize({ kind: "thickness", size, material }).then(() => measureAgain(false))
  const question = silent ? null : again ? "thickness" : stock.differs && !stale ? "differs" : stock.measured === null && joined ? "thickness" : stock.kerf_guess ? "kerf" : bit?.guess ? "bit" : null
  const rows: ReactNode[] = []
  const ask = (key: string, box: ReactNode, last: boolean) => rows.push(<div key={key} className={clsx(rows.length ? "pt-2" : "pt-1", !last && "pb-2")}>{box}</div>)
  const fitTest = <button type="button" disabled={writing} className={link} onMouseDown={(e) => e.preventDefault()} onClick={onTest}>Download fit test</button>

  if (stock.said !== undefined) {
    if (question === "differs") {
      ask("thickness", (
        <Ask title={`Yours is ${stock.measured} ${unit} thick`} controls={
          <div className="flex gap-2">
            <Button variant="ink" className="h-8 px-3.5" disabled={busy} onClick={() => void thickness(`${stock.measured} ${unit}`)}>Use {stock.measured} {unit}</Button>
            <Button className="h-8 px-[13px]" disabled={busy} onClick={() => measureAgain(true)}>Measure again</Button>
          </div>
        }>
          {joined ? `These joints are drawn for ${stock.said} ${unit}, so they won’t go together.` : `The design is drawn for ${stock.said} ${unit}.`}
        </Ask>
      ), false)
    } else if (question === "thickness") {
      ask("thickness", (
        <Ask title="How thick is it really?" controls={<Answer label="Thickness" unit={unit} busy={busy} autoFocus={again} className="w-[98px]" onSize={thickness} onEscape={() => measureAgain(false)} />}>
          {joined ? "Joints fit only at the real thickness. Measure yours with calipers." : "Measure yours with calipers."}
        </Ask>
      ), false)
    } else {
      rows.push(<Row key="thickness" label={stock.measured === null ? "Thickness, not measured" : "Thickness, measured"}><Value label="Thickness" value={stock.said} unit={unit} busy={busy} onSize={thickness} /></Row>)
    }
  }
  rows.push(<Row key="sheet" label={stock.sheet_guess ? "Sheet, if yours is" : "Sheet"}><Value label="Sheet" value={stock.sheet} busy={busy} onSize={(size) => onSize({ kind: "sheet", size, material })} /></Row>)
  if (stock.kerf !== undefined) {
    const kerf = (size: string) => onSize({ kind: "kerf", size, material })
    if (question === "kerf") {
      ask("kerf", (
        <Ask title="How much does your laser cut away?" controls={
          <div className="flex gap-2">
            <Button className="h-8 px-[11px]" disabled={writing} onClick={onTest}>Download fit test</Button>
            <Answer label="Your laser cuts away" unit={unit} busy={busy} className="w-[98px]" onSize={kerf} />
          </div>
        }>
          Cut the fit test, with its blue numbers scored, then type the number under the tightest slot that takes the tab. Until then, nurb uses {stock.kerf} {unit}.
        </Ask>
      ), true)
    } else {
      rows.push(<Row key="kerf" label={stock.kerf_guess ? "Your laser cuts away, a guess" : "Your laser cuts away"}><Value label="Your laser cuts away" value={stock.kerf} unit={unit} busy={busy} more={fitTest} onSize={kerf} /></Row>)
    }
  }
  if (bit) {
    const width = (size: string) => onSize({ kind: "bit", size })
    if (question === "bit") {
      ask("bit", (
        <Ask title="How wide is your bit?" controls={
          <div className="flex gap-2">
            {(unit === "in" ? ["1/8 in", "1/4 in"] : ["3 mm", "6 mm"]).map((size) => <Button key={size} className="h-8 px-[11px]" disabled={busy} onClick={() => void width(size)}>{size}</Button>)}
            <Answer label="Another width" unit={unit} placeholder="Other" busy={busy} className="min-w-0 flex-1" onSize={width} />
          </div>
        }>
          nurb clears the corners for it. Until you say, it uses {bit.said} {unit}.
        </Ask>
      ), true)
    } else {
      rows.push(<Row key="bit" label={bit.guess ? "Bit, a guess" : "Bit"}><Value label="Bit" value={bit.said} unit={unit} busy={busy} onSize={width} /></Row>)
    }
    if (joined && question !== "bit") rows.push(<Row key="room" label="Gap in the joints"><Value label="Gap in the joints" value={bit.room} unit={unit} busy={busy} onSize={(size) => onSize({ kind: "room", size })} /></Row>)
  }
  return (
    <section aria-label={material} className={section}>
      <h2 className={clsx(heading, "pb-[5px]")}>{upper(material)}</h2>
      {rows}
      {warning ? <Warning className="pt-[9px]">{warning}</Warning> : null}
      {said}
    </section>
  )
}

/** What came of a size that was typed, when there is something to say. */
function Said({ said, onAsk }: { said: ReturnType<typeof useSizes>["said"]; onAsk?: (text: string) => void }) {
  if (!said) return null
  return (
    <p role={said.bad ? "alert" : "status"} className={clsx("pt-2 text-[13px] leading-[18px]", said.bad ? "text-fail" : "text-ink-soft")}>
      {said.text}{" "}
      {said.ask && onAsk ? <button type="button" className={link} onClick={() => onAsk(said.ask!)}>Change it in the chat</button> : null}
    </p>
  )
}

type Shared = Omit<ComponentProps<typeof SheetView>, "sheets">

/** Make, at a machine that cuts from a file: the pieces where they are cut, beside the machine, the pieces, the
 *  material and what to set in the other program. One pattern for the laser, the CNC router and the cutting machine. */
export default function MachineMake<S extends Sheet>({ tool, known, listed, error, busy: loading, refresh, drawing, steps, safety, write, ref, part, making, values, building, shown, tabs, hardware, savedHardware, onManageHardware, notices, save, onApply, onAsk, onOpenLink, onCopy, onDesign }: Shared & {
  tool: Tool
  known: Known<S> | null
  /** The pieces as the build lists them, for while there is no plan. */
  listed: { letter?: string; name: string; count: number; material?: string }[]
  error: string | null
  busy: boolean
  refresh: () => void
  drawing: (at: number, picked: string | null, onPick: (letter: string | null) => void) => ReactNode
  steps: (sheet: S, stock: Stock | undefined, unit: string) => Step[]
  safety: (sheet: S, program: string) => string | null
  /** The file of a sheet, or a fit test for a material. */
  write: (what: { sheet: number } | { test: string }) => Promise<{ blob: Blob; filename: string }>
}) {
  const [picked, pick] = useState<string | null>(null)
  const [writing, setWriting] = useState<"file" | "test" | null>(null)
  const { saving, said, setSize } = useSizes(part, values, onApply, refresh)
  const failed = part.build?.status === "error"
  const plan = known?.plan ?? null
  const refused = known?.refused ?? null
  // A file for the shape before this one is not a file to cut.
  const waiting = loading || building || !!part.build?.checking
  const busy = saving || waiting
  const at = Math.min(shown, (plan?.sheets.length ?? 1) - 1)
  const sheet = plan?.sheets[at]
  const many = (plan?.sheets.length ?? 1) > 1
  const machine = known?.machine
  const unknown = machine?.models ?? null
  const pieces: Piece[] = plan
    ? plan.pieces
    : listed.map((one) => ({ letter: one.letter ?? "", name: one.name, count: one.count, size: "", about: "", material: one.material ?? "" }))
        .sort((a, b) => a.letter.length - b.letter.length || a.letter.localeCompare(b.letter))
  // The material on the sheet that is showing. With no sheet to show, all of them.
  const stocks = (known?.stocks ?? []).filter((stock) => !sheet || (stock.material === sheet.material && (stock.thick === undefined || sheet.thick === undefined || Math.abs(stock.thick - sheet.thick) < 0.001)))
  // The sheet of a stock, for what has to be put right on one that isn't showing.
  const sheetOf = (stock: Stock) => plan?.sheets.find((one) => one.material === stock.material && (stock.thick === undefined || one.thick === undefined || Math.abs(stock.thick - one.thick) < 0.001))
  const others = plan ? known!.stocks.filter((stock) => !stocks.includes(stock) && sheetOf(stock) && (stock.differs || (stock.measured === null && plan.joined))) : []
  const elsewhere = others.length ? `Look at ${tool.sheet} ${sheetOf(others[0])!.number} before you cut. ${others[0].differs ? `Your ${others[0].material} isn’t as thick as the design.` : `Nobody has measured the ${others[0].material}.`}` : null
  const program = machine?.program ?? null
  const place = program ? `In ${program}` : `In ${tool.elsewhere}`
  const caution = sheet ? safety(sheet, program ?? tool.elsewhere) : null
  const answer = <Said said={said} onAsk={onAsk} />
  // The question and the material each have a place for it.
  const answered = !failed && !!known && (!!unknown || stocks.length > 0)
  const scroller = useRef<HTMLDivElement>(null)
  const [below, setBelow] = useState(false)
  // An answered question goes away with the focus in it. The panel keeps it, so the next Tab goes on from here.
  const panel = useRef<HTMLElement>(null)
  const inside = useRef(false)
  useEffect(() => {
    if (inside.current && (document.activeElement === document.body || !document.activeElement)) panel.current?.focus({ preventScroll: true })
  })
  useEffect(() => {
    const at = (event: Event) => { inside.current = !!panel.current?.contains(event.target as Node) }
    document.addEventListener("focusin", at)
    document.addEventListener("pointerdown", at)
    return () => {
      document.removeEventListener("focusin", at)
      document.removeEventListener("pointerdown", at)
    }
  }, [])
  const look = () => {
    const el = scroller.current
    if (el) setBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 4)
  }
  useEffect(look)
  useEffect(() => {
    window.addEventListener("resize", look)
    return () => window.removeEventListener("resize", look)
  }, [])

  const download = async (what: { sheet: number } | { test: string }) => {
    const id = `${tool.way}-${part.id}-${Date.now()}`
    const title = "test" in what ? "Writing the fit test" : `Writing the ${tool.file}`
    setWriting("test" in what ? "test" : "file")
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await write(what)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, `The ${tool.file} did not finish.`), tone: "fail" })
      refresh()
    } finally {
      setWriting(null)
    }
  }

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid={`${tool.way}-stage`} className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="z-10 flex shrink-0 flex-col items-center gap-2">
            {notices}
            {tabs}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center"><StageBuilding open={!!known && waiting} label={building ? undefined : "Laying the pieces out"} /></div>
          <div className={clsx("flex min-h-0 flex-1 flex-col transition-opacity duration-300", !!known && waiting && "opacity-45")}>
            {plan ? (
              drawing(at, picked, pick)
            ) : refused ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 px-4 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">No {tool.file}</h2>
                <div className="flex flex-col gap-2">
                  {refused.slice(0, 4).map((why) => <p key={why} className="text-[14px] leading-5 text-pretty text-ink-soft">{why}</p>)}
                  {refused.length > 4 ? <p className="text-[14px] leading-5 text-ink-soft">And {refused.length - 4} more.</p> : null}
                </div>
                {onAsk ? <Button variant="accent" size="md" onClick={() => onAsk(`There is no ${tool.file} for this: ${refused.join(" ")} What can I do instead?`)}>Sort it out in the chat</Button> : null}
              </div>
            ) : error ? (
              <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 pb-16 text-center">
                <h2 className="text-[16px] leading-[22px] font-semibold text-ink">The {tool.file} did not load</h2>
                <p className="text-[14px] leading-5 text-ink-soft">{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </div>
            ) : (
              <StageWaiting title={`Getting the ${tool.file} ready`} doing="Laying the pieces out" />
            )}
          </div>
        </div>
      </StageColumn>

      <aside ref={panel} tabIndex={-1} aria-label="Make" className="panel outline-none z-10 flex max-h-full w-[288px] shrink-0 flex-col self-start overflow-hidden">
        {failed ? (
          <p role="alert" className="flex shrink-0 items-start gap-2 bg-fail-wash px-4 py-3 text-[13px] leading-[18px] text-ink">
            <Icon name="warning" className="mt-[3px] shrink-0 text-fail" />
            The last change didn’t build. This list is for the design before it.
          </p>
        ) : null}
        <header className="flex min-h-[65px] shrink-0 items-center gap-2 border-b border-line-soft py-3 pr-4 pl-2.5">
          <ToolPicture tool={tool.picture} size={40} />
          {machine ? (
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[14px] leading-5 font-semibold text-ink" title={machine.name ?? undefined}>{machine.name ?? tool.called}</h2>
              <div className={soft}>
                {unknown ? "Model not known" : <>{tool.area.words} <Value quiet={!machine.guess} label={tool.area.name} value={machine.area} busy={busy} onSize={(size) => setSize({ kind: tool.area.kind, size })} />{machine.guess ? ", a guess" : ""}</>}
              </div>
            </div>
          ) : null}
        </header>
        <div className="relative flex min-h-0 flex-col">
        <div ref={scroller} onScroll={look} className="min-h-0 overflow-y-auto">
          {known && unknown && !failed ? (
            <section aria-label={tool.called} className={section}>
              <Ask title={tool.area.title} controls={
                <>
                  <Models label={tool.called} models={unknown} busy={busy} onPick={(model) => void setSize({ kind: "model", size: model, way: tool.way })} />
                  <Area unit={tool.way === "cutter" ? "in" : known.unit} busy={busy} onSize={(size) => setSize({ kind: tool.area.kind, size })} />
                </>
              }>{tool.area.ask}</Ask>
              {answer}
            </section>
          ) : null}
          {said && !answered ? <section className={section}>{answer}</section> : null}
          <Pieces tool={tool} known={known} pieces={pieces} at={at} waiting={waiting} picked={picked} onPick={pick} />
          {known && (!unknown || refused) && !failed ? (
            <>
              {stocks.map((stock) => (
                <Material key={stock.material} known={known} stock={stock} silent={!!unknown} warning={stock === stocks.at(-1) ? elsewhere : null} busy={busy} stale={waiting} writing={writing !== null} onSize={setSize} onTest={() => void download({ test: stock.material })} said={stock === stocks.at(-1) && !unknown ? answer : null} />
              ))}
              {sheet ? (
                <section aria-label={place} className={section}>
                  <h2 className={clsx(heading, "pb-[5px]")}>{place}{many ? `, for ${tool.sheet} ${sheet.number}` : ""}</h2>
                  <dl>
                    {steps(sheet, stocks[0], known.unit).map(([what, set]) => (
                      <div key={what} className="flex min-h-[26px] py-1 text-[13px] leading-[18px]">
                        <dt className="w-[104px] shrink-0 font-medium text-ink">{what}</dt>
                        <dd className="min-w-0 whitespace-pre-line text-ink-soft">{set}</dd>
                      </div>
                    ))}
                  </dl>
                  {caution ? <Warning className="pt-[9px]">{caution}</Warning> : null}
                </section>
              ) : null}
            </>
          ) : null}
          <AlsoNeeded part={part} making={making} values={values} building={building} save={save} onAsk={onAsk} onOpenLink={onOpenLink} onCopy={onCopy} hardware={hardware} savedHardware={savedHardware} onManageHardware={onManageHardware} />
        </div>
        {/* A row can end exactly where the list is cut off, and a warning below it would go unseen. */}
        {below ? <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-ground to-transparent" /> : null}
        </div>
        {failed || sheet ? (
          <div className="flex shrink-0 flex-col border-t border-line-soft p-3">
            {failed ? (
              <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
            ) : (
              <Button variant="accent" size="md" disabled={!!unknown || busy || writing !== null} onClick={() => void download({ sheet: sheet!.number })}>
                {writing === "file" ? "Writing the file…" : many ? `Download ${tool.sheet} ${sheet!.number}` : `Download ${tool.file}`}
              </Button>
            )}
          </div>
        ) : null}
      </aside>
    </>
  )
}

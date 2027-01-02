import clsx from "clsx"
import { useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react"
import { DrawnCheck, HardwareList, Icon, type HardwareItem, type Params } from "@nurb/ui"
import type { Making, Part } from "./api"
import { MadeSections } from "./Making"
import { isConnected, ListOffer, OnHandContext, TheirParts } from "./onHand"
import { CountAndCost, hasCosts, onceEach, Sum } from "./costs"
import { shopping, type ToBuy } from "./shopping"
import type { useSizes } from "./sizes"
import ToolPicture from "./ToolPicture"

/** The pieces that every panel in Make is put together from, whatever the tool. */
export const heading = "text-[13px] leading-[18px] font-semibold text-ink"
export const soft = "text-[13px] leading-[18px] text-ink-soft"
export const section = "shrink-0 border-b border-line-soft px-4 py-[13px] last:border-b-0"
export const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
export const link = `text-[13px] leading-[18px] font-medium rounded-[3px] text-accent-ink hover:text-accent ${focus}`
export const field = "h-8 rounded-[4px] border border-line bg-ground text-[13px] leading-[18px] text-ink placeholder:text-muted focus-within:border-accent focus:border-accent focus:outline-none"
export const upper = (text: string) => text.replace(/^./, (c) => c.toUpperCase())
/** The engine writes for an agent too, with plain apostrophes. "56 × 44 in" stays on one line. */
export const curly = (text: string) => text.replace(/'/g, "’").replace(/(\d) × (\S+) (in|mm)\b/g, "$1\u00a0×\u00a0$2\u00a0$3")
/** A size the way it goes to the engine, which wants a unit on it. */
export const united = (typed: string, unit: string) => (/[a-z"″'′]\s*$/i.test(typed) ? typed : `${typed} ${unit}`)

export function Warning({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={clsx(soft, "flex items-start gap-2", className)}>
      <Icon name="warning" className="mt-[3px] shrink-0 text-warn" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

/** A known size: text to read, which turns into a field in the same place when it is clicked. `more` shows while it is open. */
export function Value({ label, value, unit, busy, quiet, inline, more, onSize }: { label: string; value: string; unit?: string; busy: boolean; quiet?: boolean; /** Words come after it. */ inline?: boolean; more?: ReactNode; onSize: (size: string) => Promise<void> }) {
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
        className={clsx("h-[26px] rounded-[4px] border border-accent bg-ground px-2 text-[13px] leading-[18px] font-medium text-ink outline-none", !quiet && !inline && "-mr-[9px] text-right")} />
      {more ? <span className="flex h-[26px] basis-full items-center justify-end">{more}</span> : null}
    </span>
  )
}

export const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-[26px] flex-wrap items-center justify-between gap-x-3">
    <span className={clsx(soft, "min-w-0 flex-1 truncate")} title={label}>{label}</span>
    {children}
  </div>
)

/** The one thing nurb needs to know next. */
export function Ask({ title, children, controls }: { title: string; children: ReactNode; controls: ReactNode }) {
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
export function useWhenFree(busy: boolean, run: () => void) {
  const [due, setDue] = useState(false)
  useEffect(() => {
    if (!due || busy) return
    setDue(false)
    run()
  }, [due, busy])
  return () => setDue(true)
}

/** Where the answer is typed. Enter sends it, and so does leaving the field. */
export function Answer({ label, unit, placeholder, busy, autoFocus, className, onSize, onEscape }: { label: string; unit: string; placeholder?: string; busy: boolean; autoFocus?: boolean; className?: string; onSize: (size: string) => Promise<void>; onEscape?: () => void }) {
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

/** What came of a size that was typed, when there is something to say. */
export function Said({ said, onAsk }: { said: ReturnType<typeof useSizes>["said"]; onAsk?: (text: string) => void }) {
  if (!said) return null
  return (
    <p role={said.bad ? "alert" : "status"} className={clsx("pt-2 text-[13px] leading-[18px]", said.bad ? "text-fail" : "text-ink-soft")}>
      {said.text}{" "}
      {said.ask && onAsk ? <button type="button" className={link} onClick={() => onAsk(said.ask!)}>Change it in the chat</button> : null}
    </p>
  )
}

/** What every view of Make is given, whichever tool it is for. */
export interface MakeProps {
  ref?: Ref<HTMLDivElement>
  part: Part
  making: Making
  values: Params
  building: boolean
  /** Which sheet, from 0. */
  shown: number
  tabs: ReactNode
  hardware: HardwareItem[]
  savedHardware: HardwareItem[] | null
  onManageHardware?: () => void
  /** What there is to know about the design itself, where nothing of it is printed. */
  about?: ReactNode
  notices?: ReactNode
  save: (filename: string, blob: Blob) => Promise<string | void>
  /** Saves a size into the design. */
  onApply: (values: Params) => Promise<void>
  /** Starts a message in the chat. */
  onAsk?: (text: string) => void
  onOpenLink?: (url: string) => void
  onCopy?: (text: string) => Promise<unknown> | void
  onDesign: () => void
}

/** The panel beside the stage: what it is made with, a list that scrolls, and the one thing to press. */
export function MakeAside({ failed, picture, header, footer, children }: { failed: boolean; picture: string; header: ReactNode; footer: ReactNode; children: ReactNode }) {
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
    // A list that opens or a picture that lands changes the height without a render here.
    const watch = new ResizeObserver(look)
    if (scroller.current) watch.observe(scroller.current)
    if (scroller.current?.firstElementChild) watch.observe(scroller.current.firstElementChild)
    return () => watch.disconnect()
  }, [])
  return (
    <aside ref={panel} tabIndex={-1} aria-label="Make" className="panel outline-none z-10 flex max-h-full w-[288px] shrink-0 flex-col self-start overflow-hidden">
      {failed ? (
        <p role="alert" className="flex shrink-0 items-start gap-2 bg-fail-wash px-4 py-3 text-[13px] leading-[18px] text-ink">
          <Icon name="warning" className="mt-[3px] shrink-0 text-fail" />
          The last change didn’t build. This list is for the design before it.
        </p>
      ) : null}
      <header className="flex min-h-[65px] shrink-0 items-center gap-2 border-b border-line-soft py-3 pr-4 pl-2.5">
        <ToolPicture tool={picture} size={40} />
        {header}
      </header>
      <div className="relative flex min-h-0 flex-col">
        <div ref={scroller} onScroll={look} className="min-h-0 overflow-y-auto">
          <div className="flex flex-col">{children}</div>
        </div>
        {/* A row can end exactly where the list is cut off, and a warning below it would go unseen. */}
        {below ? <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-ground to-transparent" /> : null}
      </div>
      {footer ? <div className="flex shrink-0 flex-col border-t border-line-soft p-3">{footer}</div> : null}
    </aside>
  )
}

/** The machine's name, and a line about it under it. */
export const Named = ({ name, pick, children }: { name: string; /** Puts the name in a button, for somebody with more than one. */ pick?: (name: ReactNode) => ReactNode; children?: ReactNode }) => (
  <div className="min-w-0 flex-1">
    <h2 className="truncate text-[14px] leading-5 font-semibold text-ink" title={name}>{pick ? pick(<span className="truncate">{name}</span>) : name}</h2>
    {children ? <div className={soft}>{children}</div> : null}
  </div>
)

export interface PieceRow {
  key: string
  /** What to write on it. Without letters anywhere, the names start at the edge. */
  letter?: string
  name: string
  count: number
  /** The size to tell it by, and the whole one for the tooltip. */
  about: string
  exact?: string
  /** Where else it is: "sheet 2". */
  elsewhere?: string | null
  /** What it is made from, said above the first of them. */
  from?: string
}

/** What to make. Pointing at a row, or going to it with the keyboard, marks the piece on the sheet. */
export function PieceList({ title, unit, rows, picked, onPick, children }: { title: string; unit: string | null; rows: PieceRow[]; picked: string | null; onPick: (key: string | null) => void; children?: ReactNode }) {
  const list = useRef<HTMLUListElement>(null)
  const [stop, setStop] = useState(0)
  const go = (event: KeyboardEvent) => {
    const at = Math.min(stop, rows.length - 1)
    const to = { ArrowDown: Math.min(at + 1, rows.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: rows.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    list.current?.querySelectorAll<HTMLElement>("[data-piece]")[to]?.focus()
  }
  return (
    <section aria-label="Pieces" className={section}>
      <div className="flex justify-between pb-[5px]">
        <h2 className={heading}>{title}</h2>
        {unit ? <span className="text-[13px] leading-[18px] text-muted">{unit}</span> : null}
      </div>
      <ul ref={list} onPointerLeave={() => onPick(null)} onKeyDown={go}>
        {rows.map((p, i) => {
          const on = picked === p.key
          return (
            <li key={p.key} onPointerEnter={() => onPick(p.key)}>
              {p.from && p.from !== rows[i - 1]?.from ? <p className={clsx("truncate pb-0.5 text-[13px] leading-[18px] text-muted", i > 0 && "pt-1.5")} title={p.from}>{upper(p.from)}</p> : null}
              {/* One stop for Tab, and the arrows go from piece to piece. */}
              <div data-piece tabIndex={i === Math.min(stop, rows.length - 1) ? 0 : -1}
                onFocus={() => { setStop(i); onPick(p.key) }} onBlur={() => onPick(null)}
                title={p.exact ? `${p.name}, ${p.exact}` : p.name}
                className={clsx("-mx-2 flex h-[26px] items-center rounded-[3px] px-2 text-[13px] leading-[18px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent", on && "bg-raised")}>
                {p.letter ? <span className="w-[22px] shrink-0 font-semibold text-ink">{p.letter}</span> : null}
                <span className={clsx("min-w-0 truncate", on ? "text-ink" : "text-ink-soft")}>{p.name}</span>
                {p.count > 1 ? <span className={clsx("shrink-0 whitespace-pre", on ? "text-ink" : "text-ink-soft")}> ×{p.count}</span> : null}
                {p.elsewhere ? <span className="shrink-0 pl-2 text-muted">{p.elsewhere}</span> : null}
                <span className="ml-auto shrink-0 pl-3 font-medium text-ink">{p.about}</span>
              </div>
            </li>
          )
        })}
      </ul>
      {children}
    </section>
  )
}

export const many = (count: number) => `${count} ${count === 1 ? "piece" : "pieces"}`

/** What to do somewhere else, row by row: the words there, and what goes with them. */
export const Steps = ({ rows }: { rows: [what: string, set: ReactNode][] }) => (
  <dl>
    {rows.map(([what, set]) => (
      <div key={what} className="flex min-h-[26px] py-1 text-[13px] leading-[18px]">
        <dt className="w-[104px] shrink-0 pr-2 font-medium wrap-break-word text-ink">{what}</dt>
        <dd className="min-w-0 whitespace-pre-line text-ink-soft">{set}</dd>
      </div>
    ))}
  </dl>
)

export type Paper = "letter" | "a4"
let chosen: Paper | null = null
/** The paper to print on: what the person picked since the app opened, or what goes with their units. */
export function usePaper(unit: "in" | "mm" | undefined): [Paper, (paper: Paper) => void] {
  const [picked, pick] = useState(chosen)
  return [picked ?? (unit === "mm" ? "a4" : "letter"), (paper) => pick((chosen = paper))]
}
export const PAPER = { letter: "US Letter", a4: "A4" }
export function PaperPick({ paper, onPaper }: { paper: Paper; onPaper: (paper: Paper) => void }) {
  const other = paper === "a4" ? "letter" : "a4"
  return (
    <>
      <span className={soft}>{PAPER[paper]}</span>
      <button type="button" className={clsx("chrome ml-auto shrink-0 rounded-[3px] text-[13px] leading-[18px] font-medium text-ink-soft hover:text-ink hover:underline hover:underline-offset-4", focus)} onClick={() => onPaper(other)}>Use {PAPER[other]}</button>
    </>
  )
}

/** Past this many things to buy, the rest wait behind a button. */
const SHORT = 6

/** Over a list with nothing left to get. It speaks of the list alone, because the wood and the filament aren't on it. */
export const AllThere = () => <p role="status" className="flex items-center gap-2 pt-0.5 pb-1 text-[13px] leading-[18px] font-medium text-ink"><DrawnCheck draw className="shrink-0 text-pass" />You have everything on this list.</p>

const bought = (row: Making["rows"][number]): ToBuy => ({ name: row.name, count: row.count, have: !!row.have, price: row.price })

/** What to buy. Glue has no number, and is never what is hidden: a job without it stops halfway. */
function Buy({ rows, looking, onCopy }: { rows: Making["rows"]; looking?: boolean; onCopy?: (text: string) => Promise<unknown> | void }) {
  const [copied, setCopied] = useState<"yes" | "no" | null>(null)
  const [open, setOpen] = useState(false)
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(wait.current), [])
  const copy = async () => {
    const text = rows.map((one) => `${one.count ? `${one.count} × ` : ""}${one.name}${one.have ? " (you have this)" : ""}`).join("\n")
    try {
      await (onCopy ? onCopy(text) : navigator.clipboard.writeText(text))
      setCopied("yes")
    } catch {
      setCopied("no")
    }
    clearTimeout(wait.current)
    wait.current = setTimeout(() => setCopied(null), 2000)
  }
  const costed = onceEach(rows.map(bought))
  const some = rows.filter((one) => !one.count)
  const long = rows.length > SHORT
  const first = new Set([...rows.filter((one) => one.count).slice(0, Math.max(1, SHORT - 1 - some.length)), ...some])
  const seen = long && !open ? rows.filter((one) => first.has(one)) : rows
  return (
    <section aria-label="Buy" className={section}>
      <div className="flex justify-between pb-[3px]">
        <h2 className={heading}>Buy</h2>
        <button type="button" className={clsx(link, "chrome")} onClick={() => void copy()}>
          <span role="status">{copied === "yes" ? "Copied" : copied === "no" ? "Could not copy" : "Copy list"}</span>
        </button>
      </div>
      {rows.every((one) => one.have) ? <AllThere /> : null}
      <ul>
        {seen.map((one) => (
          <li key={one.name} className="flex min-h-[26px] items-start gap-3 py-1 text-[13px] leading-[18px]">
            <span className="min-w-0 flex-1 wrap-break-word text-ink-soft">{one.name}</span>
            {one.have ? <span className="shrink-0 text-muted">You have this</span> : <CountAndCost row={costed.find((row) => row.name === one.name)!} costs={hasCosts(costed, looking)} />}
          </li>
        ))}
      </ul>
      <Sum rows={costed} looking={looking} />
      {long && rows.length > first.size ? (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className={clsx("chrome flex h-[26px] items-center gap-2 rounded-[3px] text-[13px] leading-[18px] text-muted hover:text-ink", focus)}>
          {open ? "Show fewer" : `${rows.length - first.size} more`}
          <Icon name={open ? "chevron-up" : "chevron-down"} />
        </button>
      ) : null}
    </section>
  )
}

/** Everything the job takes besides what is on the stage: to buy, what nobody said how to make, and hardware. */
export function AlsoNeeded({ part, making, onCopy, hardware, savedHardware, onManageHardware, about }: Pick<MakeProps, "part" | "about" | "making" | "onCopy" | "hardware" | "savedHardware" | "onManageHardware">) {
  const buy = making.rows.filter((one) => one.how === "bought")
  const connected = isConnected(useContext(OnHandContext)?.list)
  const all = shopping([part], savedHardware)
  return (
    <>
      {connected && all.length ? <TheirParts of={`${part.id} make`} rows={all} looking={making.looking} onCopy={onCopy} /> : null}
      {buy.length && !connected ? <Buy rows={buy} looking={making.looking} onCopy={onCopy} /> : null}
      {making.check ? <p className={clsx(section, "text-[13px] leading-[18px] text-ink")}>{making.check}</p> : null}
      <MadeSections making={making} ways={["loose"]} />
      {hardware.length && !connected ? (
        <section aria-label="Hardware" className="shrink-0 border-b border-line-soft pt-[13px] pb-2.5 last:border-b-0">
          <h2 className={clsx(heading, "px-4 pb-[5px]")}>Hardware</h2>
          <HardwareList plain items={hardware} saved={savedHardware} onManage={onManageHardware} />
        </section>
      ) : null}
      <ListOffer rows={all} className="pt-3" />
      {about}
    </>
  )
}

/** What the stage says when there is nothing to draw. */
export const StageSays = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div role="alert" className="m-auto flex max-w-[480px] flex-col items-center gap-3.5 px-4 pb-16 text-center">
    <h2 className="text-[16px] leading-[22px] font-semibold text-ink">{title}</h2>
    {children}
  </div>
)

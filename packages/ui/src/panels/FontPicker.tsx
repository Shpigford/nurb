import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import clsx from "clsx"
import Icon from "../Icon"
import type { FontChoice } from "../types"

// Past this many fonts the list gets a row of kinds to narrow it by.
const GROUP_AT = 9

const registered = new Set<string>()

// The CSS family a shipped font is drawn under, kept apart from any font on the machine.
export function fontFamily(name: string): string {
  return `"nurb ${name.replace(/["\\]/g, "")}"`
}

// How to draw a font's preview: a shipped one under its registered family, an installed
// one straight from this computer at the weight the part draws it in.
function faceStyle(name: string, font?: FontChoice): CSSProperties {
  if (font?.kind === "installed") return { fontFamily: `"${name.replace(/["\\]/g, "")}"`, fontWeight: font.weight }
  return { fontFamily: fontFamily(name) }
}

// A font's name drawn in its own face. An installed font is drawn only once its row
// scrolls into view: a computer has hundreds, and asking the browser for all of them at
// once stalls the page while it finds each one on disk.
function Preview({ name, font, className, children }: { name: string; font?: FontChoice; className: string; children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(font?.kind !== "installed" || typeof IntersectionObserver === "undefined")
  useEffect(() => {
    if (seen || !ref.current) return
    const watch = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setSeen(true)
    })
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [seen])
  return (
    <span ref={ref} className={className} style={seen ? faceStyle(name, font) : undefined}>
      {children}
    </span>
  )
}

// Hand the page each font file once. The files come from the serve, so they load with
// no network. Fetched as bytes rather than named by url(), because the app's WebKit
// refuses a url() font from the serve's origin while it allows the same fetch.
function register(fonts: FontChoice[]) {
  if (typeof FontFace === "undefined" || typeof document === "undefined" || !document.fonts) return
  for (const font of fonts) {
    if (!font.url || registered.has(font.name)) continue
    registered.add(font.name)
    fetch(font.url!)
      .then((res) => {
        if (!res.ok) throw new Error(`${font.url} answered ${res.status}`)
        return res.arrayBuffer()
      })
      .then((bytes) => new FontFace(fontFamily(font.name).slice(1, -1), bytes).load())
      .then((face) => document.fonts.add(face))
      .catch(() => registered.delete(font.name))
  }
}

// A font choice, each option drawn in its own face with the words on the part.
export default function FontPicker({
  id,
  options,
  fonts,
  value,
  sample,
  onValue,
}: {
  id: string
  options: string[]
  fonts: FontChoice[]
  value: string
  /** The words drawn in each font: the part's own text, or the font's name when there is none. */
  sample: string
  onValue: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  // The part's options are the shipped fonts; any font installed on this computer can be named too.
  const offered = useMemo(() => fonts.filter((f) => options.includes(f.name) || f.kind === "installed"), [fonts, options])
  const kinds = useMemo(() => [...new Set(offered.map((f) => f.kind))], [offered])
  const grouped = offered.length >= GROUP_AT && kinds.length > 1
  const wanted = query.trim().toLowerCase()
  const shown = offered.filter((f) => (!grouped || !kind || f.kind === kind) && (!wanted || f.name.toLowerCase().includes(wanted)))
  const current = fonts.find((f) => f.name === value)
  // A font this computer lacks draws in Standard, so the preview shows what the part does.
  const missing = fonts.length > 0 && !current

  useEffect(() => register(offered), [offered])

  // Open on the chosen font, and close on a click anywhere else.
  useEffect(() => {
    if (!open) return
    // The panel scrolls, so the list may open below its fold: bring the whole of it in.
    root.current?.scrollIntoView?.({ block: "nearest" })
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true })
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])

  const words = (name: string) => sample.trim() || name

  const pick = (font: FontChoice) => {
    if (font.error) return
    onValue(font.name)
    setOpen(false)
    root.current?.querySelector<HTMLElement>("button")?.focus()
  }

  const onListKey = (e: KeyboardEvent) => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
    const at = rows.indexOf(document.activeElement as HTMLElement)
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const next = e.key === "ArrowDown" ? Math.min(at + 1, rows.length - 1) : Math.max(at - 1, 0)
      rows[next]?.focus()
    } else if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
      root.current?.querySelector<HTMLElement>("button")?.focus()
    }
  }

  return (
    <div ref={root} className="flex flex-col gap-1.5">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((was) => !was)}
        className={clsx(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          open ? "border-accent" : "border-line hover:border-ink-soft"
        )}
      >
        <span className="min-w-0 flex-1 truncate text-lg leading-7 text-ink" style={faceStyle(missing ? "Standard" : value, current)}>
          {words(value)}
        </span>
        <span className="max-w-[60%] shrink-0 truncate text-xs text-muted">{missing ? `Not installed: ${value}` : value}</span>
        <Icon name={open ? "chevron-up" : "chevron-down"} className="shrink-0 text-muted" />
      </button>
      {open ? (
        <div className="flex flex-col overflow-hidden rounded-control border border-line bg-ground" onKeyDown={onListKey}>
          {grouped ? (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a font"
              aria-label="Find a font"
              className="border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
            />
          ) : null}
          {grouped ? (
            <div role="group" aria-label="Kind of lettering" className="flex flex-wrap gap-0.5 border-b border-line-soft p-1.5">
              {[null, ...kinds].map((k) => (
                <button
                  key={k ?? "all"}
                  type="button"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  className={clsx(
                    "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                    kind === k ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
                  )}
                >
                  {k ? k[0].toUpperCase() + k.slice(1) : "All"}
                </button>
              ))}
            </div>
          ) : null}
          <div ref={list} role="listbox" aria-labelledby={`${id}-label`} className="flex max-h-72 flex-col overflow-y-auto p-1">
            {shown.length === 0 ? <p className="px-2 py-3 text-sm text-muted">No font is called that.</p> : null}
            {shown.map((font, i) => {
              const chosen = font.name === value
              const first = font.kind === "installed" && shown[i - 1]?.kind !== "installed" && i > 0
              return (
                <div key={font.name} role="presentation" className="flex flex-col">
                  {first ? (
                    <p role="presentation" className="border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted">
                      Installed on this computer
                    </p>
                  ) : null}
                  <div
                    role="option"
                    aria-selected={chosen}
                    aria-disabled={font.error ? true : undefined}
                    tabIndex={-1}
                    onClick={() => pick(font)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        pick(font)
                      }
                    }}
                    className={clsx(
                      "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                      font.error ? "cursor-default" : "cursor-pointer",
                      chosen ? "bg-raised" : !font.error && "hover:bg-raised"
                    )}
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <Preview name={font.name} font={font} className={clsx("truncate text-xl leading-8", font.error ? "text-muted" : "text-ink")}>
                        {words(font.name)}
                      </Preview>
                      <span className={clsx("text-xs leading-4", chosen ? "font-medium text-ink-soft" : "text-muted")}>
                        {font.error ? `${font.name} · can't be used: ${font.error}` : font.name}
                      </span>
                    </span>
                    <span className="flex w-3.5 shrink-0 justify-center text-accent">{chosen ? <Icon name="check" /> : null}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

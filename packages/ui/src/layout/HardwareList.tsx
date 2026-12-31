import type { HardwareItem } from "../types"
import DrawnCheck from "../motion/DrawnCheck"

// The same metal the viewer draws, so a row and the piece on screen read as one thing. An
// O-ring's black rubber would vanish on the dark theme, so its dot is drawn as a ring.
const METAL: Partial<Record<HardwareItem["kind"], string>> = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }

// Only parts with an exact inventory match can be marked missing.
const SAVED_KINDS = new Set<HardwareItem["kind"]>(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"])

export function onHand(item: HardwareItem, saved: HardwareItem[]): boolean {
  if (!SAVED_KINDS.has(item.kind)) return true
  return saved.some(
    (s) =>
      s.kind === item.kind &&
      s.size === item.size &&
      (item.kind === "nut" || item.kind === "magnet" || item.kind === "bumper" || item.kind === "zip_tie" || item.kind === "oring" || item.kind === "bearing" || s.length === item.length) &&
      (item.kind !== "nut" || (s.style ?? "hex") === (item.style ?? "hex")) &&
      (item.kind !== "washer" || s.style === item.style) &&
      (item.kind !== "screw" || s.head === item.head)
  )
}

/** Is it surely in the person's saved hardware? A kind nobody can save is never called theirs. */
export const owned = (item: HardwareItem, saved: HardwareItem[]): boolean => SAVED_KINDS.has(item.kind) && onHand(item, saved)

export interface HardwareListProps {
  items: HardwareItem[]
  /** The person's saved hardware. Null or empty marks nothing: they have not said what they own. */
  saved?: HardwareItem[] | null
  /** Opens where the saved hardware is kept. The served page has none. */
  onManage?: () => void
  /** Part of a longer list: no rules between the rows, and no dot to match a piece on the stage. */
  plain?: boolean
  /** The names of what is being used right now, which stand out. */
  using?: string[]
  /** The names of what is all in its place by now, in a plain list. */
  done?: string[]
  /** Where the person keeps each, by its name, when that is known. */
  places?: Record<string, string>
}

/** A row of a plain list, and the same row while its thing is being used. */
export const plainRow = (used: boolean) =>
  used ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft"

/** How many of a thing a plain list asks for, and a check in its place once all of them are in. */
export function PlainCount({ count, used = false, done = false }: { count: number; used?: boolean; done?: boolean }) {
  if (done) return <span title="All used" className="flex h-[18px] shrink-0 items-center text-pass"><DrawnCheck draw /><span className="sr-only">All used</span></span>
  return count ? <span className={`text-label shrink-0 text-ink ${used ? "font-semibold" : ""}`}>×{count}</span> : null
}

// What to buy for this part: one row per distinct piece of hardware, with how many.
export default function HardwareList({ items, saved, onManage, plain, using, done, places }: HardwareListProps) {
  return (
    <div className="flex flex-col">
      <ul className="flex flex-col">
        {items.map((item) => {
          const missing = !!saved?.length && !onHand(item, saved)
          return (
            <li key={item.name} aria-current={using?.includes(item.name) ? "step" : undefined} className={plain ? plainRow(!!using?.includes(item.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft"}>
              {plain ? null : <span className="flex w-4 shrink-0 pt-[5px]" aria-hidden>
                <span
                  className="size-2 rounded-full"
                  style={item.kind === "oring" ? { border: `2px solid ${METAL.oring}` } : { backgroundColor: METAL[item.kind] ?? "#5A5E66" }}
                />
              </span>}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[13px] leading-[18px]">{item.name}</span>
                {item.note ? <span className="text-[12px] leading-4 font-normal text-muted">{item.note}</span> : null}
                {places?.[item.name] ? <span className="text-[12px] leading-4 font-normal text-muted">{places[item.name]}</span> : null}
                {missing ? <span className="text-caption text-warn">Not in your hardware</span> : null}
              </span>
              {plain ? <PlainCount count={item.count} used={using?.includes(item.name)} done={done?.includes(item.name)} /> : <span className="w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink">×{item.count}</span>}
            </li>
          )
        })}
      </ul>
      {onManage ? (
        <button
          type="button"
          className={`chrome text-caption px-4 py-2 text-left ${plain ? "" : "border-t border-line-soft"} text-accent-ink transition-colors hover:text-accent`}
          onClick={onManage}
        >
          {saved?.length ? "Edit your hardware" : "Add the hardware you own"}
        </button>
      ) : null}
    </div>
  )
}

/** Rows from several builds added together, for a project's whole list. */
export function totalHardware(lists: (HardwareItem[] | undefined)[]): HardwareItem[] {
  const rows = new Map<string, HardwareItem>()
  for (const list of lists)
    for (const item of list ?? []) {
      const row = rows.get(item.name)
      // A pause height belongs to one part's print, so a project's total drops it. A lamp's
      // note is how to stay safe, which holds for the whole project.
      const keep = item.kind === "lamp_socket" || item.kind === "bulb"
      rows.set(item.name, row ? { ...row, count: row.count + item.count } : { ...item, note: keep ? item.note : undefined })
    }
  const order: Partial<Record<HardwareItem["kind"], number>> = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 }
  return [...rows.values()].sort((a, b) => (order[a.kind] ?? 15) - (order[b.kind] ?? 15) || a.name.localeCompare(b.name))
}

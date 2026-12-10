import type { HardwareItem } from "../types"

// The same metal the viewer draws, so a row and the piece on screen read as one thing. An
// O-ring's black rubber would vanish on the dark theme, so its dot is drawn as a ring.
const METAL = { insert: "#B5893B", screw: "#5A5E66", nut: "#5A5E66", magnet: "#5A5E66", weight: "#5A5E66", nfc_tag: "#5A5E66", bumper: "#5A5E66", zip_tie: "#5A5E66", oring: "#5A5E66", board: "#78818D", wall_screw: "#5A5E66", strip: "#5A5E66", bearing: "#5A5E66", pin: "#5A5E66", lamp_socket: "#5A5E66", bulb: "#E8C77A", lamp_puck: "#5A5E66" } as const

// What Settings can save. A board, a wall screw or a strip is never marked missing, and neither is a weight, which is whatever heavy thing fits, washers or coins, or an NFC tag, which a card or a sticker can stand in for.
const SAVED_KINDS = new Set<HardwareItem["kind"]>(["screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"])

/** True when the person saved this piece of hardware in Settings. A board is never saved there, so it is never marked. */
export function onHand(item: HardwareItem, saved: HardwareItem[]): boolean {
  if (!SAVED_KINDS.has(item.kind)) return true
  return saved.some(
    (s) =>
      s.kind === item.kind &&
      s.size === item.size &&
      (item.kind === "nut" || item.kind === "magnet" || item.kind === "bumper" || item.kind === "zip_tie" || item.kind === "oring" || item.kind === "bearing" || s.length === item.length) &&
      (item.kind !== "screw" || s.head === item.head)
  )
}

export interface HardwareListProps {
  items: HardwareItem[]
  /** The person's saved hardware. Null or empty marks nothing: they have not said what they own. */
  saved?: HardwareItem[] | null
  /** Opens where the saved hardware is kept. The served page has none. */
  onManage?: () => void
}

// What to buy for this part: one row per distinct piece of hardware, with how many.
export default function HardwareList({ items, saved, onManage }: HardwareListProps) {
  return (
    <div className="flex flex-col">
      <ul className="flex flex-col">
        {items.map((item) => {
          const missing = !!saved?.length && !onHand(item, saved)
          return (
            <li key={item.name} className="flex items-start gap-2 border-t border-line-soft px-4 py-2">
              <span className="flex w-4 shrink-0 pt-[5px]" aria-hidden>
                <span
                  className="size-2 rounded-full"
                  style={item.kind === "oring" ? { border: `2px solid ${METAL.oring}` } : { backgroundColor: METAL[item.kind] }}
                />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[13px] leading-[18px] text-ink-soft">{item.name}</span>
                {item.note ? <span className="text-[12px] leading-4 text-muted">{item.note}</span> : null}
                {missing ? <span className="mono-caption text-warn">Not in your hardware</span> : null}
              </span>
              <span className="w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink">×{item.count}</span>
            </li>
          )
        })}
      </ul>
      {onManage ? (
        <button
          type="button"
          className="chrome mono-caption border-t border-line-soft px-4 py-2 text-left text-accent-ink transition-colors hover:text-accent"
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
  const order = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 }
  return [...rows.values()].sort((a, b) => order[a.kind] - order[b.kind] || a.name.localeCompare(b.name))
}

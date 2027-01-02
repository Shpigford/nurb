import { owned, totalHardware, type HardwareItem } from "@nurb/ui"
import { makingOf, type Part, type RowPrice } from "./api"
import { spokenName } from "./cards"

/** One thing to buy for a whole project. */
export interface ToBuy {
  name: string
  /** 0 is "some", like glue. */
  count: number
  note?: string
  /** They said so in the chat, or it is in the hardware saved in Settings. */
  have: boolean
  price?: RowPrice | null
  /** It comes in the pack of another row. */
  covered?: boolean
  /** The hardware it is, when the design placed it as such. */
  item?: HardwareItem
}

/** The same thing however a design writes it: "#8 x 2 in" and "#8 × 2 in", "socket-head" and "socket head". */
const same = (name: string) =>
  name.normalize("NFKC").toLowerCase().replace(/[‐‑–—-]/g, " ").replace(/(\d\S*)\s*[x×*]\s*(?=[\d.#])/g, "$1 × ").replace(/[”″"]/g, " in ").replace(/\s+/g, " ").trim()

const STRIP = 40
/** How many strips so many rows of pins take, the longest first, as the engine counts them. */
function strips(rows: number[]): number {
  const left: number[] = []
  for (const many of [...rows].sort((a, b) => b - a)) {
    const at = left.findIndex((rest) => rest >= many)
    if (at < 0) left.push(STRIP - many)
    else left[at] -= many
  }
  return left.length
}
/** "Snap off 2 pieces of 3". */
const snapped = (rows: number[]) => `Snap off ${[...new Set(rows)].map((many) => ((n) => `${n} ${n === 1 ? "piece" : "pieces"} of ${many}`)(rows.filter((one) => one === many).length)).join(" and ")}`

/** What to buy for `many` of each design, each thing once. Hand it the designs and not their pieces: an
 * assembly's build already counts every copy of every part in it. */
export function shopping(designs: Part[], saved: HardwareItem[] | null, many = 1): ToBuy[] {
  const rows = new Map<string, ToBuy>()
  const add = (name: string, count: number, more: Pick<ToBuy, "have" | "note" | "item" | "price">) => {
    const key = same(name)
    const row = rows.get(key)
    if (row) rows.set(key, { ...row, count: row.count + count, have: row.have || more.have, note: row.note ?? more.note, item: row.item ?? more.item, price: row.price ?? more.price })
    else rows.set(key, { name, count, ...more })
  }
  // A bottle drawn in the design is still "some": nobody can say how many it takes.
  const some = /\b(glue|epoxy|adhesive)$/i
  const mine = new Set((saved ?? []).map((item) => same(item.name)))
  // One roll of solder is enough for many, and so is every tool.
  const once = /^solder\b|\bsoldering iron|\bscrewdriver|\bwire (cutter|stripper)|\bhex key|\bwrench|\bdrill/i
  for (const design of designs) for (const row of makingOf(design)?.rows ?? []) if (row.how === "bought" && !row.board) {
    const snap = row.snap && Array.from({ length: many }, () => row.snap!).flat()
    add(row.name, some.test(row.name) ? 0 : snap ? strips(snap) : row.count * (once.test(row.name) ? 1 : many), { have: !!row.have || mine.has(same(row.name)), note: snap && snapped(snap), price: row.price })
  }
  for (const item of totalHardware(designs.map((design) => design.build?.stats?.hardware))) add(item.name, item.count * many, { have: !!saved && owned(item, saved), note: item.note, item })
  // What is still to buy comes first, and glue, which has no number, after what does.
  return [...rows.values()].sort((a, b) => Number(a.have) - Number(b.have) || Number(!a.count) - Number(!b.count))
}

/** The same where nobody makes all of them: each thing with what it is for. */
export function shoppingApart(designs: Part[], saved: HardwareItem[] | null): ToBuy[] {
  const parts = new Map<string, string[]>()
  for (const design of designs) for (const row of shopping([design], saved)) parts.set(same(row.name), [...(parts.get(same(row.name)) ?? []), spokenName(design)])
  return shopping(designs, saved).map((row) => {
    const names = parts.get(same(row.name))!
    return { ...row, note: `For ${names.length > 2 ? `${names.length} parts` : names.join(" and ")}` }
  })
}

/** The list as somebody pastes it. */
export const asText = (rows: ToBuy[]) => rows.map(({ name, count, have }) => `${count ? `${count} × ` : ""}${name}${have ? " (you have these)" : ""}`).join("\n")

/** Past this many the rest wait behind a button. */
const SHORT = 6

/** The rows to show first. Glue has no number and is never what is hidden: a job without it stops halfway. */
export function firstOf(rows: ToBuy[]): ToBuy[] {
  if (rows.length <= SHORT) return rows
  const some = rows.filter((row) => !row.count).slice(0, SHORT - 2)
  const first = new Set([...rows.filter((row) => row.count).slice(0, SHORT - 1 - some.length), ...some])
  return rows.filter((row) => first.has(row))
}

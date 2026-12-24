import { owned, totalHardware, type HardwareItem } from "@nurb/ui"
import { makingOf, type Part } from "./api"

/** One thing to buy for a whole project. */
export interface ToBuy {
  name: string
  /** 0 is "some", like glue. */
  count: number
  note?: string
  /** It is in the hardware saved in Settings. */
  have: boolean
}

/** The same thing however a design writes it: "#8 x 2 in" and "#8 × 2 in", "socket-head" and "socket head". */
const same = (name: string) =>
  name.normalize("NFKC").toLowerCase().replace(/[‐‑–—-]/g, " ").replace(/(\d\S*)\s*[x×*]\s*(?=[\d.#])/g, "$1 × ").replace(/[”″"]/g, " in ").replace(/\s+/g, " ").trim()

/** What to buy for one of each design, each thing once. Hand it the designs and not their pieces: an
 * assembly's build already counts every copy of every part in it. */
export function shopping(designs: Part[], saved: HardwareItem[] | null): ToBuy[] {
  const rows = new Map<string, ToBuy>()
  const add = (name: string, count: number, more: Pick<ToBuy, "have" | "note">) => {
    const key = same(name)
    const row = rows.get(key)
    if (row) rows.set(key, { ...row, count: row.count + count, have: row.have || more.have, note: row.note ?? more.note })
    else rows.set(key, { name, count, ...more })
  }
  // A bottle drawn in the design is still "some": nobody can say how many it takes.
  const some = /\b(glue|epoxy|adhesive)$/i
  const mine = new Set((saved ?? []).map((item) => same(item.name)))
  for (const design of designs) for (const row of makingOf(design)?.rows ?? []) if (row.how === "bought") add(row.name, some.test(row.name) ? 0 : row.count, { have: mine.has(same(row.name)) })
  for (const item of totalHardware(designs.map((design) => design.build?.stats?.hardware))) add(item.name, item.count, { have: !!saved && owned(item, saved), note: item.note })
  // What is still to buy comes first, and glue, which has no number, after what does.
  return [...rows.values()].sort((a, b) => Number(a.have) - Number(b.have) || Number(!a.count) - Number(!b.count))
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

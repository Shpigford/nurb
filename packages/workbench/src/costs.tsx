import clsx from "clsx"
import { Icon } from "@nurb/ui"
import type { RowPrice } from "./api"
import type { ToBuy } from "./shopping"

const SIGNS: Record<string, string> = { USD: "$", EUR: "€", GBP: "£" }
const DOLLARS = ["AUD", "CAD", "HKD", "NZD", "SGD"]
const EVEN = ["JPY", "KRW", "HUF", "IDR", "VND", "CLP", "COP"]

/** "$4.50", "9.50 SEK", and with `about` "$74". The engine says the same in `costs.money`. */
export function money(amount: number, currency: string, home?: string | null, about = false): string {
  const sign = currency === home && DOLLARS.includes(currency) ? "$" : currency === "USD" && DOLLARS.includes(home ?? "") ? "US$" : SIGNS[currency]
  const whole = (about && amount >= 10) || (Number.isInteger(amount) && EVEN.includes(currency))
  // A resistor costs $0.015.
  const places = whole ? 0 : amount < 1 && Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6 ? 4 : 2
  const said = amount.toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: places })
  return sign ? `${sign}${said}` : `${said} ${currency}`
}

const DAY = (at: number, now = new Date()) => {
  const then = new Date(at * 1000)
  if (then.toDateString() === now.toDateString()) return "today"
  return then.toLocaleDateString("en-US", { month: "long", day: "numeric", ...(then.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) })
}

/** What so many of it cost, in the packs it comes in. Jumper wires are counted one by one, and nobody sells one. */
const all = (price: RowPrice, count: number) => price.amount * (price.packed ? 1 : Math.ceil(Math.max(1, count) / price.for))

const and = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names.join(""))

/** One set of wire has every color, so its price stands at the first of them and counts once. */
export function onceEach(rows: ToBuy[]): ToBuy[] {
  const seen = new Set<string>()
  return rows.map((row) => {
    if (!row.price?.packed || row.have) return row
    if (seen.has(row.price.link)) return { ...row, price: undefined, covered: true }
    seen.add(row.price.link)
    return row
  })
}

/** The sum under a list, with its day and with what it leaves out. Null while nothing has a price. */
export function sumOf(rows: ToBuy[]): string | null {
  const buy = onceEach(rows).filter((row) => !row.have)
  const priced = buy.filter((row) => row.price)
  if (!priced.length) return null
  const sums = new Map<string, number>()
  for (const { price, count } of priced) sums.set(price!.currency, (sums.get(price!.currency) ?? 0) + all(price!, count))
  const home = priced[0].price!.home
  const said = [...sums].sort(([a], [b]) => Number(b === home) - Number(a === home)).map(([currency, amount]) => money(amount, currency, home, true))
  const left = buy.filter((row) => !row.price && !row.covered).map((row) => row.name)
  return `About ${and(said)}, without shipping. Prices from ${DAY(Math.min(...priced.map((row) => row.price!.read)))}.${left.length ? ` Not counted: ${left.length > 3 ? `${left.length} things without a price` : and(left)}.` : ""}`
}

const focus = "rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const priceLink = clsx(focus, "font-medium text-ink tabular-nums underline decoration-line decoration-1 underline-offset-4 hover:decoration-current")

/** What a row costs, and the page of the shop that says so behind it. */
export function RowCost({ row }: { row: ToBuy }) {
  const { price, count, name } = row
  if (row.covered) return <span className="text-muted">Included</span>
  if (!price || row.have) return null
  const says = money(all(price, count), price.currency, price.home)
  const pack = price.for > 1 ? ` for ${price.packed ? price.for : Math.ceil(Math.max(1, count) / price.for) * price.for}` : ""
  return (
    <a href={price.link} target="_blank" rel="noreferrer" title={`${price.page}${pack ? `,${pack}` : ""}. Read ${DAY(price.read)}.`} aria-label={`${name}: ${says}${pack}${price.stock === "out" ? ", not in stock" : ""}. Open the shop's page`} className={clsx(priceLink, "text-right")}>
      {says}
    </a>
  )
}

/** How many, and what they cost. The prices have a column of their own from the start, so nothing moves when they come. */
export const CountAndCost = ({ row, costs }: { row: ToBuy; costs: boolean }) => (
  <span className="flex shrink-0 gap-2">
    {row.count ? <span className="font-medium text-ink">×{row.count}</span> : null}
    {costs ? <span className="w-[58px] text-right"><RowCost row={row} /></span> : null}
  </span>
)
/** Whether a list has that column. */
export const hasCosts = (rows: ToBuy[], looking?: boolean) => !!looking || rows.some((row) => row.price && !row.have)

/** Shown while prices are still coming, in the place where the sum will stand. */
export const LookingUp = ({ className }: { className?: string }) => (
  <p role="status" className={clsx("flex items-center gap-2", className)}><Icon name="loader" className="shrink-0 motion-safe:animate-spin" />Looking up prices…</p>
)

/** The line under a list of what to buy. */
export function Sum({ rows, looking }: { rows: ToBuy[]; looking?: boolean }) {
  const said = looking ? null : sumOf(rows)
  const style = "pt-1.5 text-[13px] leading-[18px] text-pretty text-ink-soft"
  return looking ? <LookingUp className={style} /> : said ? <p className={style}>{said}</p> : null
}

/** What a thing on the stage costs. Its room is there from the start, so nothing moves when the price comes. */
export function StagePrice({ name, price }: { name: string; price?: import("./api").ThingPrice | null }) {
  if (price === undefined) return null
  return (
    <span className="mt-1 block min-h-[18px] text-[13px] leading-[18px] whitespace-nowrap [@container(max-height:680px)]:mt-0">
      {price?.with ? <span className="text-on-stage-muted" title={`Comes with: ${price.with}`}>Included</span> : price ? (
        <a href={price.link} target="_blank" rel="noreferrer" title={`${price.page}. Read ${price.read}.`} aria-label={`${name}: ${price.says}${price.for ? ` ${price.for}` : ""}${price.sold_out ? ", not in stock" : ""}. Open the shop's page`} className={clsx(priceLink, "transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none")}>
          {price.says}{price.for || price.sold_out ? <span className="font-normal text-on-stage-muted">{price.for ? ` ${price.for}` : ""}{price.sold_out ? ", not in stock" : ""}</span> : null}
        </a>
      ) : null}
    </span>
  )
}

import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"
import type { RowPrice } from "./api"
import { CountAndCost, money, onceEach, StagePrice, Sum, sumOf } from "./costs"
import type { ToBuy } from "./shopping"

const now = Date.now() / 1000
const price = (amount: number, more: Partial<RowPrice> = {}): RowPrice => ({ amount, currency: "USD", for: 1, stock: "in", link: "https://shop.example/a", page: "A board", read: now, packed: false, home: "USD", ...more })
const row = (name: string, count: number, more: Partial<ToBuy> = {}): ToBuy => ({ name, count, have: false, ...more })

it("adds up what is to buy, in packs, and says what it leaves out", () => {
  const rows = [row("Board", 1, { price: price(5) }), row("Resistor", 30, { price: price(0.75, { for: 25, link: "https://shop.example/r" }) }), row("Tube", 1), row("Pump", 1, { have: true, price: price(99) })]
  expect(sumOf(rows)).toBe("About $6.50, without shipping. Prices from today. Not counted: Tube.")
  expect(sumOf([row("Tube", 1)])).toBeNull()
})

it("keeps two kinds of money apart, their own first", () => {
  const rows = [row("Chip", 1, { price: price(9.5, { currency: "SEK", home: "EUR" }) }), row("Board", 2, { price: price(6.8, { currency: "EUR", home: "EUR" }) })]
  expect(sumOf(rows)).toContain("About €14 and 9.50 SEK, without")
  expect([money(4, "USD", "CAD"), money(4, "CAD", "CAD"), money(1122, "JPY", "JPY")]).toEqual(["US$4.00", "$4.00", "1,122 JPY"])
})

it("counts one set of wire once, whatever colors a design takes", () => {
  const wire = price(19.95, { packed: true })
  const rows = onceEach([row("Hookup wire, red", 2, { price: wire }), row("Hookup wire, black", 1, { price: wire })])
  expect(sumOf(rows)).toBe("About $20, without shipping. Prices from today.")
  render(<CountAndCost row={rows[1]} costs />)
  expect(screen.getByText("Included")).toBeVisible()
})

it("opens the page of the shop from the price", () => {
  render(<CountAndCost row={row("Board", 2, { price: price(5) })} costs />)
  const link = screen.getByRole("link", { name: "Board: $10.00. Open the shop's page" })
  expect(link).toHaveAttribute("href", "https://shop.example/a")
  expect(link).toHaveAttribute("title", "A board. Read today.")
})

it("says that it is looking, and has the room for the price before it comes", () => {
  const { container, rerender } = render(<><Sum rows={[row("Board", 1)]} looking /><StagePrice name="Board" price={null} /></>)
  expect(screen.getByRole("status")).toHaveTextContent("Looking up prices…")
  const room = container.querySelector("span.min-h-\\[18px\\]")
  expect(room).toBeEmptyDOMElement()
  rerender(<><Sum rows={[row("Board", 1)]} /><StagePrice name="Board" price={{ says: "$3.95", for: null, sold_out: true, link: "https://shop.example/a", page: "A board", read: "December 9" }} /></>)
  expect(screen.queryByRole("status")).toBeNull()
  expect(screen.getByRole("link")).toHaveTextContent("$3.95, not in stock")
})

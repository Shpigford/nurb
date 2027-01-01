import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import type { Part, Publishable, SystemOf } from "./api"
import PublishedPage from "./PublishedPage"
import { neededSaid, needsOf, NeedsRow } from "./needs"

const part = (id: string, name: string, title: string | null = null) => ({ id, name, title }) as unknown as Part
const parts = [part("h", "hammer_holder"), part("p", "pin"), part("k", "locking_key", "Locking key")]
const system = { parts: { h: { printed: false, needs: { pin: 2, locking_key: 1, gone: 3 } }, p: { printed: false } } } as unknown as SystemOf

it("says what a part needs with the names of the parts, and how many", async () => {
  const needs = needsOf(parts[0], system, parts)
  expect(neededSaid(needs)).toBe("2 pins and 1 locking key")
  const print = vi.fn()
  render(<NeedsRow needs={needs} onPrint={print} />)
  await userEvent.click(screen.getByRole("button", { name: "Print them with it" }))
  expect(screen.getByRole("heading")).toHaveTextContent("Needs 2 pins and 1 locking key")
  expect(print).toHaveBeenCalledOnce()
})

it("says nothing for a part that is used by itself", () => {
  expect(needsOf(parts[1], system, parts)).toEqual([])
  expect(needsOf(parts[0], undefined, parts)).toEqual([])
  expect(render(<NeedsRow needs={[]} />).container).toBeEmptyDOMElement()
})

it("keeps a name with a number or a comma as it is", () => {
  expect(neededSaid([{ name: "Pin, short", count: 2 }, { name: "Brush", count: 2 }, { name: "LED clip", count: 2 }], ", ")).toBe("2 × Pin, short, 2 brushes, 2 LED clips")
})

it("a part's own page says it before the download, and for each size when they differ", () => {
  const file = (path: string, label: string) => ({ path, label, kind: "3mf", bytes: 1 })
  const ready = { sources: [], design: [], pieces: [], buy: [], files: [file("files/narrow.3mf", "Shelf, Narrow"), file("files/wide.3mf", "Shelf, Wide")], needs: [{ parts: [{ name: "Bracket", count: 2 }], files: [], sizes: ["files/narrow.3mf"] }, { parts: [{ name: "Bracket", count: 3 }], files: [], sizes: ["files/wide.3mf"] }] } as unknown as Publishable
  const { container } = render(<PublishedPage partId="p" wide={false} words={{}} by="Gina" face={null} ready={ready} plan={null} doing={null} unit="mm" video={null} picture={null} />)
  expect(container).toHaveTextContent(/Print these too\. It can’t be used without them\.For Narrow2 × BracketFor Wide3 × BracketThey’re in the download\..*Download/)
})

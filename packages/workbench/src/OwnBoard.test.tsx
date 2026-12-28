import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { OwnBoard, Part } from "./api"
import { useOwnBoard } from "./OwnBoard"

const us = { time: "2 to 3 weeks", way: "US, by mail", tax: "No import tax", price: "About $21 for 3" }
const BOARD: OwnBoard = {
  size: [60, 46], pictures: "/b", number: 1, file: "thirsty-plant-board-1.zip", saved: false, ordered: null, before: null, words: ["Soil", "Pump", "Pico"], corners: 4, holes: 51, thick: 1.6,
  rows: ["2 long rows", "2 groups of 3"], pins: [3, 3], missing: "Pump",
  makers: [
    { name: "PCBWay", url: "https://pcbway.example", color: "green", count: "5 boards or more", choose: "It makes 5 or more.", us: { time: "About 1 week", way: "China, by express", tax: "Import tax is extra", price: "Price on its page" } },
    { name: "OSH Park", url: "https://oshpark.example", color: "purple", count: "3 boards, or 6, or 9", choose: "It makes them in threes: 3, 6 or 9.", us },
  ],
}
let board: OwnBoard
let sent: [string, unknown][]
const keep = vi.fn(async () => "/Users/me/Downloads/thirsty-plant-board-1.zip")
const props = { onKeepFile: keep, onShowFile: vi.fn(), onOpenLink: vi.fn(), onAsk: vi.fn(), onMake: vi.fn(), onShopping: vi.fn() }
const next = vi.fn()

function Step() {
  const ordering = useOwnBoard({ part: { id: "p", build: { id: "r" } } as unknown as Part, values: NONE, on: true, ...props })!
  const { first, body, button } = ordering.order(next, () => {})
  return <><h2>{first.title}</h2><p>{first.more}</p>{body}<footer>{first.back}{button}</footer>{ordering.fits}<i data-testid="color">{ordering.color}</i></>
}
const NONE = {}

beforeEach(() => {
  vi.clearAllMocks()
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) })
  vi.spyOn(navigator, "language", "get").mockReturnValue("en-US")
  board = BOARD
  sent = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}"))
    sent.push([url, body])
    if (url.endsWith("/save")) {
      board = { ...board, saved: true, before: null }
      return new Response("zip", { headers: { "Content-Disposition": `attachment; filename="thirsty-plant-board-${board.number}.zip"` } })
    }
    if (url.endsWith("/ordered")) board = body.back ? { ...BOARD, saved: true, ordered: body.maker } : { ...board, ordered: body.maker }
    return new Response(JSON.stringify(board))
  })
})
afterEach(() => vi.unstubAllGlobals())

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

it("goes from the board to the mail, one screen after the other", async () => {
  render(<Step />)
  await screen.findByText("Order your board.")
  await screen.findByText("60 mm")
  expect(screen.getByText("2 rows of 3 pins")).toBeInTheDocument()
  await press("Save the board files")

  await screen.findByText("Now pick a company.")
  expect(keep).toHaveBeenCalledWith("thirsty-plant-board-1.zip", expect.anything())
  expect(screen.getByText("About $21 for 3")).toBeInTheDocument()
  await press("Show it")
  expect(props.onShowFile).toHaveBeenCalledWith("/Users/me/Downloads/thirsty-plant-board-1.zip")
  await press("Open the page of OSH Park")

  // The board is in the company's own color from here on, and the number of holes tells a missing drill file.
  expect(props.onOpenLink).toHaveBeenCalledWith("https://oshpark.example")
  screen.getByText("Order at OSH Park.")
  screen.getByText("Check the numbers: 60 × 46 mm, 2 layers, 51 holes.")
  expect(screen.getByRole("img", { name: /Your board from above/ })).toHaveAttribute("src", expect.stringContaining("color=purple"))
  await press("The picture is different")
  screen.getByText("Which one is it like?")
  screen.getByText("Here it’s “Pump”. Then it was another file.")
  await press("It’s the same now")
  await press("I ordered it")

  await screen.findByText("Now you wait for the mail.")
  expect(sent).toContainEqual([expect.stringContaining("/own-board/ordered"), { number: 1, maker: "OSH Park" }])
  expect(screen.getByTestId("color")).toHaveTextContent("purple")
  await press("It’s here")
  expect(next).toHaveBeenCalled()

  // One that is wrong is heard of, in the chat and at nurb, and nobody's name or design goes along.
  await press("Something doesn’t fit")
  expect(props.onAsk).toHaveBeenCalledWith("My circuit board 1 is here, and something doesn’t fit: ")
  await press("Report it to nurb")
  const report = new URL(props.onOpenLink.mock.lastCall![0] as string)
  expect(report.origin + report.pathname).toBe("https://github.com/Shpigford/nurb/issues/new")
  expect(report.searchParams.get("what-happened")).toContain("60 × 46 mm, 51 holes, with Soil, Pump, Pico, made by OSH Park")
})

it("opens where somebody left off, also after a restart", async () => {
  board = { ...BOARD, saved: true }
  localStorage.setItem("nurb.board.p.1", JSON.stringify({ at: "company", company: "PCBWay", path: "/x/thirsty-plant-board-1 2.zip" }))
  render(<Step />)
  await screen.findByText("Order at PCBWay.")
  expect(screen.getByText("thirsty-plant-board-1 2.zip")).toBeInTheDocument()
  await press("Back")
  await screen.findByText("Now pick a company.")
})

it("says no time, price or tax outside the US", async () => {
  vi.spyOn(navigator, "language", "get").mockReturnValue("de-DE")
  board = { ...BOARD, saved: true }
  render(<Step />)
  await screen.findByText("Now pick a company.")
  expect(screen.getByText("OSH Park")).toBeInTheDocument()
  expect(document.body).not.toHaveTextContent(/week|\$|tax|China|Soonest/)
})

it("never lets the file of an older board pass for this one", async () => {
  board = { ...BOARD, number: 2, file: "thirsty-plant-board-2.zip", before: { number: 1, ordered: false, file: "thirsty-plant-board-1.zip", said: "No place for the light", now: "The light plugs in here" } }
  render(<Step />)
  await screen.findByText("Your saved file is of an older board.")
  expect(screen.queryByText("Now pick a company.")).toBeNull()
  await press("Go back to board 1")
  await screen.findByText("Back to the board you ordered.")
  screen.getByText("Board 1")
  await press("Next")
  expect(next).toHaveBeenCalled()
  screen.getByText("Now you wait for the mail.")
  expect(sent).toContainEqual([expect.stringContaining("/own-board/ordered"), { number: 1, maker: "", back: true }])
})

it("says how much larger it has to be, or that the wires stay", async () => {
  board = { size: [60, 46], pictures: "/b", refused: { why: "x", size: [75, 46], part: "Light" } }
  const { unmount } = render(<Step />)
  await screen.findByText("The board needs 15 mm more.")
  screen.getByText("On 60 mm there’s no room for the light. With 75 mm it fits, and the box grows too.")
  await press("Make it larger")
  expect(props.onAsk).toHaveBeenCalledWith("Make the circuit board 75 × 46 mm, and the box to fit it.")
  unmount()
  board = { size: [60, 46], pictures: "/b", refused: { why: "Its parts take more current than the thin lines on a board can carry. A wire can.", size: null, part: null } }
  render(<Step />)
  await screen.findByText("This one keeps its wires.")
  await press("Keep the wires")
})

it("says why there is no file, and stays where it is", async () => {
  render(<Step />)
  await screen.findByText("60 mm")
  const real = fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (url.endsWith("/save") ? new Response(JSON.stringify({ error: "Save the new size first." }), { status: 409 }) : real(url, init)))
  await act(() => press("Save the board files"))
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Save the new size first."))
  expect(keep).not.toHaveBeenCalled()
  screen.getByRole("button", { name: "Save the board files" })
})

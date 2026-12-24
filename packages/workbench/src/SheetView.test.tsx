import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import SheetView, { useSheets } from "./SheetView"

vi.mock("./live", () => ({ useLive: () => {} }))

const ply = "3/4 in plywood"
const panels = [
  { how: "sheet" as const, name: "Top", letter: "A", count: 1, material: ply },
  { how: "sheet" as const, name: "Side", letter: "B", count: 2, material: ply },
]
const making: Making = { printed: 0, rows: [...panels, { how: "bought", name: "#8 × 2 in wood screw", count: 8 }, { how: "bought", name: "Wood glue", count: 0 }] }
const stock = { material: ply, thick: 17.856, said: "0.703", sheet: "4 × 8 ft", sheet_guess: false, measured: "0.703 in" as string | null, differs: false }
const sizes = { unit: "in", blade: { said: "1/8", guess: false, saw: "Table saw" as string | null }, saw: { name: "Table saw" as string | null, kind: "table-saw", takes: "24 in" as string | null }, stocks: [stock] }
const sheet = { number: 1, material: ply, thick: 17.856, size: [2438.4, 1219.2], cuts: [406], across: ["16-1/4"], rips: true, lengths: true, trims: [] as string[], wide: true, left: { at: 415, size: "79-5/8 × 48 in" }, notes: ["B is too short to hold by hand."], pieces: [{ letter: "A", u: 0, v: 0, along: 400, across: 250, size: "15-3/4 × 9-7/8" }, { letter: "B", u: 0, v: 260, along: 20, across: 20, size: "9-7/8 × 7-7/8" }] }
const plan = {
  ...sizes,
  panels: [{ letter: "A", name: "Top", count: 1, size: "15-3/4 × 9-7/8", drawing: true, material: ply }, { letter: "B", name: "Side", count: 2, size: "9-7/8 × 7-7/8", drawing: false, material: ply }],
  sheets: [sheet],
}
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]

beforeEach(() => {
  sent = []
  answers = { "/sheets": { plan }, "/sheets/size": { saved: true } }
  vi.clearAllMocks()
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    return new Response(JSON.stringify(answers[Object.keys(answers).sort((a, b) => b.length - a.length).find((tail) => url.endsWith(tail))!]))
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const onApply = vi.fn(async () => {})
const onAsk = vi.fn()
const onCopy = vi.fn(async (_text: string) => {})
function Sheet({ of = making, status = "ok", shown = 0 }: { of?: Making; status?: string; shown?: number }) {
  const part = { id: "p", name: "stool", title: null, params: [], overrides: {}, build: { id: "r", status, stats: { making: of } } } as unknown as Part
  const sheets = useSheets(part, {}, true)
  return <SheetView part={part} making={of} values={{}} building={false} sheets={sheets} shown={shown} tabs={null} hardware={[]} savedHardware={null} save={async () => {}} onApply={onApply} onAsk={onAsk} onCopy={onCopy} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })
const size = () => sent.filter((one) => one.url.endsWith("/size")).map((one) => one.body)

it("lists each piece with the engine's own size, warns under the list, and says the cuts as the page does", async () => {
  render(<Sheet />)
  expect(await screen.findByText("Download cut list")).toBeEnabled()
  expect(card()).toHaveTextContent("Table sawCuts up to 24 in wide")
  expect(within(card()).getByRole("region", { name: "Pieces" })).toHaveTextContent("Cut 3 piecesinATop15-3/4 × 9-7/8BSide ×29-7/8 × 7-7/8B is too short to hold by hand.")
  expect(card()).toHaveTextContent("3/4 in plywoodThickness, measured0.703 inSheet size4 × 8 ftBlade width1/8 in")
  expect(card()).toHaveTextContent("At the sawCut across16-1/4 in from the left endRip to widthalong the grainCut to lengtheach piece, last")
  expect(card()).toHaveTextContent(/BuyCopy list#8 × 2 in wood screw×8Wood glueDownload/)
  expect(card()).toHaveTextContent("US LetterUse A4")
})

it("counts several cuts from one another, and names what is trimmed after", async () => {
  answers["/sheets"] = { plan: { ...plan, sheets: [{ ...sheet, across: ["31-3/4", "31-3/4"], trims: ["C", "D"] }] } }
  render(<Sheet />)
  expect(await screen.findByRole("region", { name: "At the saw" })).toHaveTextContent("1: 31-3/4 in from the left end2: 31-3/4 in from cut 1Rip to widthalong the grainCut to lengtheach pieceTrim to widthC and D, last")
})

it("gives no size and no page when the plan is refused, says why, and keeps the sheet's size to change", async () => {
  answers["/sheets"] = { refused: ["Top (A) runs into Side (B)."], ...sizes, stocks: [{ ...stock, measured: null, sheet_guess: true }] }
  render(<Sheet />)
  expect(await screen.findByRole("region", { name: "No cut list yet" })).toHaveTextContent("Top (A) runs into Side (B).")
  expect(within(card()).getByRole("region", { name: "Pieces" })).not.toHaveTextContent(/\d-\d\/\d|\d × \d{2}/)
  expect(card()).toHaveTextContent("Thickness, not measured0.703 inMeasure yours before you cut.Sheet size, a guess4 × 8 ft")
  expect(screen.queryByText("Download cut list")).toBeNull()
  fireEvent.click(screen.getByText("Fix this in the chat"))
  expect(onAsk).toHaveBeenCalledWith("Fix this so I can cut it: Top (A) runs into Side (B).")
})

it("asks for a measurement nobody made, and puts a new thickness in the design once", async () => {
  answers = { "/sheets": { plan: { ...plan, stocks: [{ ...stock, measured: null }] } }, "/sheets/size": { saved: true, param: "ply", value: 0.75 } }
  render(<Sheet />)
  expect(await screen.findByRole("group", { name: "How thick is it really?" })).toHaveTextContent("Plywood is thinner than its name, and these pieces are sized for 0.703 in. Measure yours before you cut.")
  expect(screen.getByText("Download cut list")).toBeEnabled()
  const box = within(card()).getByLabelText("Thickness")
  fireEvent.change(box, { target: { value: "0.75" } })
  fireEvent.blur(box)
  fireEvent.blur(box)
  await waitFor(() => expect(onApply).toHaveBeenCalledWith({ ply: 0.75 }))
  expect(size()).toEqual([{ values: {}, kind: "thickness", size: "0.75 in", material: ply }])
})

it("offers the thickness somebody measured, before it asks for the blade", async () => {
  answers["/sheets"] = { plan: { ...plan, stocks: [{ ...stock, said: "0.719", differs: true }], blade: { said: "1/8", guess: true, saw: null } } }
  render(<Sheet />)
  expect(await screen.findByRole("group", { name: "Yours is 0.703 in thick" })).toHaveTextContent("These pieces are sized for 0.719 in, so some would come out the wrong length.")
  expect(card()).toHaveTextContent("Blade width, a guess")
  fireEvent.click(screen.getByText("Use 0.703 in"))
  await waitFor(() => expect(size()).toEqual([{ values: {}, kind: "thickness", size: "0.703 in", material: ply }]))
})

it("asks which saw it is first, and still says what is a guess", async () => {
  answers["/sheets"] = { plan: { ...plan, saw: { name: null, kind: "other", takes: null }, blade: { said: "1/8", guess: true, saw: null }, stocks: [{ ...stock, measured: null }] } }
  render(<Sheet />)
  fireEvent.click(await screen.findByRole("button", { name: "Circular saw" }))
  expect(card()).toHaveTextContent("Your sawNot known yetWhich saw do you have?")
  expect(screen.getAllByRole("group")).toHaveLength(1)
  expect(card()).toHaveTextContent("Thickness, not measured0.703 inMeasure yours before you cut.")
  expect(card()).toHaveTextContent("Blade width, a guess1/8 in")
  await waitFor(() => expect(size()).toEqual([{ values: {}, kind: "saw", size: "Circular saw" }]))
})

it("asks for the blade of the saw that shows", async () => {
  answers["/sheets"] = { plan: { ...plan, saw: { name: "Jigsaw", kind: "jigsaw", takes: null }, blade: { said: "1/8", guess: true, saw: null } } }
  render(<Sheet />)
  fireEvent.click(await screen.findByText("3/32 in"))
  expect(card()).toHaveTextContent("Cut into a scrap and measure the slot. Until you say, nurb allows 1/8 in.")
  await waitFor(() => expect(size()).toEqual([{ values: {}, kind: "blade", size: "3/32 in", saw: "Jigsaw" }]))
})

it("asks how wide a table saw cuts once the rest is known, since it warns about that", async () => {
  answers["/sheets"] = { plan: { ...plan, saw: { ...plan.saw, takes: null } } }
  render(<Sheet />)
  const box = await screen.findByLabelText("Widest cut")
  fireEvent.change(box, { target: { value: "24" } })
  fireEvent.keyDown(box, { key: "Enter" })
  await waitFor(() => expect(size()).toEqual([{ values: {}, kind: "rip", size: "24 in" }]))
})

it("says which sheet to look at when the material on another one was never measured", async () => {
  const thin = { ...stock, material: "5 mm plywood", thick: 5, said: "5", measured: "5 mm" }
  answers["/sheets"] = { plan: { ...plan, stocks: [{ ...stock, measured: null }, thin], sheets: [sheet, { ...sheet, number: 2, material: "5 mm plywood", thick: 5, notes: [], pieces: [] }] } }
  render(<Sheet shown={1} />)
  expect(await screen.findByRole("region", { name: "At the saw" })).toHaveTextContent("At the saw, for sheet 2")
  expect(card()).toHaveTextContent("Look at sheet 1 before you cut. Nobody has measured the 3/4 in plywood.")
  expect(within(card()).getByRole("region", { name: "Pieces" })).toHaveTextContent("Topsheet 1")
})

it("never hides the glue in a long list, and copies all of it", async () => {
  const rows = [...panels, ...Array.from({ length: 8 }, (_, i) => ({ how: "bought" as const, name: `Screw ${i + 1}`, count: i + 1 })), { how: "bought" as const, name: "Wood glue", count: 0 }]
  render(<Sheet of={{ printed: 0, rows }} />)
  const buy = await screen.findByRole("region", { name: "Buy" })
  expect(within(buy).getAllByRole("listitem").map((one) => one.textContent)).toEqual(["Screw 1×1", "Screw 2×2", "Screw 3×3", "Screw 4×4", "Wood glue"])
  fireEvent.click(within(buy).getByText("Copy list"))
  await within(buy).findByText("Copied")
  expect(onCopy.mock.calls[0][0].split("\n")).toHaveLength(9)
  expect(onCopy.mock.calls[0][0]).toMatch(/8 × Screw 8\nWood glue$/)
  fireEvent.click(within(buy).getByRole("button", { name: "4 more" }))
  expect(within(buy).getAllByRole("listitem")).toHaveLength(9)
  fireEvent.click(within(buy).getByRole("button", { name: "Show fewer" }))
  expect(within(buy).getAllByRole("listitem")).toHaveLength(5)
})

it("names a piece too small for its name from its row, with the keyboard too", async () => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 700, height: 700, top: 0, left: 0 } as DOMRect)
  render(<Sheet />)
  await screen.findByText("Download cut list")
  expect(screen.getByText("Left over")).toBeInTheDocument()
  const rows = card().querySelectorAll<HTMLElement>("[data-piece]")
  expect([...rows].map((row) => row.tabIndex)).toEqual([0, -1])
  rows[0].focus()
  fireEvent.keyDown(rows[0], { key: "ArrowDown" })
  expect(rows[1]).toHaveFocus()
  expect(screen.getByText("B · Side, 9-7/8 × 7-7/8")).toBeInTheDocument()
  rows[1].blur()
  await waitFor(() => expect(screen.queryByText("B · Side, 9-7/8 × 7-7/8")).toBeNull())
})

it("keeps the list to buy when the last change failed, and offers the design", async () => {
  render(<Sheet status="error" />)
  expect(await screen.findByText("Fix it in Design")).toBeInTheDocument()
  expect(card()).toHaveTextContent("The last change didn’t build. This list is for the design before it.")
  expect(card()).toHaveTextContent("Buy")
  expect(card()).not.toHaveTextContent(/At the saw|Thickness/)
})

it("says what the last strip is good for, and never beside a warning or a guess", async () => {
  const full = { ...sheet, left: null, notes: [], strip: { size: "36-1/4 × 1-5/8 in", stirrers: 3 } }
  const line = async (over: object, more: object = {}) => {
    answers["/sheets"] = { plan: { ...plan, ...more, sheets: [{ ...full, ...over }] } }
    const { unmount } = render(<Sheet />)
    await screen.findByText("Download cut list")
    const said = screen.queryByText(/paint stirrer/)
    if (said) {
      expect(said).toHaveAttribute("aria-hidden", "true")
      expect(screen.getByRole("img", { name: /^Sheet 1/ })).toHaveAccessibleName(/\. Left over: 36-1\/4 × 1-5\/8 in\.$/)
    }
    const text = said?.parentElement?.textContent ?? null
    unmount()
    return text
  }
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 900, height: 700, top: 0, left: 0, right: 900, bottom: 700, x: 0, y: 0 } as DOMRect)
  expect(await line({})).toBe("Left over: 36-1/4 × 1-5/8 in.Three paint stirrers.")
  expect(await line({ strip: { size: "36-1/4 × 1-5/8 in", stirrers: 1 } })).toMatch(/One paint stirrer\.$/)
  expect(await line({ strip: null })).toBeNull()
  expect(await line({}, { blade: { said: "1/8", guess: true, saw: null } })).toBeNull()
  for (const wrong of [{ measured: null }, { differs: true, measured: "0.7 in" }, { sheet_guess: true }]) expect(await line({}, { stocks: [{ ...stock, ...wrong }] })).toBeNull()
})

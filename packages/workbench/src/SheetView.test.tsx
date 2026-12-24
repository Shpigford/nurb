import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import SheetView, { useSheets } from "./SheetView"

vi.mock("./live", () => ({ useLive: () => {} }))

const making: Making = {
  printed: 0,
  rows: [
    { how: "sheet", name: "Top", letter: "A", count: 1, material: "3/4 in plywood" },
    { how: "sheet", name: "Side", letter: "B", count: 2, material: "3/4 in plywood" },
    { how: "bought", name: "#8 × 2 in wood screw", count: 8 },
    { how: "bought", name: "Wood glue", count: 0 },
  ],
}
const part = { id: "p", name: "stool", title: null, params: [], overrides: {}, build: { id: "r", status: "ok", stats: { making } } } as unknown as Part
const stock = { material: "3/4 in plywood", thick: 17.856, said: "0.703", sheet: "4 × 8 ft", sheet_guess: false, measured: "0.703 in" as string | null, differs: false }
const sizes = { unit: "in", blade: { said: "0.125", guess: false, saw: "Table saw" }, stocks: [stock] }
const plan = {
  ...sizes,
  panels: [{ letter: "A", name: "Top", count: 1, size: "15-3/4 × 9-7/8", drawing: true, material: "3/4 in plywood" }, { letter: "B", name: "Side", count: 2, size: "9-7/8 × 7-7/8", drawing: false, material: "3/4 in plywood" }],
  sheets: [{ number: 1, material: "3/4 in plywood", size: [2438.4, 1219.2], cuts: [406], caption: "4 × 8 ft sheet. Make cut 1 first, then the long cuts.", notes: ["B is too short to hold by hand."], pieces: [{ letter: "A", u: 0, v: 0, along: 400, across: 250, size: "15-3/4 × 9-7/8" }] }],
}
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]

beforeEach(() => {
  sent = []
  answers = { "/sheets": { plan } }
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    return new Response(JSON.stringify(answers[Object.keys(answers).sort((a, b) => b.length - a.length).find((tail) => url.endsWith(tail))!]))
  })
})
afterEach(() => vi.unstubAllGlobals())

const onApply = vi.fn(async () => {})
const onAsk = vi.fn()
function Sheet() {
  const sheets = useSheets(part, {}, true)
  return <SheetView part={part} making={making} values={{}} building={false} sheets={sheets} shown={0} tabs={null} hardware={[]} savedHardware={null} save={async () => {}} onApply={onApply} onAsk={onAsk} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })

it("lists each panel by its letter with the engine's own size, and warns at the sheet", async () => {
  render(<Sheet />)
  expect(await screen.findByText("Download cut list")).toBeEnabled()
  expect(card()).toHaveTextContent("Cut theseATop15-3/4 × 9-7/8BSide ×29-7/8 × 7-7/8")
  expect(card()).toHaveTextContent(/BuyCopy list#8 × 2 in wood screw×8Wood glueDownload/)
  expect(screen.getByText("B is too short to hold by hand.")).toBeInTheDocument()
})

it("gives no size and no page when the plan is refused, and says why", async () => {
  answers["/sheets"] = { refused: ["Top (A) runs into Side (B)."], ...sizes }
  render(<Sheet />)
  expect(await screen.findByText("Top (A) runs into Side (B).")).toBeInTheDocument()
  expect(card()).not.toHaveTextContent(/\d-\d\/\d|\d × \d{2}/)
  expect(screen.queryByText("Download cut list")).toBeNull()
  fireEvent.click(screen.getByText("Fix this in the chat"))
  expect(onAsk).toHaveBeenCalledWith("Fix this so I can cut it: Top (A) runs into Side (B).")
})

it("asks for a measurement nobody made, and puts a new thickness in the design", async () => {
  answers = { "/sheets": { plan: { ...plan, stocks: [{ ...stock, measured: null }] } }, "/sheets/size": { saved: true, param: "ply", value: 0.75 } }
  render(<Sheet />)
  expect(await screen.findByText(/Nobody has measured it/)).toBeInTheDocument()
  const box = within(card()).getByLabelText("Plywood thickness")
  fireEvent.change(box, { target: { value: "0.75" } })
  fireEvent.blur(box)
  // The box goes gray while it saves and loses the focus, which must not send it again.
  fireEvent.blur(box)
  await vi.waitFor(() => expect(onApply).toHaveBeenCalledWith({ ply: 0.75 }))
  expect(sent.filter((one) => one.url.endsWith("/size"))).toHaveLength(1)
  expect(sent.find((one) => one.url.endsWith("/size"))!.body).toMatchObject({ kind: "thickness", size: "0.75 in", material: "3/4 in plywood" })
})

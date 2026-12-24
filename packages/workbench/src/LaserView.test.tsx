import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import LaserView, { useLaser } from "./LaserView"

vi.mock("./live", () => ({ useLive: () => {} }))

const making: Making = {
  printed: 0,
  rows: [
    { how: "laser", name: "Bottom", letter: "A", count: 1, material: "1/8 in birch plywood" },
    { how: "laser", name: "Side", letter: "B", count: 2, material: "1/8 in birch plywood" },
  ],
}
const part = { id: "p", name: "box", title: null, params: [], overrides: {}, build: { id: "r", status: "ok", stats: { making } } } as unknown as Part
const stock = { material: "1/8 in birch plywood", thick: 3, said: "3", sheet: "300 × 300 mm", sheet_guess: false, measured: "3" as string | null, differs: false, kerf: "0.2", kerf_guess: true }
const sizes = { unit: "mm", laser: { name: "Glowforge", area: "495 × 279 mm", guess: false }, stocks: [stock] }
const plan = {
  ...sizes,
  pieces: [{ letter: "A", name: "Bottom", count: 1, size: "120 × 80", material: stock.material, engraved: true }, { letter: "B", name: "Side", count: 2, size: "80 × 60", material: stock.material, engraved: false }],
  sheets: [{ number: 1, material: stock.material, size: [300, 279], selected: "163.2 × 266.2 mm", notes: ["Side has a strip only 0.8 mm wide."], colors: [{ kind: "engrave", color: "#000000" }, { kind: "inside", color: "#FF0000" }, { kind: "outside", color: "#FF00FF" }], pieces: [{ letter: "A", path: "M0 0L10 0L10 10Z", engraved: "M1 1L2 1L2 2Z", box: [0, 0, 120, 80], label: [60, 40, 30] }] }],
}
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]
const saved = vi.fn(async (_name: string, _blob: Blob) => {})

beforeEach(() => {
  sent = []
  saved.mockClear()
  answers = { "/laser": { plan }, "/laser/file": "<svg/>", "/sheets/size": { saved: true } }
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    const answer = answers[Object.keys(answers).sort((a, b) => b.length - a.length).find((tail) => url.endsWith(tail))!]
    return new Response(typeof answer === "string" ? answer : JSON.stringify(answer), { headers: { "Content-Disposition": 'attachment; filename="Box.svg"' } })
  })
})
afterEach(() => vi.unstubAllGlobals())

const onApply = vi.fn(async () => {})
const onAsk = vi.fn()
function Laser() {
  const laser = useLaser(part, {}, true)
  return <LaserView part={part} making={making} values={{}} building={false} laser={laser} shown={0} tabs={null} hardware={[]} savedHardware={null} save={saved} onApply={onApply} onAsk={onAsk} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })

it("says what each color is, how big it should come out, and to stay with it", async () => {
  render(<Laser />)
  expect(await screen.findByText("Download laser file")).toBeEnabled()
  expect(card()).toHaveTextContent("Cut theseABottom120 × 80BSide ×280 × 60")
  expect(screen.getByRole("region", { name: "In your laser’s program" })).toHaveTextContent("BlackEngraveRedCut firstMagentaCut lastSize, all selected163.2 × 266.2 mmKerfLeave at 0")
  expect(card()).toHaveTextContent("Side has a strip only 0.8 mm wide.")
  expect(card()).toHaveTextContent("Stay with the laser the whole time it runs, with its venting on.")
  fireEvent.click(screen.getByText("Download laser file"))
  await vi.waitFor(() => expect(saved).toHaveBeenCalledWith("Box.svg", expect.anything()))
  expect(sent.at(-1)!.body).toMatchObject({ sheet: 1 })
})

it("lists only the colors the file has", async () => {
  answers["/laser"] = { plan: { ...plan, sheets: [{ ...plan.sheets[0], colors: [{ kind: "outside", color: "#FF00FF" }] }] } }
  render(<Laser />)
  expect(await screen.findByRole("region", { name: "In your laser’s program" })).toHaveTextContent(/^In your laser’s programMagentaCutSize/)
})

it("offers the fit test while the cut is a guess, and keeps the number that fits", async () => {
  render(<Laser />)
  expect(await screen.findByText(/A guess\. Cut the fit test/)).toBeInTheDocument()
  fireEvent.click(screen.getByText("Download fit test"))
  await vi.waitFor(() => expect(sent.find((one) => one.url.endsWith("/laser/file"))?.body).toMatchObject({ test: "1/8 in birch plywood" }))
  await vi.waitFor(() => expect(saved).toHaveBeenCalled())
  const box = within(card()).getByLabelText("Width of the cut")
  fireEvent.change(box, { target: { value: "0.15" } })
  fireEvent.blur(box)
  await vi.waitFor(() => expect(sent.find((one) => one.url.endsWith("/sheets/size"))?.body).toMatchObject({ kind: "kerf", size: "0.15 mm", material: "1/8 in birch plywood" }))
})

it("gives no file, no size and no fit test for a material that must not go in a laser", async () => {
  answers["/laser"] = { refused: ["nurb won’t make a laser file for PVC or vinyl."], ...sizes, stocks: [] }
  render(<Laser />)
  expect(await screen.findByText("nurb won’t make a laser file for PVC or vinyl.")).toBeInTheDocument()
  expect(screen.queryByText("Download laser file")).toBeNull()
  expect(screen.queryByText("Download fit test")).toBeNull()
  expect(card()).not.toHaveTextContent(/\d × \d/)
  fireEvent.click(screen.getByText("Sort it out in the chat"))
  expect(onAsk).toHaveBeenCalledWith(expect.stringContaining("What can I do instead?"))
})

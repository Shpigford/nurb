import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import CncView, { useCnc } from "./CncView"

vi.mock("./live", () => ({ useLive: () => {} }))

const making: Making = {
  printed: 0,
  rows: [
    { how: "cnc", name: "Top", letter: "A", count: 1, material: "3/4 in plywood" },
    { how: "cnc", name: "Leg", letter: "B", count: 2, material: "3/4 in plywood" },
  ],
}
const part = { id: "p", name: "stool", title: null, params: [], overrides: {}, build: { id: "r", status: "ok", stats: { making } } } as unknown as Part
const stock = { material: "3/4 in plywood", thick: 18, said: "0.7", sheet: "24 × 30 in", sheet_guess: false, measured: "0.703" as string | null, differs: false }
const machine = { name: "X-Carve", area: "29-1/2 × 29-1/2 in", guess: false, program: null as string | null, models: null as string[] | null, bit: "1/4", bit_guess: true, room: "0.01" }
const sizes = { unit: "in", machine, stocks: [stock] }
const plan = {
  ...sizes,
  joined: true,
  pieces: [{ letter: "A", name: "Top", count: 1, size: "14 × 10", about: "14 × 10", material: stock.material }, { letter: "B", name: "Leg", count: 2, size: "10 × 8-7/16", about: "10 × 8-7/16", material: stock.material }],
  sheets: [{ number: 1, thick: 18, material: stock.material, size: [750, 609], selected: "26.128 × 20.99 in", notes: ["Leg has a strip less than 0.197 in wide, which breaks easily."], kinds: ["pocket", "drill", "inside", "outside"], deep: "0.25 in", pieces: [{ letter: "A", path: "M0 0L10 0L10 10Z", pocket: "M1 1L2 1L2 2Z", box: [0, 0, 120, 80], label: [60, 40, 30] }] }],
}
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]
const saved = vi.fn(async (_name: string, _blob: Blob) => {})

beforeEach(() => {
  sent = []
  saved.mockClear()
  answers = { "/cnc": { plan }, "/cnc/file": "<svg/>", "/sheets/size": { saved: true } }
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    const answer = answers[Object.keys(answers).sort((a, b) => b.length - a.length).find((tail) => url.endsWith(tail))!]
    return new Response(typeof answer === "string" ? answer : JSON.stringify(answer), { headers: { "Content-Disposition": 'attachment; filename="Stool.svg"' } })
  })
})
afterEach(() => vi.unstubAllGlobals())

const onAsk = vi.fn()
function Cnc() {
  const cnc = useCnc(part, {}, true)
  return <CncView part={part} making={making} values={{}} building={false} cnc={cnc} shown={0} tabs={null} hardware={[]} savedHardware={null} save={saved} onApply={vi.fn(async () => {})} onAsk={onAsk} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })
const program = () => screen.findByRole("region", { name: "In your CAM program" })

it("says what to set for each line, that tabs are theirs to add, and that nurb makes no toolpaths", async () => {
  render(<Cnc />)
  expect(await program()).toHaveTextContent("In your CAM programClearthe gray pockets, 0.25 in deepDrillthe small holesCut insidethe slots and holesCut outsidethe outlines, lastCut depthAll the way through, 0.703 inCheck the size26.128 × 20.99 in with all of it selected")
  expect(card()).toHaveTextContent("Leg has a strip less than 0.197 in wide")
  expect(card()).toHaveTextContent("Add holding tabs, and keep clamps clear of the bit. nurb gives no feeds or speeds: your CAM program sets them.")
  fireEvent.click(screen.getByText("Download CNC file"))
  await vi.waitFor(() => expect(saved).toHaveBeenCalledWith("Stool.svg", expect.anything()))
  expect(sent.at(-1)!.body).toMatchObject({ sheet: 1 })
})

it("lists only what the file has, and no room or thickness warning when nothing joins", async () => {
  answers["/cnc"] = { plan: { ...plan, joined: false, stocks: [{ ...stock, measured: null }], sheets: [{ ...plan.sheets[0], kinds: ["outside"], deep: null }] } }
  render(<Cnc />)
  expect(await program()).toHaveTextContent(/^In your CAM programCut outsidethe outlinesCut depthAll the way throughCheck the size/)
  expect(card()).not.toHaveTextContent("Gap in the joints")
  expect(card()).toHaveTextContent("Thickness, not measured")
  expect(screen.queryByText("How thick is it really?")).toBeNull()
})

it("asks for the bit, and keeps the gap in the joints", async () => {
  const sizesSent = () => sent.filter((one) => one.url.endsWith("/sheets/size")).map((one) => one.body)
  const { unmount } = render(<Cnc />)
  expect(await screen.findByRole("group", { name: "How wide is your bit?" })).toHaveTextContent("Until you say, it uses 1/4 in.")
  fireEvent.click(screen.getByText("1/8 in"))
  await vi.waitFor(() => expect(sizesSent().at(-1)).toMatchObject({ kind: "bit", size: "1/8 in" }))
  await vi.waitFor(() => expect(screen.getByLabelText("Another width")).toBeEnabled())
  fireEvent.change(screen.getByLabelText("Another width"), { target: { value: "0.2" } })
  fireEvent.blur(screen.getByLabelText("Another width"))
  await vi.waitFor(() => expect(sizesSent().at(-1)).toMatchObject({ kind: "bit", size: "0.2 in" }))
  unmount()
  answers["/cnc"] = { plan: { ...plan, machine: { ...machine, bit_guess: false } } }
  render(<Cnc />)
  fireEvent.click(await screen.findByRole("button", { name: /^Gap in the joints: 0.01 in/ }))
  fireEvent.change(screen.getByLabelText("Gap in the joints"), { target: { value: "0.015" } })
  fireEvent.keyDown(screen.getByLabelText("Gap in the joints"), { key: "Enter" })
  await vi.waitFor(() => expect(sizesSent().at(-1)).toMatchObject({ kind: "room", size: "0.015 in" }))
})

it("gives no depth in numbers for a sheet nobody measured", async () => {
  answers["/cnc"] = { plan: { ...plan, stocks: [{ ...stock, measured: null }] } }
  render(<Cnc />)
  expect(await program()).toHaveTextContent("Cut depthAll the way throughCheck")
})

it("gives no file and no size when a check fails", async () => {
  answers["/cnc"] = { refused: ["Top has a slot 0.2 in wide, and a 0.25 in bit needs 0.275 in or more."], ...sizes }
  render(<Cnc />)
  expect(await screen.findByText(/Top has a slot 0.2 in wide/)).toBeInTheDocument()
  expect(screen.queryByText("Download CNC file")).toBeNull()
  // Another bit is often the way out, so its box stays.
  expect(within(card()).getByText("1/8 in")).toBeEnabled()
  fireEvent.click(screen.getByText("Sort it out in the chat"))
  expect(onAsk).toHaveBeenCalledWith(expect.stringContaining("What can I do instead?"))
})

it("says a bit is a guess and lets it be typed when a refusal turns on it, though the router is unknown", async () => {
  answers["/cnc"] = { refused: ["Top has a slot 0.2 in wide, and a 1/4 in bit needs 0.275 in or more."], ...sizes, machine: { ...machine, name: null, guess: true, models: ["Shapeoko 4 XL"] } }
  render(<Cnc />)
  expect(await screen.findByRole("group", { name: "How much can it cut at once?" })).toBeInTheDocument()
  expect(within(card()).getAllByRole("group")).toHaveLength(1)
  expect(card()).toHaveTextContent("Bit width, a guess")
  expect(within(card()).getByRole("button", { name: /^Bit width: 1\/4 in/ })).toHaveAttribute("aria-disabled", "false")
})

it("lets somebody with two routers pick one by its name", async () => {
  answers["/cnc"] = { plan: { ...plan, machine: { ...machine, choice: ["X-Carve", "Shaper Origin"] } } }
  render(<Cnc />)
  fireEvent.click(await screen.findByRole("button", { name: /^Cut with X-Carve/ }))
  fireEvent.click(await screen.findByText("Shaper Origin"))
  await vi.waitFor(() => expect(sent.filter((one) => one.url.endsWith("/sheets/size")).at(-1)?.body).toMatchObject({ kind: "router", size: "Shaper Origin" }))
})

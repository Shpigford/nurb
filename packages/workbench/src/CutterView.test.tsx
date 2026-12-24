import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import CutterView, { lifted, useCutter } from "./CutterView"

vi.mock("./live", () => ({ useLive: () => {} }))

const making: Making = {
  printed: 0,
  rows: [
    { how: "cutter", name: "Letters", letter: "A", count: 1, material: "navy iron-on vinyl" },
    { how: "cutter", name: "Sun", letter: "B", count: 1, material: "gold iron-on vinyl" },
  ],
}
const part = { id: "p", name: "shirt", title: null, params: [], overrides: {}, build: { id: "r", status: "ok", stats: { making } } } as unknown as Part
const sizes = {
  unit: "mm", machine: { name: "Cricut Maker", mat: "12 × 12 in", guess: true, program: "Design Space" as string | null, models: null as string[] | null },
  stocks: [{ material: "navy iron-on vinyl", color: "#1F2A52", sheet: "12 × 12 in", sheet_guess: true }, { material: "gold iron-on vinyl", color: "#E0A526", sheet: "12 × 24 in", sheet_guess: false }],
}
const mat = { mat: [304.8, 304.8], lies: [304.8, 304.8], at: 6.35, mirrored: true, cricut: true, folds: false, notes: [] as string[], places: [] as string[] }
const plan = {
  ...sizes,
  pieces: [{ letter: "A", name: "Letters", count: 1, size: "148 × 38", about: "148 × 38", material: "navy iron-on vinyl" }, { letter: "B", name: "Sun", count: 1, size: "140 × 140", about: "140 × 140", material: "gold iron-on vinyl" }],
  sheets: [
    { ...mat, places: ["Place Letters on Sun: 2 mm from its left edge, 50 mm from its top edge."], number: 1, material: "navy iron-on vinyl", color: "#1F2A52", selected: "148 × 38 mm", pieces: [{ letter: "A", path: "M0 0L10 0L10 10Z", folds: "", box: [0, 0, 148, 38] }] },
    { ...mat, number: 2, material: "gold iron-on vinyl", color: "#E0A526", selected: "140 × 140 mm", pieces: [{ letter: "B", path: "M0 0L10 0L10 10Z", folds: "", box: [0, 0, 140, 140] }] },
  ],
}
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]
const saved = vi.fn(async (_name: string, _blob: Blob) => {})

beforeEach(() => {
  sent = []
  saved.mockClear()
  answers = { "/cutter": { plan }, "/cutter/file": "<svg/>", "/sheets/size": { saved: true } }
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) })
    const answer = answers[Object.keys(answers).sort((a, b) => b.length - a.length).find((tail) => url.endsWith(tail))!]
    return new Response(typeof answer === "string" ? answer : JSON.stringify(answer), { headers: { "Content-Disposition": 'attachment; filename="Shirt.svg"' } })
  })
})
afterEach(() => vi.unstubAllGlobals())

const onAsk = vi.fn()
function Cutter({ shown = 0 }: { shown?: number }) {
  const cutter = useCutter(part, {}, true)
  return <CutterView part={part} making={making} values={{}} building={false} cutter={cutter} shown={shown} tabs={null} hardware={[]} savedHardware={null} save={saved} onApply={async () => {}} onAsk={onAsk} onDesign={() => {}} />
}
const card = () => screen.getByRole("complementary", { name: "Make" })

it("shows iron-on mirrored, and says to check Mirror", async () => {
  render(<Cutter />)
  expect(await screen.findByText(/Shown mirrored, the way it’s cut/)).toBeInTheDocument()
  expect(card()).toHaveTextContent("In Design Space, for mat 1MaterialPick iron-onMirrorCheck that it’s onCheck the size148 × 38 mm with all of it selected. Type it in if it’s different.")
  expect(card()).toHaveTextContent("This file isn’t mirrored. Design Space goes by the material you pick there, so check Mirror on every mat.")
  // The color tells the two apart, and a mat nobody measured is a guess.
  expect(card()).toHaveTextContent("Letters, navy148 × 38Sun, gold140 × 140")
  expect(card()).toHaveTextContent("Mat 12 × 12 in, a guess")
  expect(screen.getByText(/Place Letters on Sun/)).toBeInTheDocument()
  expect(screen.queryByText("the blue lines")).toBeNull()
})

it("saves the file of the mat that is showing", async () => {
  render(<Cutter shown={1} />)
  fireEvent.click(await screen.findByText("Download mat 2"))
  await vi.waitFor(() => expect(saved).toHaveBeenCalledWith("Shirt.svg", expect.anything()))
  expect(sent.at(-1)!.body).toMatchObject({ sheet: 2 })
  expect(within(card()).getByRole("button", { name: /^Sheet: 12 × 24 in/ })).toBeInTheDocument()
})

it("says nothing about mirroring for vinyl, and what the blue lines are for", async () => {
  answers["/cutter"] = { plan: { ...plan, sheets: [{ ...plan.sheets[0], mirrored: false, folds: true }] } }
  render(<Cutter />)
  expect(await screen.findByText("the blue lines")).toBeInTheDocument()
  expect(card()).toHaveTextContent("Scorethe blue linesCutthe restAttacheverythingMirrorOff")
  expect(screen.queryByText(/Shown mirrored/)).toBeNull()
  expect(card()).not.toHaveTextContent("isn’t mirrored")
})

it("says plainly that the file isn't mirrored for another cutter", async () => {
  answers["/cutter"] = { plan: { ...plan, machine: { ...plan.machine, name: "Silhouette Cameo", program: null }, sheets: [{ ...plan.sheets[0], cricut: false }] } }
  render(<Cutter />)
  expect(await screen.findByText(/This file isn’t mirrored. Mirror it in your machine’s program/)).toBeInTheDocument()
  expect(card()).toHaveTextContent("MirrorTurn it on")
  expect(card()).not.toHaveTextContent("Design Space")
})

it("keeps the size of their mat", async () => {
  render(<Cutter />)
  fireEvent.click(await screen.findByRole("button", { name: /^Mat size: / }))
  const box = screen.getByLabelText("Mat size")
  fireEvent.change(box, { target: { value: "12 x 24 in" } })
  fireEvent.blur(box)
  await vi.waitFor(() => expect(sent.find((one) => one.url.endsWith("/sheets/size"))?.body).toMatchObject({ kind: "mat", size: "12 x 24 in" }))
})

it("gives no file when nurb can't tell what it is made of", async () => {
  answers["/cutter"] = { refused: ["nurb doesn’t know what “SoftFlex” is."], ...sizes, stocks: [] }
  render(<Cutter />)
  fireEvent.click(await screen.findByText("Sort it out in the chat"))
  expect(onAsk).toHaveBeenCalledWith(expect.stringContaining("SoftFlex"))
  expect(screen.queryByText(/Download cutting file/)).toBeNull()
})

it("lifts only what would sink into the dark mat", () => {
  expect(lifted("#E0A526")).toBe("#E0A526")
  expect(lifted("#000000")).toMatch(/^#(..)\1\1$/)
  const [r, , b] = [1, 3, 5].map((i) => parseInt(lifted("#1F2B5B").slice(i, i + 2), 16))
  expect(b).toBeGreaterThan(200)
  expect(b).toBeGreaterThan(r)
})

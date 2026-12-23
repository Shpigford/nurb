import { render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Making, Part } from "./api"
import AssembleView from "./AssembleView"
import MakeView, { stock } from "./Making"
import PrintView from "./PrintView"

vi.mock("@nurb/ui", async (original) => ({ ...(await original<object>()), ViewerIsland: (props: { glbUrl: string }) => <div data-testid="viewer" data-glb={props.glbUrl} /> }))

const making: Making = {
  printed: 4,
  rows: [
    { how: "sheet", name: "Top", count: 1, material: "3/4 in plywood", size: [400, 250.5], thick: 17.9 },
    { how: "sheet", name: "Side", count: 2, material: "3/4 in plywood", size: [250, 200], thick: 17.9 },
    { how: "bought", name: "#8 × 2 in wood screw", count: 8 },
  ],
}
const stool = (made: Making | undefined) =>
  ({ id: "p", name: "stool", title: null, params: [], overrides: {}, revision: 1, uses: ["foot"], build: { id: "r", status: "ok", glb_url: "/stool.glb", stats: { making: made } } }) as unknown as Part
const named = (name: string) => name[0].toUpperCase() + name.slice(1)

beforeEach(() => {
  const foot = { id: "f", name: "foot", label: "Foot", up: [0, 0, 1], fixed: null, size: [40, 18, 12], supports: null, too_big: false, grams: 6 }
  const steps = [
    { heading: "Parts", text: "Get these ready.", uses: [], hardware: [], pictures: [{ url: "/a.png", label: "Cut 3 panels" }, { url: "/b.png", label: "Print 4 parts" }], groups: [{ title: "Cut 3 panels", text: "From 3/4 in plywood, 17.9 mm thick." }, { title: "Print 4 parts", text: "4 × Foot." }] },
    { heading: "1", text: "Start with the top.", uses: ["Top"], hardware: [], pictures: [{ url: "/1.png", label: "" }] },
  ]
  const pieces = [{ name: "Top", count: 1, how: "sheet", material: "3/4 in plywood" }, { name: "Side", count: 2, how: "sheet", material: "3/4 in plywood" }, { name: "Foot", count: 4, how: "printed" }]
  vi.stubGlobal("fetch", async (url: string) =>
    new Response(JSON.stringify(url.endsWith("/steps")
      ? { title: "Stool", steps, needs: { pieces, things: [{ name: "#8 × 2 in wood screw", count: 8, how: "bought" }] } }
      : { bed: [256, 256], arranger: null, pieces: [foot, foot, foot, foot], beside: [{ name: "#8 × 2 in wood screw", count: 8 }], colors: 1, price: null, plates: [{ pieces: [0, 1, 2, 3], colors: [null], glb_url: "/plate.glb" }] })))
})
afterEach(() => vi.unstubAllGlobals())

const print = (part: Part) =>
  render(<PrintView part={part} named={named} values={{}} building={false} printer={null} slice={null} sliceStatus={null} hardware={[]} savedHardware={null}
    save={async () => {}} slicer={null} onExport={async () => {}} onDesign={() => {}} />)

it("lists what to cut with its sizes, then the prints alone, then what to buy", async () => {
  print(stool(making))
  await screen.findByText("Foot")
  const card = screen.getByRole("complementary", { name: "Make" })
  expect(card).toHaveTextContent("Cut these3/4 in plywood, 17.9 mm thickTop400 × 250.5 mmSide ×2250 × 200 mmPrint theseFoot×4Sets")
  expect(card).toHaveTextContent("You’ll also need#8 × 2 in wood screw×8")
})

it("is still Print, with nothing new in it, when everything is printed", async () => {
  print(stool(undefined))
  await screen.findByText("Foot")
  expect(screen.getByRole("complementary", { name: "Print" })).not.toHaveTextContent(/cut|order|buy/i)
})

it("shows an ordered part by itself, with no bed and no print file", () => {
  const plate: Making = { printed: 0, rows: [{ how: "ordered", name: "Steel plate", count: 1, material: "mild steel", size: [80, 60], thick: 4 }] }
  render(<MakeView part={stool(plate)} making={plate} values={{}} building={false} hardware={[]} savedHardware={null} onExport={async () => {}} onDesign={() => {}} />)
  const card = screen.getByRole("complementary", { name: "Make" })
  expect(card).toHaveTextContent("Order thismild steel, 4 mm thickSteel plate80 × 60 mm")
  expect(within(card).getAllByRole("button").map((b) => b.textContent)).toEqual(["Download STEP"])
  expect(screen.getByTestId("viewer").dataset.glb).toContain("/stool.glb")
})

it("starts Assemble with what to get ready, and lists each piece under what it is made of", async () => {
  render(<AssembleView part={stool(making)} named={named} values={{}} building={false} hardware={[]} savedHardware={null} onInstructions={async () => {}} onDesign={() => {}} />)
  expect(await screen.findByRole("heading", { name: "Cut 3 panels" })).toBeInTheDocument()
  expect(screen.getByText("Before you start")).toBeInTheDocument()
  expect(screen.getByRole("complementary", { name: "What you need" })).toHaveTextContent("3/4 in plywoodTop×1Side×2PrintedFoot×4You’ll also need#8 × 2 in wood screw×8")
})

it("says a thickness once", () => {
  const row = { how: "sheet" as const, name: "Top", count: 1 }
  expect(stock({ ...row, material: "18 mm plywood", thick: 18 })).toBe("18 mm plywood")
  expect(stock({ ...row, material: "18 mm plywood", thick: 8 })).toBe("18 mm plywood, 8 mm thick")
  expect(stock({ ...row, material: "3/4 in plywood", thick: 17.9 })).toBe("3/4 in plywood, 17.9 mm thick")
})

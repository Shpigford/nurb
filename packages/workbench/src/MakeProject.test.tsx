import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { MadeRow, Part, PartBuild, Project } from "./api"
import { part, printer, project } from "./fixtures"
import { forgetPlans } from "./made"
import { forgetPlates } from "./MakeProject"
import PartView from "./PartView"
import { asText, firstOf, shopping } from "./shopping"

type Asked = { url: string; body: unknown }
let asked: Asked[] = []
let answers: Record<string, unknown> = {}

const plan = (sheets: number, material = "3/4 in plywood") => ({ plan: { unit: "in", saw: { name: "Circular saw", kind: "circular-saw", takes: null }, stocks: [], panels: [], sheets: Array.from({ length: sheets }, (_, n) => ({ number: n + 1, material })) } })
const row = (how: MadeRow["how"], name: string, count: number, material?: string): MadeRow => ({ how, name, count, material })
const PANELS = [row("sheet", "Side", 5, "3/4 in plywood"), row("bought", "#8 × 2 in flat head wood screw", 8)]
/** A design with these pieces, each in a build of its own. */
function design(name: string, rows: MadeRow[] | null, printed = 0, more: Partial<Part> = {}, build: Partial<PartBuild> = {}): Part {
  const plain = part(name, `/${name}.glb`)
  return { ...plain, ...more, build: { ...plain.build!, id: `build-${name}`, ...build, stats: { ...(rows ? { making: { printed, rows } } : {}), ...build.stats } } }
}
const sliced = (seconds: number, grams: number) => ({ default_slice: { kind: "slice", seconds, grams } as Part["default_slice"] })

beforeEach(() => {
  forgetPlans()
  forgetPlates()
  asked = []
  answers = {}
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  Element.prototype.scrollIntoView = () => {}
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    asked.push({ url, body: init?.body && JSON.parse(String(init.body)) })
    return answers[url] ? Response.json(answers[url]) : new Response("{}", { status: 404 })
  })
})
afterEach(() => vi.unstubAllGlobals())

const show = (parts: Part[], more: Partial<Parameters<typeof PartView>[0]> = {}, own: Partial<Project> = {}) => {
  const whole: Project = { ...project("shop", "Shop", parts), printer: printer("P1S", [256, 256, 256]), ...own }
  const props = { partName: null, onSelectPart: vi.fn(), onManagePrinters: vi.fn(), ...more, project: whole }
  return { ...render(<PartView {...props} />), props }
}
const panel = () => screen.getByRole("complementary", { name: "Make this project" })
const plans = () => asked.filter(({ url }) => /\/(sheets|laser|cnc|cutter|order)$/.test(url)).map(({ url }) => url)

it("says what each tool makes, from its checked plan, and opens Make there", async () => {
  answers["/api/parts/part-shelf/sheets"] = plan(2)
  answers["/api/parts/part-sign/laser"] = { plan: { unit: "in", stocks: [], pieces: [], sheets: [{ number: 1, material: "1/8 in birch plywood" }] } }
  const { props } = show([design("shelf", PANELS), design("sign", [row("laser", "Sign", 1, "1/8 in birch plywood")]), design("clip", null, 0, sliced(7200, 40))])
  expect(within(panel()).getByText("Cut 5 pieces")).toBeVisible()
  expect(await within(panel()).findByText("2 sheets")).toBeVisible()
  expect(within(panel()).getByText("Laser cut 1 piece")).toBeVisible()
  expect(within(panel()).getByText("Print 1 clip")).toBeVisible()
  expect(within(panel()).getByText("2 h 0 min")).toBeVisible()
  expect(within(panel()).getByText("40 g of filament")).toBeVisible()
  expect(within(panel()).getByText("Every file above")).toBeVisible()
  fireEvent.click(within(panel()).getByRole("button", { name: "Laser files" }))
  expect(props.onSelectPart).toHaveBeenCalledWith("sign")
})

it("has a menu when several designs share a tool, and says which are not ready", async () => {
  answers["/api/parts/part-shelf/sheets"] = plan(2)
  answers["/api/parts/part-stool/sheets"] = { unit: "in", saw: { name: null }, stocks: [], refused: ["A panel is longer than the sheet."] }
  const { props } = show([design("shelf", PANELS), design("stool", PANELS), design("crate", PANELS, 0, {}, { passed: false })])
  expect(within(panel()).getByText("Cut 15 pieces")).toBeVisible()
  expect(within(panel()).getByText("For 3 designs")).toBeVisible()
  await waitFor(() => expect(plans()).toHaveLength(2))
  fireEvent.click(within(panel()).getByRole("button", { name: "Cut lists" }))
  const menu = await screen.findByRole("menu")
  await waitFor(() => expect(within(menu).getAllByRole("menuitem").map((one) => one.textContent).sort()).toEqual(["CrateNeeds a fix", "Shelf2 sheets", "StoolNo cut list yet"]))
  fireEvent.click(within(menu).getByRole("menuitem", { name: /Shelf/ }))
  expect(props.onSelectPart).toHaveBeenCalledWith("shelf")
})

it("asks for no plan that would guess: not while it builds, after a failure, or for sizes nobody saved", () => {
  show([
    design("waits", PANELS, 0, {}, { checking: true }),
    design("old", PANELS, 0, {}, { stale: true }),
    design("broke", PANELS, 0, {}, { status: "error", error: "A side is too short." }),
    design("tried", PANELS, 0, { overrides: { wall: 9 } }),
    design("clip", null),
  ])
  expect(plans()).toEqual([])
})

it("keeps a plan it has, and asks again only for the design that changed", async () => {
  answers["/api/parts/part-shelf/sheets"] = plan(1)
  answers["/api/parts/part-stool/sheets"] = plan(1)
  const stool = design("stool", PANELS)
  const { rerender, props, unmount } = show([design("shelf", PANELS), stool])
  await waitFor(() => expect(plans()).toHaveLength(2))
  const changed = { ...props, project: { ...props.project, parts: [design("shelf", PANELS, 0, {}, { id: "newer" }), stool] } }
  rerender(<PartView {...changed} />)
  await waitFor(() => expect(plans()).toEqual(["/api/parts/part-shelf/sheets", "/api/parts/part-stool/sheets", "/api/parts/part-shelf/sheets"]))
  unmount()
  render(<PartView {...changed} />)
  expect(await within(panel()).findByText("For 2 designs")).toBeVisible()
  expect(plans()).toHaveLength(3)
})

it("adds up the same thing across designs and never counts a piece of an assembly again", () => {
  const M3 = { kind: "screw" as const, size: "M3", length: 8, head: "socket" as const, name: "M3 × 8 mm socket-head screw" }
  const cart = design("cart", [row("bought", "#8 x 2 in flat-head wood screw", 4), row("bought", "Wood glue", 1)], 1, { uses: ["foot"] }, { stats: { hardware: [{ ...M3, count: 4 }] } })
  const foot = design("foot", null, 0, { assembly: "cart" }, { stats: { hardware: [{ ...M3, count: 1 }] } })
  const box = design("box", null, 0, {}, { stats: { hardware: [{ ...M3, count: 2 }] } })
  const rows = shopping([design("shelf", PANELS), cart, box], [{ ...M3, count: 0 }])
  expect(rows.map(({ name, count, have }) => [name, count, have])).toEqual([["#8 × 2 in flat head wood screw", 12, false], ["Wood glue", 0, false], ["M3 × 8 mm socket-head screw", 6, true]])
  expect(asText(rows)).toBe("12 × #8 × 2 in flat head wood screw\nWood glue\n6 × M3 × 8 mm socket-head screw (you have these)")
  show([design("shelf", PANELS), cart, foot, box], {}, { hardware: [{ ...M3, count: 0 }] })
  const buy = within(panel()).getByRole("region", { name: "Buy" })
  expect(within(buy).getAllByRole("listitem").map((one) => one.textContent)).toEqual(["#8 × 2 in flat head wood screw×12", "Wood glue", "M3 × 8 mm socket-head screwYou have these"])
})

it("tells different sizes apart, and shows five of a long list with the glue among them", async () => {
  const names = ["#8 × 1 in wood screw", "#8 × 1-1/4 in wood screw", "#8 × 2 in wood screw", "#6 × 2 in wood screw", "1/4 in nut", "1/4 in washer", "3 in caster"]
  const rows = shopping([design("bench", [...names.map((name) => row("bought", name, 2)), row("bought", "Wood glue", 0)])], null)
  expect(rows).toHaveLength(8)
  expect(firstOf(rows).map((one) => one.name)).toEqual([...names.slice(0, 4), "Wood glue"])
  const copy = vi.fn(async () => {})
  show([design("bench", names.map((name) => row("bought", name, 2)))], { onCopyText: copy })
  const buy = within(panel()).getByRole("region", { name: "Buy" })
  expect(within(buy).getAllByRole("listitem")).toHaveLength(5)
  fireEvent.click(within(buy).getByRole("button", { name: "Show all 7" }))
  expect(within(buy).getAllByRole("listitem")).toHaveLength(7)
  fireEvent.click(within(buy).getByRole("button", { name: "Copy list" }))
  expect(copy).toHaveBeenCalledWith(names.map((name) => `2 × ${name}`).join("\n"))
  expect(await within(buy).findByText("Copied")).toBeVisible()
})

it("names a part that needs a fix before printing, and marks several in the cards", () => {
  const bad = (name: string) => design(name, null, 0, {}, { passed: false })
  const { props, unmount } = show([bad("phone_stand"), design("tray", null)])
  expect(within(panel()).getByText("needs a fix before printing")).toBeVisible()
  fireEvent.click(within(panel()).getByRole("button", { name: "Open part" }))
  expect(props.onSelectPart).toHaveBeenCalledWith("phone_stand")
  unmount()
  const { container } = show([bad("phone_stand"), design("tray", null), bad("cup")])
  expect(within(panel()).getByText("2 parts need a fix before printing")).toBeVisible()
  expect(container.querySelectorAll("[data-broken]")).toHaveLength(0)
  fireEvent.click(within(panel()).getByRole("button", { name: "Show them" }))
  expect(container.querySelectorAll("[data-broken]")).toHaveLength(2)
})

it("gives no print time without a slicer, and asks for a printer where there is none", () => {
  const { props, unmount } = show([design("clip", null), design("tray", null, 0, sliced(600, 5))])
  expect(within(panel()).getByText("Print 2 parts")).toBeVisible()
  expect(within(panel()).getByText("1 not sliced yet")).toBeVisible()
  unmount()
  const { unmount: gone } = show([design("clip", null)])
  expect(within(panel()).getByText("Not sliced yet, so no print time")).toBeVisible()
  gone()
  show([design("clip", null)], { onManagePrinters: props.onManagePrinters }, { printer: null })
  fireEvent.click(within(panel()).getByRole("button", { name: "Add a printer" }))
  expect(props.onManagePrinters).toHaveBeenCalled()
})

it("says what is not built yet, and is not there with nothing built or someone else's project", () => {
  const { unmount } = show([design("clip", null), { ...part("idea", ""), source: null, build: null }])
  expect(within(panel()).getByText("1 part isn’t built yet, so not counted here.")).toBeVisible()
  unmount()
  const { unmount: gone } = show([{ ...part("idea", ""), build: null }])
  expect(screen.queryByRole("complementary", { name: "Make this project" })).toBeNull()
  gone()
  show([design("clip", null)], {}, { needs_approval: true })
  expect(screen.queryByRole("complementary", { name: "Make this project" })).toBeNull()
})

it("counts the plates of a small project once, and leaves a big one until its plate is opened", async () => {
  const items = [{ on: true, count: 1, variant: null, too_big: false, error: null }]
  answers["/api/projects/shop/plate"] = { needed: 3, arranger: null, items }
  const { unmount } = show([design("clip", null, 0, sliced(3600, 20))])
  expect(await within(panel()).findByText("3 plates, 1 h 0 min", {}, { timeout: 3000 })).toBeVisible()
  unmount()
  asked = []
  show(Array.from({ length: 60 }, (_, n) => design(`clip_${n}`, null, 0, sliced(60, 1))))
  await new Promise((done) => setTimeout(done, 800))
  expect(asked.filter(({ url }) => url.endsWith("/plate"))).toEqual([])
})

it("counts everything for five when the plate has five of it, and sends somebody to the step for the circuit board", async () => {
  const rows: MadeRow[] = [
    { ...row("bought", "Circuit board, 60 × 46 mm", 1), board: true }, row("bought", "Raspberry Pi Pico H", 1), row("bought", "Female header, 1 × 20", 2),
    { ...row("bought", "Pin header, 1 × 40", 1), snap: [3, 3] }, row("bought", "Solder, 0.8 mm", 1), row("bought", "Soldering iron", 1),
  ]
  const plant = design("plant", rows, 2)
  const { rerender, props } = show([plant, design("other", null)])
  const buys = () => within(within(panel()).getByRole("region", { name: "Buy" })).getAllByRole("listitem").map((li) => li.textContent)
  expect(panel()).toHaveTextContent("Order the board60 × 46 mmAt least 3 come")
  expect(buys()).toEqual(["Raspberry Pi Pico H×1", "Female header, 1 × 20×2", "Pin header, 1 × 40Snap off 2 pieces of 3×1", "Solder, 0.8 mm×1", "Soldering iron×1"])
  const plate = (count: number) => ({ parts: { "part-plant": { count }, "part-other": { count } }, split: false }) as unknown as Project["plate"]
  rerender(<PartView {...props} project={{ ...props.project, plate: plate(5) }} />)
  expect(within(panel()).getByRole("heading", { name: "Make five of this project" })).toBeInTheDocument()
  expect(panel()).toHaveTextContent("Order 5 boards60 × 46 mm5 or 6, by company")
  // The pins of all five come from one strip, and one roll of solder is enough.
  expect(buys()).toEqual(["Raspberry Pi Pico H×5", "Female header, 1 × 20×10", "Pin header, 1 × 40Snap off 10 pieces of 3×1", "Solder, 0.8 mm×1", "Soldering iron×1"])
  rerender(<PartView {...props} project={{ ...props.project, plate: plate(7) }} />)
  expect(panel()).toHaveTextContent("Pin header, 1 × 40Snap off 14 pieces of 3×2")
  fireEvent.click(within(panel()).getByRole("button", { name: "How to order" }))
  expect(props.onSelectPart).toHaveBeenCalledWith("plant")
})

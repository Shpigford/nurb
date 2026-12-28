import { useState } from "react"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { MadeRow, Part } from "./api"
import { part } from "./fixtures"
import { forgetPlans } from "./made"
import ProjectExport from "./ProjectExport"
import { runWork, safeName, type Work } from "./projectFiles"

const design = (name: string, how: MadeRow["how"], more: Partial<Part> = {}, printed = 0): Part => {
  const plain = part(name, `/${name}.glb`)
  return { ...plain, ...more, build: { ...plain.build!, id: `run-${name}`, stats: { assembles: true, making: { printed, rows: [{ how, name: "Side", count: 2, material: "3/4 in plywood" }] } }, ...more.build } }
}
const shelf = design("shelf", "sheet", {}, 4)
const foot: Part = { ...part("foot", "/foot.glb"), assembly: "shelf" }
const sizes = { unit: "in", stocks: [] }
const plan = (n: number, saw = {}) => ({ plan: { ...sizes, ...saw, sheets: Array.from({ length: n }, (_, i) => ({ number: i + 1, material: "3/4 in plywood" })) } })
let answers: Record<string, unknown>
let sent: { url: string; body: Record<string, unknown> }[]
const write = vi.fn(async (_name: string, _blob: Blob, _folder?: string) => {})
const close = vi.fn()

beforeEach(() => {
  forgetPlans()
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  answers = { sheets: plan(1, { saw: { name: "Circular saw", kind: "circular-saw", takes: null }, panels: [{ drawing: true }] }), laser: plan(2, { laser: { name: "Glowforge", models: null } }), cnc: plan(1, { machine: { name: "Shapeoko", models: null } }), cutter: plan(1, { machine: { name: "Cricut", models: null } }) }
  sent = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    if (url === "/api/tools") return Response.json({ tools: [], materials: [], unit: "in" })
    if (url === "/api/projects/p/export" && !body) return Response.json({ printers: { h: { name: "H2C", profile: "h", nozzle: "0.4", nozzles: ["0.4"], bed: [300, 300, 300] } }, materials: ["pla"], defaults: { printer: "h", material: "pla", nozzle: "0.4" } })
    if (url.startsWith("/api/export-presets")) return Response.json({ available: true, processes: [], filaments: [] })
    const [, , , id, ...rest] = url.split("/")
    const route = rest.join("/")
    if (route in answers) return Response.json(answers[route])
    sent.push({ url, body })
    if (route === "sheets/pdf" && id === "part-broken") return Response.json({ error: "The saw is gone." }, { status: 409 })
    const filename = { "sheets/pdf": `${id} cut list.pdf`, instructions: `${id} instructions.pdf`, "laser/file": `${id}, birch, sheet ${body?.sheet}.svg`, "order/file": `${body?.name}, mild steel.dxf`, "own-board/save": `${id}-board-1.zip` }[route]
    return new Response("file", { headers: { "Content-Disposition": `attachment; filename="${filename}"` } })
  })
})
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks() })

const show = (parts: Part[]) => render(<ProjectExport id="p" folder="Den" parts={parts} includePieces={false} close={close} save={vi.fn()} plate={vi.fn()} choose={async () => ({ write, finish: async () => "Saved to Den" })} />)
const box = (name: string) => screen.findByRole("checkbox", { name })
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }))
const written = () => write.mock.calls.map(([name, , folder]) => `${folder}/${name}`)

it("saves every kind of file into a folder named for what it is for", async () => {
  show([shelf, foot])
  expect(await screen.findByText("2 pieces on 1 sheet, with drawings to drill from")).toBeVisible()
  expect(screen.getByText("4 parts, for H2C in PLA")).toBeVisible()
  expect(screen.getByText("All 2")).toBeVisible()
  expect(await box("3D files")).not.toBeChecked()
  expect(screen.queryByRole("button", { name: "Print plate" })).toBeNull()
  fireEvent.change(screen.getByLabelText("Paper for the cut list"), { target: { value: "a4" } })
  press("Save 3 files")
  await screen.findByText("Saved to Den")
  expect(written()).toEqual(["Cut with the saw/part-shelf cut list.pdf", "Print/Shelf.3mf", "Put together/part-shelf instructions.pdf"])
  expect(sent[0].body).toEqual({ values: {}, paper: "a4" })
  fireEvent.click(await box("3D files"))
  expect(screen.getByRole("button", { name: "Save 4 files" })).toBeEnabled()
})

it("says which design has no cutting file and why, and still saves the rest", async () => {
  const bad = design("rack", "sheet")
  bad.build = { ...bad.build!, passed: false, findings: [{ rule: "panels_meet", severity: "fail", message: "Side and Top don't meet" }] }
  const loose = design("crate", "sheet", { overrides: { wall: 3 } })
  show([shelf, bad, loose])
  await screen.findByText(/on 1 sheet/)
  const row = within(screen.getByRole("region", { name: "Cut lists" }))
  expect(row.getByText("No cut list for Rack. Side and Top don’t meet.")).toBeVisible()
  expect(row.getByText(/Crate has sizes you haven’t saved/)).toBeVisible()
  press(/^Save/)
  await screen.findByText("Saved to Den")
  // Asking for a design at other sizes than it shows would build it again.
  expect(sent.some(({ url }) => url.includes("part-crate/") || url.includes("part-rack/sheets"))).toBe(false)
  expect(written()).toContain("Cut with the saw/part-shelf cut list.pdf")
})

it("doesn't wait for a design whose last change did not build", async () => {
  const tray = design("tray", "cnc")
  // The engine calls the shape before the change stale, and keeps it on screen.
  tray.build = { ...tray.build!, status: "error", passed: false, stale: true, error: "The tray is thinner than its pocket." }
  show([shelf, tray])
  await screen.findByText(/on 1 sheet/)
  expect(screen.getByText("No CNC file for Tray. The tray is thinner than its pocket.")).toBeVisible()
  expect(screen.getByRole("checkbox", { name: "CNC files" })).toBeDisabled()
  expect(screen.getByText("No steps for Tray. The tray is thinner than its pocket.")).toBeVisible()
  expect(screen.getByRole("button", { name: "Save 3 files" })).toBeEnabled()
})

it("lists a file that failed while saving, by name, after the rest is saved", async () => {
  show([design("broken", "sheet"), shelf])
  await screen.findByText(/for 2 designs/)
  press(/^Save/)
  await waitFor(() => expect(screen.getByText(/Broken cut list · The saw is gone\./)).toHaveTextContent("Saved to Den Not saved: Broken cut list"))
  expect(written()).toContain("Cut with the saw/part-shelf cut list.pdf")
})

it("waits for a plan, unless its row is left out", async () => {
  let answer = (_: unknown) => {}
  const real = globalThis.fetch
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => (url.endsWith("/sheets") ? new Promise((done) => { answer = (body) => done(Response.json(body)) }) : real(url, init)))
  show([shelf])
  expect(await screen.findByText("Working out Shelf…")).toBeVisible()
  expect(screen.getByRole("button", { name: /^Save/ })).toBeDisabled()
  fireEvent.click(await box("Cut list"))
  expect(screen.getByRole("button", { name: "Save 2 files" })).toBeEnabled()
  fireEvent.click(await box("Cut list"))
  answer(answers.sheets)
  await waitFor(() => expect(screen.getByRole("button", { name: "Save 3 files" })).toBeEnabled())
})

it("gives a file for each sheet, and no print file where nothing prints", async () => {
  show([design("coasters", "laser")])
  expect(await screen.findByText("2 pieces on 2 sheets")).toBeVisible()
  expect(screen.queryByRole("checkbox", { name: "Print files" })).toBeNull()
  press("Save 3 files")
  await screen.findByText("Saved to Den")
  expect(sent.filter(({ url }) => url.endsWith("laser/file")).map(({ body }) => body.sheet)).toEqual([1, 2])
})

it.each([
  ["laser", "Laser files", "laser", { laser: { name: null, models: ["Glowforge"] } }],
  ["cnc", "CNC files", "CNC machine", { machine: { name: null, models: ["Shapeoko"] } }],
  ["cutter", "Cricut files", "cutting machine", { machine: { name: null, models: ["Cricut Joy"] } }],
] as const)("gives no file for the %s while nurb doesn't know the machine, as Make does", async (way, name, machine, sizes) => {
  answers[way] = plan(2, sizes)
  show([design("coasters", way), design("signs", way), shelf])
  // Once, however many designs wait for it.
  expect(await screen.findByText(`nurb doesn’t know your ${machine} yet, so there’s no file. Pick it in Make.`)).toBeVisible()
  await screen.findByText(/on 1 sheet/)
  expect(await box(name)).toBeDisabled()
  press(/^Save/)
  await screen.findByText("Saved to Den")
  expect(sent.some(({ url }) => url.endsWith(`${way}/file`))).toBe(false)
  expect(written()).toContain("Cut with the saw/part-shelf cut list.pdf")
})

it("says whose an ordered piece is when two designs name theirs the same", async () => {
  answers.order = { unit: "in", pieces: [{ name: "Vise plate", count: 1, material: "mild steel" }, { name: "Arm", count: 1, material: "mild steel", refused: "Arm isn't flat." }] }
  show([design("bench", "ordered"), design("cart", "ordered")])
  await waitFor(() => expect(screen.getAllByText("Bench: Arm isn’t flat.")).toHaveLength(1))
  await waitFor(() => expect(screen.getByRole("button", { name: "Save 4 files" })).toBeEnabled())
  press("Save 4 files")
  await screen.findByText("Saved to Den")
  expect(written().slice(0, 2)).toEqual(["Order/Bench, Vise plate, mild steel.dxf", "Order/Cart, Vise plate, mild steel.dxf"])
})

it("picks parts and print settings as steps, which Escape leaves before it closes", async () => {
  show([shelf, design("coasters", "laser")])
  await screen.findByText(/on 2 sheets/)
  press("Choose parts")
  expect(screen.getByRole("button", { name: "Back" })).toHaveFocus()
  fireEvent.click(screen.getByRole("checkbox", { name: "Coasters" }))
  fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }))
  expect(close).not.toHaveBeenCalled()
  expect(screen.getByRole("button", { name: "Choose parts" })).toHaveFocus()
  expect(screen.getByText("1 of 2")).toBeVisible()
  expect(screen.queryByRole("checkbox", { name: "Laser files" })).toBeNull()
  press("Print settings")
  fireEvent.change(screen.getByLabelText("Walls"), { target: { value: 5 } })
  press("Done")
  press(/^Save/)
  await screen.findByText("Saved to Den")
  expect(sent.find(({ body }) => body.format === "3mf")?.body.settings).toMatchObject({ walls: 5 })
  fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }))
  expect(close).toHaveBeenCalledOnce()
})

it("gives the focus back to the button that opened it", async () => {
  function Page() {
    const [open, setOpen] = useState(false)
    return <><button onClick={() => setOpen(true)}>Export</button>{open ? <ProjectExport id="p" folder="Den" parts={[shelf]} includePieces={false} close={() => setOpen(false)} save={vi.fn()} plate={vi.fn()} /> : null}</>
  }
  render(<Page />)
  screen.getByRole("button", { name: "Export" }).focus()
  press("Export")
  await box("Cut list")
  press("Close")
  expect(screen.getByRole("button", { name: "Export" })).toHaveFocus()
})

it("never lets one file take the place of another", async () => {
  const work = (design: string, filename: string): Work => ({ name: design, folder: "Order", design, history: {}, make: async () => ({ blob: new Blob(), filename }) })
  await runWork([work("Bench", "Plate.dxf"), work("Cart", "plate.dxf"), work("Cart", "PLATE.dxf")], { write, finish: async () => "" }, new AbortController().signal, () => {}, () => {}, true)
  expect(written()).toEqual(["Order/Plate.dxf", "Order/Cart, plate.dxf", "Order/Cart, PLATE 2.dxf"])
  expect(safeName("A/B: 3\" shelf cut list.pdf")).toBe("A-B- 3- shelf cut list.pdf")
  const long = safeName(`${"é".repeat(300)} cut list.pdf`)
  expect(new TextEncoder().encode(long).length).toBeLessThanOrEqual(220)
  expect(long.endsWith(" cut list.pdf")).toBe(true)
})

it("numbers the files of two designs with one name", async () => {
  const write = vi.fn(async () => {})
  const job = () => ({ name: "Birdhouse cut list", folder: "Cut with the saw", design: "Birdhouse", history: {}, make: async () => ({ blob: new Blob(["x"]), filename: "Birdhouse cut list.pdf" }) })
  await runWork([job(), job()], { write, finish: async () => "" }, new AbortController().signal, () => {}, () => {}, true)
  expect(write.mock.calls.map((call) => (call as unknown[])[0])).toEqual(["Birdhouse cut list.pdf", "Birdhouse cut list 2.pdf"])
})

it("saves the ZIP of a circuit board beside the prints", async () => {
  const plant = design("plant", "bought", {}, 2)
  plant.build!.stats.making = { printed: 2, rows: [{ how: "bought", name: "Circuit board, 60 × 46 mm", count: 1, board: true }] }
  show([plant])
  expect(await box("Circuit board")).toBeChecked()
  press("Save 3 files")
  await screen.findByText("Saved to Den")
  expect(written()).toContain("Order/part-plant-board-1.zip")
})

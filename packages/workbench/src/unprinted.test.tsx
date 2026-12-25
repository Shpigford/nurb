import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { makingOf, nothingPrints, type Part } from "./api"
import { partCard } from "./cards"
import { part, project } from "./fixtures"
import PartView from "./PartView"

const made = (name: string, printed: number | null, more: Partial<Part> = {}): Part => {
  const plain = part(name, `/${name}.glb?run=b1`)
  const making = printed === null ? undefined : { printed, rows: [{ how: "sheet" as const, name: "Side", letter: "A", count: 2, material: "3/4 in plywood" }] }
  return { ...plain, can_compare_print: true, ...more, build: { ...plain.build!, passed: false, findings: [{ rule: "panels_meet", severity: "fail", message: "Side and Top don't meet", where: null }], stats: { bbox: [762, 203.2, 330.2], making } } as Part["build"] }
}
const shelf = made("shelf", 0, { unit: "in" })
const rack = made("rack", 0, { unit: "in" })
const clip = made("clip", null)
const cart = made("cart", 2)

const size = () => screen.getByRole("group", { name: "Size of the part" }).textContent

const requests: { format: string }[] = []

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  requests.length = 0
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.endsWith("/history")) return Response.json({ revisions: [] })
    if (url !== "/api/projects/shop/export") return new Response("{}", { status: 404 })
    if (!init?.method) return Response.json({ defaults: { printer: "", material: "pla", nozzle: "0.4" }, materials: ["pla"], printers: {}, proposal: null })
    requests.push(JSON.parse(String(init.body)))
    return new Response("model")
  })
})
afterEach(() => vi.unstubAllGlobals())

const show = (parts: Part[], partName: string | null = null) =>
  render(<PartView project={project("shop", "Shop", parts)} partName={partName} onPointAt={() => {}} onSelectPart={() => {}} onNewPart={() => {}} onSaveFile={async () => "Saved"} />)

it("knows a project with nothing to print from one that has a print, or might", () => {
  expect(makingOf(shelf)?.printed).toBe(0)
  expect(nothingPrints([shelf, rack])).toBe(true)
  // A description with no design yet says nothing either way.
  expect(nothingPrints([shelf, { ...clip, source: null, build: null }])).toBe(true)
  expect(nothingPrints([shelf, { ...clip, archived: true }])).toBe(true)
  for (const other of [clip, cart, { ...rack, build: null }]) expect(nothingPrints([shelf, other])).toBe(false)
  expect(nothingPrints([])).toBe(false)
})

it("offers no print plate or print file when nothing is printed", async () => {
  show([shelf, rack])
  expect(screen.queryByRole("button", { name: "Print plate" })).toBeNull()
  expect(screen.queryByText(/still prints on its own/)).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "Export" }))
  const dialog = within(await screen.findByRole("dialog", { name: "Export project" }))
  const solid = await dialog.findByRole("checkbox", { name: "3D files" })
  expect(dialog.queryByText(/print/i)).toBeNull()
  // The check that failed keeps the cut lists away, and says so.
  expect(dialog.getByText("No cut list for Shelf. Side and Top don’t meet.")).toBeVisible()
  fireEvent.click(solid)
  fireEvent.click(dialog.getByRole("button", { name: "Save 2 files" }))
  await waitFor(() => expect(requests.map((r) => r.format)).toEqual(["step", "step"]))
})

it.each([[[shelf, clip]], [[cart, rack]]])("keeps them in a project with a print", async (parts) => {
  show(parts)
  expect(screen.getByRole("button", { name: "Print plate" })).toBeVisible()
  expect(screen.getByText(/still prints on its own/)).toBeVisible()
  fireEvent.click(screen.getByRole("button", { name: "Export" }))
  expect(await screen.findByLabelText("Kind of print file")).toHaveValue("3mf")
  expect(screen.getByRole("checkbox", { name: "Print files" })).toBeChecked()
})

it("speaks of making and not of printing on the part's own page", () => {
  show([shelf, rack], "shelf")
  expect(screen.queryByText("Print plate")).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: /History/ }))
  expect(screen.getByRole("dialog", { name: "Part history" })).toBeVisible()
  expect(screen.queryByText("Compare a print")).toBeNull()
  expect(size()).toBe("30×8×13in")
  cleanup()
  show([cart, rack], "cart")
  expect(screen.getByText("Print plate")).toBeVisible()
  fireEvent.click(screen.getByRole("button", { name: /History/ }))
  expect(screen.getByText("Compare a print")).toBeVisible()
  expect(size()).toBe("762×203.2×330.2mm")
})

it("goes by the open part in a project that also has prints", () => {
  // Folded, the settings say only that there is a problem.
  vi.stubGlobal("localStorage", { getItem: (key: string) => (key === "nurb.part-settings-open" ? "true" : null), setItem: () => {} })
  show([shelf, clip], "shelf")
  expect(screen.getByText("Print plate")).toBeVisible()
  expect(screen.getByText("Fix before you make it")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: /History/ }))
  expect(screen.queryByText("Compare a print")).toBeNull()
  cleanup()
  show([shelf, clip], "clip")
  expect(screen.getByText("Fix before printing")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: /History/ }))
  expect(screen.getByText("Compare a print")).toBeVisible()
})

it("has nothing to press before there is a part to make, and then the right words", () => {
  const failed: Part = { ...shelf, build: { ...shelf.build!, status: "error", error: "A side is too short.", glb_url: null, shown_revision: null, findings: [], stats: {} } }
  for (const part of [failed, { ...shelf, build: null }]) {
    show([part], "shelf")
    expect(screen.queryByRole("button", { name: /^(Print this part|Make this)$/ })).toBeNull()
    cleanup()
  }
  show([shelf], "shelf")
  expect(screen.getByRole("button", { name: "Make this" })).toBeEnabled()
  cleanup()
  show([clip], "clip")
  expect(screen.getByRole("button", { name: "Print this part" })).toBeEnabled()
})

it("says the whole size in inches when only some of it is printed, and a print's in mm", () => {
  show([{ ...cart, unit: "in" }, clip], "cart")
  expect(size()).toBe("30×8×13in")
  cleanup()
  // An older revision that was only a print, under a design that is in inches now.
  show([{ ...clip, unit: "in" }], "clip")
  expect(size()).toBe("762×203.2×330.2mm")
})

it("carries inches to a card only when the engine says so", () => {
  expect(partCard(shelf).unit).toBe("in")
  expect(partCard(clip).unit).toBeUndefined()
})

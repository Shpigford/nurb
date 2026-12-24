import userEvent from "@testing-library/user-event"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { part, project } from "./fixtures"
import PartView from "./PartView"
import { fileStem, filesFor, runExport } from "./projectFiles"
import type { ExportOptions, ProjectFile } from "./api"

const bin = { ...part("bin", "/bin"), variants: [{ name: "Large", values: { size: 80 }, dropped: [] }] }
const lid = part("lid", "/lid")
const handle = { ...part("handle", "/handle"), assembly: "lid" }
const home = project("storage", "Storage", [bin, lid, handle])
const settings = { printer: "x", material: "pla", nozzle: "0.4" }
const options: ExportOptions = {
  defaults: settings, materials: ["pla", "petg"],
  printers: {
    x: { name: "X1C", profile: "bambu_x1c", nozzle: "0.4", nozzles: ["0.4"], bed: [256, 256, 256] },
    h: { name: "H2C", profile: "bambu_h2c", nozzle: "0.4", nozzles: ["0.4"], bed: [330, 320, 325] },
  },
  proposal: {
    summary: "Stronger bins", settings: { ...settings, walls: 4 }, overrides: { bin: { printer: "h", walls: 6 } },
    revisions: { bin: "r1", lid: "r1", handle: "r1" },
  },
}
const requests: ProjectFile[] = []
const write = vi.fn()
const finish = vi.fn(async () => "Saved")
const choose = vi.fn(async () => ({ write, finish }))
const ask = vi.fn()
const suggest = vi.fn<(input: unknown) => Promise<unknown>>()
const inline = { ...options.proposal!, summary: "Switched to PETG", settings: { ...settings, material: "petg", walls: 5 }, overrides: {} }
const click = (label: string) => fireEvent.click(screen.getByRole("button", { name: label }))

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  requests.length = 0
  suggest.mockReset().mockResolvedValue(inline)
  const storage = new Map()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value),
  })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.startsWith("/api/export-presets")) return Response.json({ available: true, processes: [], filaments: [] })
    if (url === "/api/projects/storage/export/check") {
      const reply = JSON.parse(String(init?.body))
      if (!reply.settings) return Response.json({ error: "Invalid print settings." }, { status: 400 })
      return Response.json(reply)
    }
    if (url !== "/api/projects/storage/export") return new Response("{}", { status: 404 })
    if (!init?.method) return Response.json(options)
    const file = JSON.parse(String(init.body))
    if (file.estimate) return Response.json({ seconds: 300, grams: 10 })
    requests.push(file)
    return new Response("model")
  })
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

async function open() {
  render(<PartView dragRegion project={home} partName={null} onPointAt={ask} onSuggestExportSettings={suggest} onChooseExportFolder={choose} onSelectPart={() => {}} />)
  click("Export")
  await screen.findByLabelText("Describe print settings")
}

it("lets the desktop drag from the backdrop and title without making the form draggable", async () => {
  await open()
  const dialog = screen.getByRole("dialog")
  expect(dialog).toHaveAttribute("data-tauri-drag-region", "true")
  expect(dialog.querySelector("header")).toHaveAttribute("data-tauri-drag-region", "deep")
  expect(screen.getByLabelText("Describe print settings").closest('[data-tauri-drag-region="deep"]')).toBeNull()
  click("Close")
  expect(screen.queryByRole("dialog")).toBeNull()
})

it("exports the reviewed machines and variants once each without changing the plate", async () => {
  await open()
  click("Use chat suggestion · Stronger bins")
  fireEvent.click(screen.getByLabelText("Include saved variants"))
  click("Export 3 files")
  await screen.findByText("Saved")
  expect(choose).toHaveBeenCalledTimes(1)
  expect(requests.map(f => [f.parts[0].id, f.parts[0].variant, f.settings?.walls])).toEqual([
    ["part-bin", undefined, 6], ["part-bin", "Large", 6], ["part-lid", undefined, 4],
  ])
  expect(write.mock.calls.map(([name, , printer]) => [name, printer])).toEqual([
    ["Bin.3mf", "H2C"], ["Bin - Large.3mf", "H2C"], ["Lid.3mf", "X1C"],
  ])
  fireEvent.click(screen.getByLabelText("Only new or changed since last export"))
  expect(screen.getByText("No matching parts.")).toBeTruthy()
  fireEvent.click(screen.getByLabelText("Include assembly pieces separately"))
  expect(screen.getByRole("button", { name: "Export 1 file" })).toBeTruthy()
})

it("applies inline with Enter, leaves the sidebar closed and undoes to the previous manual settings", async () => {
  await open()
  expect(screen.getByLabelText("Describe print settings")).toHaveFocus()
  click("Estimate")
  await screen.findByText(/10 min · 20 g/)
  fireEvent.change(screen.getByLabelText("Walls"), { target: { value: 5 } })
  expect(screen.queryByText(/10 min · 20 g/)).toBeNull()
  const input = screen.getByLabelText("Describe print settings")
  await userEvent.type(input, "Use PETG{Enter}")
  await screen.findByText("Switched to PETG")
  expect(suggest).toHaveBeenCalledWith(expect.objectContaining({ request: "Use PETG", settings: { ...settings, walls: 5 } }))
  expect(screen.getByLabelText("Material")).toHaveValue("petg")
  expect(screen.getByRole("dialog")).toBeVisible()
  expect(ask).not.toHaveBeenCalled()
  expect(choose).not.toHaveBeenCalled()
  click("Undo")
  expect(screen.getByLabelText("Material")).toHaveValue("pla")
  expect(screen.getByLabelText("Walls")).toHaveValue(5)
})

it("prevents exporting or estimating with an unapplied description", async () => {
  await open()
  fireEvent.click(screen.getByRole("checkbox", { name: "Lid" }))
  const input = screen.getByLabelText("Describe print settings")
  await userEvent.type(input, "Set walls to 3")
  await userEvent.click(screen.getByRole("button", { name: "Export 1 file" }))
  expect(choose).not.toHaveBeenCalled()
  expect(screen.getByRole("button", { name: "Estimate" })).toBeDisabled()
  fireEvent.change(input, { target: { value: " " } })
  expect(screen.getByRole("button", { name: "Export 1 file" })).toBeEnabled()
})

it("restores the applied wall count when reopening a successfully exported project", async () => {
  await open()
  fireEvent.click(screen.getByRole("checkbox", { name: "Lid" }))
  suggest.mockResolvedValueOnce({ ...inline, settings: { ...settings, walls: 3 }, summary: "Three walls" })
  await userEvent.type(screen.getByLabelText("Describe print settings"), "Set walls to 3")
  click("Apply")
  await screen.findByText("Three walls")
  click("Export 1 file")
  await screen.findByText("Saved")
  expect(requests[0].settings?.walls).toBe(3)
  click("Close")
  click("Export")
  expect(await screen.findByLabelText("Walls")).toHaveValue(3)
})

it("keeps the last successful setup after a partial export without changing printer defaults", async () => {
  await open()
  click("Use chat suggestion · Stronger bins")
  click("Export 2 files")
  await screen.findByText("Saved")
  fireEvent.change(screen.getByLabelText("Walls"), { target: { value: 8 } })
  write.mockRejectedValueOnce(new Error("Disk full"))
  click("Export 2 files")
  await screen.findByText(/Disk full/)
  click("Close")
  click("Export")
  expect(await screen.findByLabelText("Walls")).toHaveValue(4)
  click("Settings for Bin")
  expect(screen.getByLabelText("Walls")).toHaveValue(6)
  expect(localStorage.getItem("nurb.export.printer.x")).toBeFalsy()
})

it("keeps invalid and cancelled answers out of the export", async () => {
  await open()
  suggest.mockResolvedValueOnce({})
  const input = screen.getByLabelText("Describe print settings")
  fireEvent.change(input, { target: { value: "Use PETG" } })
  click("Apply")
  await screen.findByText("Invalid print settings.")
  expect(input).toHaveValue("Use PETG")
  let resolve!: (proposal: unknown) => void
  suggest.mockReturnValueOnce(new Promise(done => { resolve = done }))
  click("Apply")
  const label = screen.getByText("Adjusting settings…")
  expect(label).toBeVisible()
  expect(label).toHaveClass("export-shimmer")
  expect(label.closest('[role="status"]')?.querySelectorAll(".export-pixel")).toHaveLength(9)
  expect(screen.getByRole("button", { name: "Export 2 files" })).toBeDisabled()
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }))
  expect(screen.queryByText("Adjusting settings…")).toBeNull()
  expect(suggest).toHaveBeenCalledTimes(2)
  resolve(inline)
  await Promise.resolve()
  expect(screen.getByLabelText("Material")).toHaveValue("pla")
  expect(screen.getByRole("button", { name: "Export 2 files" })).toBeDisabled()
  await userEvent.clear(input)
  expect(screen.getByRole("button", { name: "Export 2 files" })).toBeEnabled()
})

it("applies per-part replies to the selected files only", async () => {
  await open()
  fireEvent.click(screen.getByRole("checkbox", { name: "Lid" }))
  suggest.mockResolvedValueOnce({ ...inline, overrides: { lid: { walls: 8 } } })
  fireEvent.change(screen.getByLabelText("Describe print settings"), { target: { value: "Heavy bins" } })
  click("Apply")
  await screen.findByText(/outside the selection/)
  expect(screen.getByLabelText("Material")).toHaveValue("pla")
  suggest.mockResolvedValueOnce(options.proposal)
  click("Apply")
  await screen.findByText("Stronger bins")
  click("Export 1 file")
  await screen.findByText("Saved")
  expect(requests[0].settings).toMatchObject({ printer: "h", walls: 6 })
  expect(requests[0].parts.map(p => p.id)).toEqual(["part-bin"])
})

it("combines the selection only when requested and respects cancellation", async () => {
  await open()
  fireEvent.change(screen.getByLabelText("File grouping"), { target: { value: "one" } })
  click("Export 1 file")
  await waitFor(() => expect(finish).toHaveBeenCalledOnce())
  expect(requests).toHaveLength(1)
  expect(requests[0].parts).toHaveLength(2)
  const signal = new AbortController()
  signal.abort()
  await runExport(home.id, [], { write, finish }, signal.signal, vi.fn(), vi.fn(), true)
  expect(finish).toHaveBeenCalledOnce()
})

it("keeps names portable and only remembers successful files after a partial failure", async () => {
  expect(fileStem("../CON")).toBe("_CON")
  const jobs = filesFor([bin, { ...lid, title: "bin" }].map(part => ({ part, stamp: "rev" })), "step", false, "Storage", {})
  expect(jobs.map(j => j.name)).toEqual(["Bin.step", "bin 2.step"])
  write.mockRejectedValueOnce(new Error("Disk full"))
  const remember = vi.fn()
  const result = await runExport(home.id, jobs, { write, finish }, new AbortController().signal, vi.fn(), remember, true)
  expect(result).toContain("Bin.step · Disk full")
  expect(remember).toHaveBeenCalledExactlyOnceWith(jobs[1].history)
})

it("remembers advanced settings per printer and keeps a part's return to automatic after reopening", async () => {
  await open()
  const select = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
  fireEvent.click(await screen.findByText("Advanced"))
  expect(screen.getByLabelText("Support regions")).toBeDisabled()
  select("Supports", "true")
  select("Support regions", "critical")
  select("Brim", "none")
  select("Seam position", "back")
  select("Wall generator", "arachne")
  expect(screen.getByText(/corners may lift/)).toBeVisible()
  click("Remember for X1C")
  select("Printer", "h")
  expect(await screen.findByLabelText("Brim")).toHaveValue("preset")
  select("Printer", "x")
  expect(await screen.findByLabelText("Brim")).toHaveValue("none")
  click("Settings for Bin")
  fireEvent.click(await screen.findByText("Advanced"))
  select("Brim", "preset")
  select("Supports", "false")
  click("Export 2 files")
  await screen.findByText("Saved")
  expect(requests[0].settings).toMatchObject({ brim: "preset", supports: false })
  expect(requests[0].settings).not.toHaveProperty("support_regions")
  expect(requests[1].settings).toMatchObject({
    brim: "none", seam: "back", wall_generator: "arachne", supports: true, support_regions: "critical",
  })
  click("Close")
  click("Export")
  fireEvent.click(await screen.findByRole("button", { name: "Settings for Bin" }))
  expect(await screen.findByLabelText("Brim")).toHaveValue("preset")
  expect(screen.getByLabelText("Support regions")).toBeDisabled()
})

it("uses advanced choices from typed requests for a combined file", async () => {
  await open()
  const advanced = { ...settings, brim: "none", seam: "back", wall_generator: "arachne", supports: true, support_regions: "critical" }
  suggest.mockResolvedValueOnce({ ...inline, settings: advanced, summary: "Back seam and tree supports" })
  fireEvent.change(screen.getByLabelText("File grouping"), { target: { value: "one" } })
  await userEvent.type(screen.getByLabelText("Describe print settings"), "Use Arachne and a back seam{Enter}")
  await screen.findByText("Back seam and tree supports")
  expect(screen.getByLabelText("Seam position")).toHaveValue("back")
  click("Export 1 file")
  await screen.findByText("Saved")
  expect(requests[0].settings).toEqual(advanced)
})

it("says what to pick when there is no slicer to add the print settings", async () => {
  await open()
  const real = globalThis.fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (init?.method && url.endsWith("/export")
    ? Response.json({ error: "geometry only: no slicer found that can write these print settings" }, { status: 400 }) : real(url, init)))
  fireEvent.click(screen.getByRole("button", { name: /^Export \d/ }))
  expect((await screen.findAllByText(/No slicer on this computer can add the print settings\. Pick STL, or “Geometry only” under Printer\./))[0]).toBeVisible()
  expect(screen.queryByText(/geometry only: no slicer/)).toBeNull()
})

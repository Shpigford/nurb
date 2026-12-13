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
const click = (label: string) => fireEvent.click(screen.getByRole("button", { name: label }))

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  requests.length = 0
  const storage = new Map()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value),
  })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.startsWith("/api/export-presets")) return Response.json({ processes: [], filaments: [] })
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
  render(<PartView project={home} partName={null} onPointAt={ask} onChooseExportFolder={choose} onSelectPart={() => {}} />)
  click("Export")
  await screen.findByText("Stronger bins")
}

it("exports the reviewed machines and variants once each without changing the plate", async () => {
  await open()
  click("Review on individual files")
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

it("invalidates estimates when settings change and asks in project chat without submitting an export", async () => {
  await open()
  click("Estimate")
  await screen.findByText(/10 min · 20 g/)
  fireEvent.change(screen.getByLabelText("Walls"), { target: { value: 5 } })
  expect(screen.queryByText(/10 min · 20 g/)).toBeNull()
  const input = screen.getByLabelText("Describe print settings")
  fireEvent.change(input, { target: { value: "Use PETG" } })
  fireEvent.keyDown(input, { key: "Enter" })
  expect(ask).toHaveBeenCalledWith(expect.stringContaining("Use PETG"))
  expect(choose).not.toHaveBeenCalled()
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

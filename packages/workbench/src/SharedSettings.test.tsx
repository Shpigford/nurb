import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { SharedSettings } from "./SharedSettings"
import type { ProjectSystem } from "./api"

const system: ProjectSystem = {
  version: "one", measurements: [], repeats: [],
  files: ["rail", "lip"].map(name => ({
    name, used_by: ["bin", "tray"], pieces: [],
    settings: [{ name: "WIDTH", kind: "float", value: 20, note: "Slide fit" }],
  })),
}
afterEach(() => vi.unstubAllGlobals())

it("checks one batch, keeps edits on refusal and rejects a stale draft", async () => {
  const fetch = vi.fn(async () => Response.json({ error: "Small bin is too wide" }, { status: 409 }))
  vi.stubGlobal("fetch", fetch)
  const settled = vi.fn()
  const view = (data: ProjectSystem) => <SharedSettings projectId="bins" system={data} settled={settled} />
  const { rerender } = render(view(system))
  for (const input of screen.getAllByRole("textbox")) {
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: "22" } })
    fireEvent.blur(input)
  }
  const apply = screen.getByText("Apply to 2 parts")
  fireEvent.click(apply)
  expect(await screen.findByRole("alert")).toHaveTextContent("Small bin is too wide")
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(fetch).toHaveBeenCalledWith("/api/projects/bins/settings", expect.objectContaining({
    body: JSON.stringify({ version: "one", changes: ["rail", "lip"].map(file => ({ file, name: "WIDTH", value: 22 })) }),
  }))
  rerender(view({ ...system, version: "two" }))
  expect(apply.closest("button")).toBeDisabled()
  fireEvent.click(screen.getByText("Reset"))
  expect(screen.queryByText("Apply to 2 parts")).toBeNull()
  expect(settled).not.toHaveBeenCalled()
})

it("undo uses the accepted group and the current project version", async () => {
  const fetch = vi.fn(async () => Response.json(system))
  vi.stubGlobal("fetch", fetch)
  const settled = vi.fn()
  const undo = { id: "group", count: 2, changes: [
    { file: "rail", name: "WIDTH", before: 18, value: 20 },
    { file: "lip", name: "WIDTH", before: 15, value: 20 },
  ] }
  const { rerender } = render(<SharedSettings projectId="bins" system={{ ...system, undo }} settled={settled} />)
  expect(screen.getByRole("status")).toHaveTextContent("Rail · Width 18 → 20 mm · Lip · Width 15 → 20 mm. Checked 2 parts.")
  fireEvent.click(screen.getByText("Undo"))
  await waitFor(() => expect(settled).toHaveBeenCalledWith(system))
  rerender(<SharedSettings projectId="bins" system={system} settled={settled} />)
  expect(screen.getByRole("status")).toHaveTextContent("Rail · Width back to 18 mm · Lip · Width back to 15 mm.")
  expect(fetch).toHaveBeenCalledWith("/api/projects/bins/settings", expect.objectContaining({
    body: JSON.stringify({ version: "one", undo: "group" }),
  }))
})

it("steps a fit by hundredths, allows exact entry and identifies the refused control", async () => {
  const blocker = { part: "Small bin", reason: "Item depth 6.0 leaves no material." }
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "Build failed", blocker }, { status: 409 })))
  const files: ProjectSystem["files"] = [{ ...system.files[0], settings: [
    { name: "CLEARANCE", kind: "float", value: 0.2, note: "Sliding fit" },
    { name: "COUNT", kind: "int", value: 3, note: "Number of hooks" },
  ] }]
  render(<SharedSettings projectId="bins" system={{ ...system, files }} settled={vi.fn()} />)
  expect(screen.queryByRole("slider")).toBeNull()
  const fit = screen.getByLabelText("clearance value")
  const count = screen.getByLabelText("count value")
  fireEvent.keyDown(fit, { key: "ArrowUp" })
  expect(fit).toHaveValue("0.21")
  fireEvent.keyDown(fit, { key: "ArrowDown" })
  expect(screen.queryByText(/^saved$/i)).toBeNull()
  expect(screen.getAllByText(/Both parts/)).toHaveLength(1)
  fireEvent.change(fit, { target: { value: "2" } })
  fireEvent.blur(fit)
  fireEvent.click(screen.getByText("Apply to 2 parts"))
  const alert = await screen.findByRole("alert")
  expect(alert).toHaveTextContent("Clearance 2 mm failed for Small bin. Nothing saved.")
  expect(alert).toHaveTextContent("Item depth 6.0 leaves no material.")
  expect(fit).toBeInvalid()
  expect(count).toBeValid()
  fireEvent.click(screen.getByText("Reset"))
  expect(fit).toBeValid()
  expect(fit).toHaveValue("0.2")
})

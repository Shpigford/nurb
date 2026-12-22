import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vitest"
import { FitMeasurements } from "./FitMeasurements"
import { part, project } from "./fixtures"

afterEach(() => vi.unstubAllGlobals())

it("stays quiet until opened and saves only a deliberate edit to this part's clearance", async () => {
  const clip = { ...part("clip", "/clip.glb"), measures: ["gap", "rail_width"] }
  const data = project("p", "Clip", [clip])
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) })
  vi.stubGlobal("fetch", request)
  const props = { part: clip, project: data, onError: vi.fn() }
  const { rerender } = render(<FitMeasurements {...props} />)
  expect(screen.queryByRole("button")).toBeNull()
  const gap = { ...data.measurements[0], name: "gap", value_mm: 0.3, fit_family: "snug", how: "Adjusted from 0.2 mm after 3 matching prints" }
  data.measurements.push(gap, { ...gap, name: "other" })
  rerender(<FitMeasurements {...props} />)
  expect(screen.queryByRole("textbox")).toBeNull()
  await userEvent.click(screen.getByRole("button", { name: "Measurements" }))
  expect(screen.getByText(gap.how)).toBeVisible()
  const input = screen.getByRole("textbox")
  await userEvent.clear(input)
  await userEvent.type(input, "0.1{Escape}")
  expect(input).toHaveValue("0.3")
  expect(request).not.toHaveBeenCalled()
  await userEvent.clear(input)
  await userEvent.type(input, "0.25{Enter}")
  expect(request).toHaveBeenCalledWith("/api/projects/p/measurements/gap", expect.objectContaining({
    method: "PATCH", body: JSON.stringify({ value_mm: 0.25 }),
  }))
})

import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { ProjectMeasurement } from "./api"
import FitTest from "./FitTest"
import { part } from "./fixtures"

const guess = (name: string, provisional = true): ProjectMeasurement => ({
  name,
  value_mm: 56.2,
  unit: "mm",
  how: "snug, fit table",
  provisional,
  value_changed_at: null,
})
const stand = { ...part("phone_stand", "/a.glb"), measures: ["puck_fit"] }
const test = { ...part("phone_stand_fit_test", "/b.glb"), measures: ["puck_fit"] }

afterEach(() => vi.unstubAllGlobals())

describe("FitTest", () => {
  it("offers a fit test before a long print with an untested fit", async () => {
    const ask = vi.fn()
    render(<FitTest part={stand} parts={[stand]} measurements={[guess("puck_fit")]} seconds={12600} onAsk={ask} />)
    expect(screen.getByText("Test the fit first?")).toBeVisible()
    expect(screen.getByText(/before this 3 h 30 min print/)).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Ask for a fit test" }))
    expect(ask).toHaveBeenCalledWith(expect.stringContaining("It should test puck fit and"))
  })

  it("offers one for a long print shaped around a scan, with nothing measured", async () => {
    const ask = vi.fn()
    const holder = part("drill_holder", "/d.glb")
    render(<FitTest part={holder} parts={[holder]} measurements={[]} seconds={7200} onAsk={ask} scanned={["cordless_drill"]} />)
    await userEvent.click(screen.getByRole("button", { name: "Ask for a fit test" }))
    expect(ask).toHaveBeenCalledWith(expect.stringContaining("the fit around the cordless drill"))
  })

  it("goes away for that part when the person says not now", async () => {
    const values = new Map<string, string>()
    vi.stubGlobal("localStorage", { getItem: (k: string) => values.get(k) ?? null, setItem: (k: string, v: string) => values.set(k, v) })
    const props = { part: stand, parts: [stand], measurements: [guess("puck_fit")], seconds: 12600, onAsk: vi.fn() }
    const { container, unmount } = render(<FitTest {...props} />)
    await userEvent.click(screen.getByRole("button", { name: "Not now" }))
    expect(container.textContent).toBe("")
    unmount()
    expect(render(<FitTest {...props} />).container.textContent).toBe("")
  })

  it("opens the fit test once there is one", async () => {
    const open = vi.fn()
    render(<FitTest part={stand} parts={[stand, test]} measurements={[guess("puck_fit")]} seconds={12600} onSelectPart={open} />)
    await userEvent.click(screen.getByRole("button", { name: "Open fit test" }))
    expect(open).toHaveBeenCalledWith("phone_stand_fit_test")
  })

  it("stays quiet for a short print or a fit already confirmed", () => {
    const { container, rerender } = render(
      <FitTest part={stand} parts={[stand]} measurements={[guess("puck_fit")]} seconds={1800} onAsk={vi.fn()} />,
    )
    expect(container.textContent).toBe("")
    rerender(<FitTest part={stand} parts={[stand]} measurements={[guess("puck_fit", false)]} seconds={12600} onAsk={vi.fn()} />)
    expect(container.textContent).toBe("")
  })

  it("opens the coupon that covers the fit still owed", async () => {
    const open = vi.fn()
    const parent = { ...stand, measures: ["puck_fit", "pocket_fit"] }
    const pocket = { ...part("pocket_fit_test", "/c.glb"), measures: ["pocket_fit"] }
    render(<FitTest part={parent} parts={[parent, test, pocket]} measurements={[guess("puck_fit", false), guess("pocket_fit")]} seconds={12600} onSelectPart={open} />)
    await userEvent.click(screen.getByRole("button", { name: "Open fit test" }))
    expect(open).toHaveBeenCalledWith(pocket.name)
  })

  it("says nothing until the slicer has a time, and nothing where it cannot ask", () => {
    const props = { part: stand, parts: [stand], measurements: [guess("puck_fit")] }
    const { container, rerender } = render(<FitTest {...props} seconds={null} onAsk={vi.fn()} />)
    expect(container.textContent).toBe("")
    rerender(<FitTest {...props} seconds={12600} />)
    expect(container.textContent).toBe("")
  })

  it("confirms the eligible print export and disables stale or modified settings", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ confirmed: true })))
    vi.stubGlobal("fetch", fetchMock)
    const props = { parts: [stand, test], measurements: [guess("puck_fit")], seconds: 600 }
    const { rerender } = render(<FitTest {...props} part={test} />)
    expect(screen.getByRole("button", { name: "It fits" })).toBeDisabled()
    const exported = { ...test, fit_export_id: "printed" }
    rerender(<FitTest {...props} part={exported} atSavedValues={false} />)
    expect(screen.getByRole("button", { name: "It fits" })).toBeDisabled()
    rerender(<FitTest {...props} part={exported} />)
    await userEvent.click(screen.getByRole("button", { name: "It fits" }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toMatch(/\/api\/parts\/part-phone_stand_fit_test\/confirm-fit$/)
    expect(JSON.parse(String(init.body))).toEqual({ export_id: "printed" })
  })

  it("asks which step fit on a stepped fit test, and records the one picked", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ confirmed: true })))
    vi.stubGlobal("fetch", fetchMock)
    const ask = vi.fn()
    const stepped = { ...test, fit_export_id: "printed", fit_steps: { name: "puck_fit", values: [0.1, 0.2, 0.3, 0.4, 0.5] } }
    render(<FitTest part={stepped} parts={[stand, stepped]} measurements={[guess("puck_fit")]} seconds={600} onAsk={ask} />)
    expect(screen.getByText("Which one fit?")).toBeVisible()
    expect(screen.queryByRole("button", { name: "It fits" })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "All too loose" }))
    expect(ask).toHaveBeenCalledWith(expect.stringContaining("too loose, even 0.1"))
    await userEvent.click(screen.getByRole("button", { name: "0.3" }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body))).toEqual({ export_id: "printed", value_mm: 0.3 })
  })

  it("keeps the steps disabled until the current fit test is downloaded", () => {
    const stepped = { ...test, fit_steps: { name: "puck_fit", values: [0.1, 0.2, 0.3] } }
    render(<FitTest part={stepped} parts={[stand, stepped]} measurements={[guess("puck_fit")]} seconds={600} />)
    expect(screen.getByRole("button", { name: "0.2" })).toBeDisabled()
  })

})

import { describe, it, expect, afterEach, vi } from "vitest"
import { fireEvent, render, screen, cleanup, within } from "@testing-library/react"
import ParamRail from "./ParamRail"

afterEach(cleanup)

const sliders = <div>SLIDERS</div>
const download = <button type="button">DOWNLOAD</button>

describe("ParamRail", () => {
  it("keeps the sizes and what it takes to print in two cards", () => {
    render(<ParamRail count={14} params={sliders} notes={<div>NOTES</div>} print={<div>SLICE</div>} actions={download} />)
    const sizes = screen.getByRole("region", { name: "Sizes" })
    expect(within(sizes).getByText("SLIDERS")).toBeTruthy()
    expect(within(sizes).getByText("NOTES")).toBeTruthy()
    const print = screen.getByRole("region", { name: "Print" })
    expect(within(print).getByText("SLICE")).toBeTruthy()
    expect(within(print).getByText("DOWNLOAD")).toBeTruthy()
  })

  it("lets the stage answer the pointer between the cards", () => {
    const { container } = render(<ParamRail count={1} params={sliders} actions={download} />)
    expect(container.querySelector("aside")?.className).toContain("pointer-events-none")
    expect(container.querySelector("aside")?.className).toContain("*:pointer-events-auto")
  })

  it("folds the sizes to a button that says how many there are, and leaves the print card", () => {
    const onFold = vi.fn()
    const { rerender } = render(<ParamRail count={6} params={sliders} actions={download} onFold={onFold} />)
    fireEvent.click(screen.getByRole("button", { name: "Fold the sizes" }))
    expect(onFold).toHaveBeenLastCalledWith(true)

    rerender(<ParamRail count={6} params={sliders} actions={download} onFold={onFold} folded />)
    expect(screen.getByText("SLIDERS")).not.toBeVisible()
    expect(screen.getByText("DOWNLOAD")).toBeVisible()
    const open = screen.getByRole("button", { name: "Sizes 6" })
    fireEvent.click(open)
    expect(onFold).toHaveBeenLastCalledWith(false)

    rerender(<ParamRail count={6} unsaved={2} params={sliders} actions={download} onFold={onFold} folded />)
    expect(screen.getByRole("button", { name: "Sizes 2 unsaved" })).toBeVisible()
  })

  it("says a problem on the print card only while the sizes that explain it are folded", () => {
    const onShow = vi.fn()
    const problem = { text: "1 problem to fix", onShow }
    const { rerender } = render(<ParamRail count={1} params={sliders} actions={download} problem={problem} />)
    expect(screen.queryByText("1 problem to fix")).toBeNull()
    rerender(<ParamRail count={1} params={sliders} actions={download} problem={problem} folded />)
    expect(screen.getByText("1 problem to fix")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Show" }))
    expect(onShow).toHaveBeenCalledOnce()
  })

  it("scrolls what is over the button, so the button stays in reach", () => {
    render(<ParamRail count={1} params={sliders} print={<div>LOTS OF ROWS</div>} actions={download} />)
    expect(screen.getByText("LOTS OF ROWS").parentElement?.className).toContain("overflow-y-auto")
    expect(screen.getByText("DOWNLOAD").parentElement?.className).toContain("shrink-0")
  })

  it("puts what the plan set above what the user may drag", () => {
    render(<ParamRail count={2} pinned={[{ name: "block_width", value: "25.16 mm" }]} params={sliders} actions={null} />)
    expect(screen.getByText("Set by the plan")).toBeTruthy()
    expect(screen.getByText("Block width")).toBeTruthy()
    expect(screen.getByText("25.16 mm")).toBeTruthy()
  })
})

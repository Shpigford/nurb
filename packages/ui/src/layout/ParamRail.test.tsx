import { describe, it, expect, afterEach, vi } from "vitest"
import { fireEvent, render, screen, cleanup, within } from "@testing-library/react"
import type { ReactNode } from "react"
import ParamRail from "./ParamRail"

afterEach(cleanup)

const sizes = ({ details }: { details: ReactNode }) => (
  <div>
    <p>SIZES</p>
    {details}
  </div>
)
const download = <button type="button">DOWNLOAD</button>

describe("ParamRail", () => {
  it("keeps the settings and what it takes to print in two cards", () => {
    render(<ParamRail params={sizes} print={<div>SLICE</div>} actions={download} />)
    expect(within(screen.getByRole("region", { name: "Part settings" })).getByText("SIZES")).toBeTruthy()
    const print = screen.getByRole("region", { name: "Print" })
    expect(within(print).getByText("SLICE")).toBeTruthy()
    expect(within(print).getByText("DOWNLOAD")).toBeTruthy()
  })

  it("lets the stage answer the pointer between the cards", () => {
    const { container } = render(<ParamRail params={sizes} actions={download} />)
    expect(container.querySelector("aside")?.className).toContain("pointer-events-none")
    expect(container.querySelector("aside")?.className).toContain("*:pointer-events-auto")
  })

  it("folds to one button, choices and all, and takes no room from the stage", () => {
    const onFold = vi.fn()
    const { rerender } = render(<ParamRail params={sizes} actions={download} onFold={onFold} variant="Large" folded />)
    const button = screen.getByRole("button", { name: "Part settings Large", expanded: false })
    expect(screen.getByText("DOWNLOAD")).toBeVisible()
    expect(screen.getByRole("complementary").className).toContain("absolute")
    expect(screen.getByRole("region", { name: "Part settings" })).not.toHaveClass("w-full")
    fireEvent.click(button)
    expect(onFold).toHaveBeenLastCalledWith(false)

    rerender(<ParamRail params={sizes} actions={download} onFold={onFold} pending folded />)
    expect(screen.getByRole("region", { name: "Part settings" })).toHaveClass("w-full")

    rerender(<ParamRail params={sizes} actions={download} onFold={onFold} />)
    expect(screen.getByRole("complementary").className).not.toContain("absolute")
    fireEvent.click(screen.getByRole("button", { name: "Part settings", expanded: true }))
    expect(onFold).toHaveBeenLastCalledWith(true)
  })

  it("shows no button on a part with nothing to set", () => {
    render(<ParamRail empty params={sizes} actions={download} folded />)
    expect(screen.queryByRole("button", { name: "Part settings" })).toBeNull()
  })

  it("says a problem on the print card only while the card that explains it is folded", () => {
    const onShow = vi.fn()
    const problem = { text: "1 problem to fix", onShow }
    const { rerender } = render(<ParamRail params={sizes} actions={download} problem={problem} />)
    expect(screen.queryByText("1 problem to fix")).toBeNull()
    rerender(<ParamRail params={sizes} actions={download} problem={problem} folded />)
    expect(screen.getByText("1 problem to fix")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Show" }))
    expect(onShow).toHaveBeenCalledOnce()
  })

  it("scrolls what is over the button, so the button stays in reach", () => {
    render(<ParamRail params={sizes} print={<div>LOTS OF ROWS</div>} actions={download} />)
    expect(screen.getByText("LOTS OF ROWS").parentElement?.className).toContain("overflow-y-auto")
    expect(screen.getByText("DOWNLOAD").parentElement?.className).toContain("shrink-0")
  })

  it("hands the panel what the plan set and the notes, to put under the sizes", () => {
    render(<ParamRail pinned={[{ name: "block_width", value: "25.16 mm" }]} notes={<p>NOTES</p>} params={sizes} actions={null} />)
    expect(screen.getByText("Set by the plan")).toBeTruthy()
    expect(screen.getByText("Block width")).toBeTruthy()
    expect(screen.getByText("25.16 mm")).toBeTruthy()
    expect(screen.getByText("NOTES")).toBeTruthy()
  })
})

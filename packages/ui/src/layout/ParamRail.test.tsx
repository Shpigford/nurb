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
    render(<ParamRail label="14 sizes" params={sizes} print={<div>SLICE</div>} actions={download} />)
    expect(within(screen.getByRole("region", { name: "Settings" })).getByText("SIZES")).toBeTruthy()
    const print = screen.getByRole("region", { name: "Print" })
    expect(within(print).getByText("SLICE")).toBeTruthy()
    expect(within(print).getByText("DOWNLOAD")).toBeTruthy()
  })

  it("lets the stage answer the pointer between the cards", () => {
    const { container } = render(<ParamRail label="1 size" params={sizes} actions={download} />)
    expect(container.querySelector("aside")?.className).toContain("pointer-events-none")
    expect(container.querySelector("aside")?.className).toContain("*:pointer-events-auto")
  })

  it("shows only a button for the sizes of a part with nothing to pick", () => {
    const onFold = vi.fn()
    const { rerender } = render(<ParamRail label="6 sizes" params={sizes} actions={download} onFold={onFold} folded />)
    expect(screen.getByText("SIZES")).not.toBeVisible()
    expect(screen.getByText("DOWNLOAD")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "6 sizes" }))
    expect(onFold).toHaveBeenLastCalledWith(false)

    rerender(<ParamRail label="6 sizes" unsaved={2} params={sizes} actions={download} onFold={onFold} folded />)
    expect(screen.getByRole("button", { name: "6 sizes 2 unsaved" })).toBeVisible()
  })

  it("keeps the card of a part with something to pick, and the room for it", () => {
    render(<ParamRail label="10 sizes" choices params={sizes} actions={download} folded />)
    expect(screen.getByText("SIZES")).toBeVisible()
    expect(screen.queryByRole("button", { name: "10 sizes" })).toBeNull()
    expect(screen.getByRole("complementary").className).not.toContain("absolute")
  })

  it("says a problem on the print card only while the sizes that explain it are folded", () => {
    const onShow = vi.fn()
    const problem = { text: "1 problem to fix", onShow }
    const { rerender } = render(<ParamRail label="1 size" params={sizes} actions={download} problem={problem} />)
    expect(screen.queryByText("1 problem to fix")).toBeNull()
    rerender(<ParamRail label="1 size" params={sizes} actions={download} problem={problem} folded />)
    expect(screen.getByText("1 problem to fix")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Show" }))
    expect(onShow).toHaveBeenCalledOnce()
  })

  it("scrolls what is over the button, so the button stays in reach", () => {
    render(<ParamRail label="1 size" params={sizes} print={<div>LOTS OF ROWS</div>} actions={download} />)
    expect(screen.getByText("LOTS OF ROWS").parentElement?.className).toContain("overflow-y-auto")
    expect(screen.getByText("DOWNLOAD").parentElement?.className).toContain("shrink-0")
  })

  it("hands the panel what the plan set and the notes, to put under the sizes", () => {
    render(<ParamRail label="1 size" pinned={[{ name: "block_width", value: "25.16 mm" }]} notes={<p>NOTES</p>} params={sizes} actions={null} />)
    expect(screen.getByText("Set by the plan")).toBeTruthy()
    expect(screen.getByText("Block width")).toBeTruthy()
    expect(screen.getByText("25.16 mm")).toBeTruthy()
    expect(screen.getByText("NOTES")).toBeTruthy()
  })
})

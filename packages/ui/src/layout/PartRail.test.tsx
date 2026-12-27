import { describe, it, expect, afterEach } from "vitest"
import { render, screen, cleanup, within } from "@testing-library/react"
import PartRail from "./PartRail"

afterEach(cleanup)

const download = <button type="button">DOWNLOAD</button>

describe("PartRail", () => {
  it("is one card, and lets the stage answer the pointer beside it", () => {
    render(<PartRail print={<div>SIZE</div>} actions={download} />)
    expect(screen.getAllByRole("region")).toHaveLength(1)
    const print = within(screen.getByRole("region", { name: "Print" }))
    expect(print.getByText("SIZE")).toBeTruthy()
    expect(print.getByText("DOWNLOAD")).toBeTruthy()
    expect(screen.getByRole("complementary").className).toContain("pointer-events-none")
    expect(screen.getByRole("complementary").className).toContain("*:pointer-events-auto")
  })

  it("has a second card only while something is changed by hand", () => {
    render(<PartRail hand={<div>ROUND IT</div>} actions={download} />)
    expect(within(screen.getByRole("region", { name: "Change by hand" })).getByText("ROUND IT")).toBeTruthy()
  })

  it("says what is wrong at the top of the card, also with nothing to press", () => {
    const { rerender } = render(<PartRail print={<div>SIZE</div>} actions={download} problem={<p>1 problem to fix</p>} />)
    const print = within(screen.getByRole("region", { name: "Print" }))
    expect(print.getByText("1 problem to fix").compareDocumentPosition(print.getByText("SIZE"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    rerender(<PartRail actions={null} problem={<p>1 problem to fix</p>} />)
    expect(screen.getByText("1 problem to fix")).toBeVisible()
  })

  it("scrolls what is over the button, so the button stays in reach", () => {
    render(<PartRail print={<div>LOTS OF ROWS</div>} actions={download} />)
    expect(screen.getByText("LOTS OF ROWS").parentElement?.className).toContain("overflow-y-auto")
    expect(screen.getByText("DOWNLOAD").parentElement?.className).toContain("shrink-0")
  })
})

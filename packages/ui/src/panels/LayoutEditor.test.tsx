import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import LayoutEditor from "./LayoutEditor"
import type { Param } from "../types"

const layout: Param = { name: "layout", kind: "layout", default: "AAB/CDB", main: true }

describe("LayoutEditor", () => {
  afterEach(cleanup)

  it("joins the compartments picked with the keyboard and sends the new layout", () => {
    const onChange = vi.fn()
    render(<LayoutEditor param={layout} value="AAB/CDB" onValue={onChange} />)
    const cells = screen.getAllByRole("button", { name: /^Compartment/ })
    expect(cells).toHaveLength(4)
    // C then D, in the order the layout lists them: A, B, C, D.
    fireEvent.keyDown(cells[2], { key: "Enter" })
    fireEvent.keyDown(cells[3], { key: "Enter", shiftKey: true })
    fireEvent.click(screen.getByRole("button", { name: "Join 2" }))
    expect(onChange).toHaveBeenCalledWith("AAB/CCB")
  })

  it("splits a compartment back into its cells, and adds a column", () => {
    const onChange = vi.fn()
    render(<LayoutEditor param={layout} value="AAB/CDB" onValue={onChange} />)
    fireEvent.keyDown(screen.getAllByRole("button", { name: /^Compartment/ })[0], { key: "Enter" })
    fireEvent.click(screen.getByRole("button", { name: "Split" }))
    expect(onChange).toHaveBeenLastCalledWith("AEB/CDB")
    fireEvent.click(screen.getByRole("button", { name: "More across" }))
    expect(onChange).toHaveBeenLastCalledWith("AABE/CDBF")
  })

  it("says so instead of drawing a layout it cannot read", () => {
    render(<LayoutEditor param={layout} value="ABA" onValue={vi.fn()} />)
    expect(screen.getByText(/cannot be drawn/)).toBeTruthy()
  })
})

describe("LayoutEditor after an outside change", () => {
  afterEach(cleanup)

  it("drops a pick when the layout changes under it", () => {
    const { rerender } = render(<LayoutEditor param={layout} value="ABC/DEF" onValue={vi.fn()} />)
    const cells = screen.getAllByRole("button", { name: /^Compartment/ })
    fireEvent.keyDown(cells[2], { key: "Enter" })
    fireEvent.keyDown(cells[5], { key: "Enter", shiftKey: true })
    expect(screen.getByRole("button", { name: "Join 2" })).toBeTruthy()
    rerender(<LayoutEditor param={layout} value="A" onValue={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Join" })).toHaveProperty("disabled", true)
  })
  it("prints each compartment's size only from a build of the layout on screen", () => {
    const sizesOf = (value: string) => (value === "AB" ? { A: [60.4, 40] as [number, number], B: [60.4, 40] as [number, number] } : null)
    const { rerender } = render(<LayoutEditor param={layout} value="AB" sizes={sizesOf("AB")} onValue={vi.fn()} />)
    expect(screen.getAllByText("60 × 40")).toHaveLength(2)
    // Joined, and the rebuild has not landed: no stale numbers.
    rerender(<LayoutEditor param={layout} value="AA" sizes={sizesOf("AA")} onValue={vi.fn()} />)
    expect(screen.queryByText("60 × 40")).toBeNull()
  })
})

import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import ParamsPanel from "./ParamsPanel"
import type { Param } from "../types"

const layout: Param = { name: "layout", kind: "layout", default: "AAB/CDB", main: true }

describe("LayoutEditor", () => {
  afterEach(cleanup)

  it("joins the compartments picked with the keyboard and sends the new layout", () => {
    const onChange = vi.fn()
    render(<ParamsPanel params={[layout]} values={{}} onChange={onChange} onApply={vi.fn()} />)
    const cells = screen.getAllByRole("button", { name: /^Compartment/ })
    expect(cells).toHaveLength(4)
    // C then D, in the order the layout lists them: A, B, C, D.
    fireEvent.keyDown(cells[2], { key: "Enter" })
    fireEvent.keyDown(cells[3], { key: "Enter", shiftKey: true })
    fireEvent.click(screen.getByRole("button", { name: "Join 2" }))
    expect(onChange).toHaveBeenCalledWith({ layout: "AAB/CCB" })
  })

  it("splits a compartment back into its cells, and adds a column", () => {
    const onChange = vi.fn()
    render(<ParamsPanel params={[layout]} values={{}} onChange={onChange} onApply={vi.fn()} />)
    fireEvent.keyDown(screen.getAllByRole("button", { name: /^Compartment/ })[0], { key: "Enter" })
    fireEvent.click(screen.getByRole("button", { name: "Split" }))
    expect(onChange).toHaveBeenLastCalledWith({ layout: "AEB/CDB" })
    fireEvent.click(screen.getByRole("button", { name: "More across" }))
    expect(onChange).toHaveBeenLastCalledWith({ layout: "AABE/CDBF" })
  })

  it("says so instead of drawing a layout it cannot read", () => {
    render(<ParamsPanel params={[layout]} values={{ layout: "ABA" }} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.getByText(/cannot be drawn/)).toBeTruthy()
  })
})

describe("LayoutEditor after an outside change", () => {
  afterEach(cleanup)

  it("drops a pick when the layout changes under it", () => {
    const { rerender } = render(<ParamsPanel params={[layout]} values={{ layout: "ABC/DEF" }} onChange={vi.fn()} onApply={vi.fn()} />)
    const cells = screen.getAllByRole("button", { name: /^Compartment/ })
    fireEvent.keyDown(cells[2], { key: "Enter" })
    fireEvent.keyDown(cells[5], { key: "Enter", shiftKey: true })
    expect(screen.getByRole("button", { name: "Join 2" })).toBeTruthy()
    rerender(<ParamsPanel params={[layout]} values={{ layout: "A" }} onChange={vi.fn()} onApply={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Join" })).toHaveProperty("disabled", true)
  })
})

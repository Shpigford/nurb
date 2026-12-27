import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Param } from "../types"
import { NumberedRow, Stepper, TextBox } from "./controls"
import { numberedRows, type Numbered } from "./paramsState"

afterEach(cleanup)

const run = (params: Param[]) => numberedRows(params)[0] as Numbered

it("puts a numbered run in one row, and leaves the unit to the box", async () => {
  const onValue = vi.fn()
  const { rerender } = render(<NumberedRow prefix="a" run={run([1, 2, 3].map((n) => ({ name: `active_0${n}`, kind: "bool", default: true })))} values={{ active_02: false }} onValue={onValue} />)
  const row = (name: string) => within(screen.getByRole("group", { name }))
  expect(row("Active").getByRole("switch", { name: "Active 02" })).toHaveAttribute("aria-checked", "false")
  await userEvent.click(row("Active").getByRole("switch", { name: "Active 03" }))
  expect(onValue).toHaveBeenLastCalledWith("active_03", false)
  rerender(<NumberedRow prefix="a" run={run([1, 2].map((n) => ({ name: `shelf_0${n}_mm`, kind: "float", default: 4 })))} values={{}} onValue={onValue} />)
  const box = row("Shelf").getByLabelText("shelf_02_mm value")
  expect(box.parentElement).toHaveTextContent("02mm")
  fireEvent.change(box, { target: { value: "6,5 mm" } })
  fireEvent.blur(box)
  expect(onValue).toHaveBeenLastCalledWith("shelf_02_mm", 6.5)
})

describe("a count", () => {
  const holes: Param = { name: "hole_count", kind: "int", default: 4, max: 6 }

  it("steps, and stops at the limits a part declares", async () => {
    const onValue = vi.fn()
    const { rerender } = render(<Stepper id="h" param={holes} value={4} onValue={onValue} />)
    await userEvent.click(screen.getByRole("button", { name: "More holes" }))
    expect(onValue).toHaveBeenLastCalledWith(5)
    rerender(<Stepper id="h" param={holes} value={6} onValue={onValue} />)
    expect(screen.getByRole("button", { name: "More holes" })).toBeDisabled()
    rerender(<Stepper id="h" param={holes} value={1} onValue={onValue} />)
    expect(screen.getByRole("button", { name: "Fewer holes" })).toBeDisabled()
  })

  it("steps with the arrow keys, and takes back what was typed with Escape", () => {
    const onValue = vi.fn()
    render(<Stepper id="h" param={holes} value={4} onValue={onValue} />)
    const box = screen.getByLabelText("hole_count value") as HTMLInputElement
    fireEvent.keyDown(box, { key: "ArrowUp", shiftKey: true })
    expect(onValue).toHaveBeenLastCalledWith(6)
    onValue.mockClear()
    fireEvent.change(box, { target: { value: "2" } })
    fireEvent.keyDown(box, { key: "Escape" })
    fireEvent.blur(box)
    expect(box.value).toBe("4")
    expect(onValue).not.toHaveBeenCalled()
  })
})

it("sends every keystroke of a text, and Escape puts back what was there", () => {
  const onValue = vi.fn()
  render(<TextBox id="t" label="Text" value="NURB" className="" onValue={onValue} />)
  const box = screen.getByLabelText("Text")
  fireEvent.focus(box)
  fireEvent.change(box, { target: { value: "NURBS" } })
  expect(onValue).toHaveBeenLastCalledWith("NURBS")
  fireEvent.keyDown(box, { key: "Escape" })
  expect(onValue).toHaveBeenLastCalledWith("NURB")
})

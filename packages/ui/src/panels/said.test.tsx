import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { Param } from "../types"
import { SizeRow } from "./ParamsPanel"
import { saidIn, sizeSaid } from "./paramsState"

afterEach(cleanup)

const at = (value: number, more: Partial<Param> = {}): Param => ({ name: "width", kind: "float", default: value, unit: "in", mm: 1, ...more })

// jsdom has no PointerEvent, so a fired one carries no clientX.
const pointer = (type: string, clientX: number) => new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 })

function row(param: Param, value = param.default as number) {
  const onValue = vi.fn()
  render(<SizeRow id="w" param={param} value={value} dirty={value !== param.default} onValue={onValue} />)
  const box = screen.getByLabelText("width value") as HTMLInputElement
  const type = (text: string) => {
    fireEvent.focus(box)
    fireEvent.change(box, { target: { value: text } })
    fireEvent.blur(box)
  }
  return { box, onValue, type }
}

describe("a size said in inches", () => {
  it.each([[762, "30"], [725.4875, "28-9/16"], [17.9, "0.705"], [3.175, "1/8"], [0.2, "0.0079"], [-38.1, "-1-1/2"], [0, "0"], [726, "28.583"]])("shows %d mm as %s", (mm, text) => {
    expect(saidIn(at(mm))!.text(mm)).toBe(text)
  })

  it.each([["28-9/16", 725.4875], ["28 9/16 in", 725.4875], ["9/16", 14.2875], ["28.5\"", 723.9], ["28,5", 723.9], ["18 mm", 18], ["-1-1/2", -38.1], ["1/3", 8.466667]])("takes %s", (text, mm) => {
    const { onValue, type } = row(at(762))
    type(text)
    expect(onValue).toHaveBeenCalledExactlyOnceWith(mm)
  })

  it.each(["", "wide", "1/0", "3-", "1/2/3", "--5", "2 ft", "1e3"])("leaves the size alone for %j", (text) => {
    const { box, onValue, type } = row(at(762))
    type(text)
    expect(onValue).not.toHaveBeenCalled()
    expect(box.value).toBe("30")
  })

  it("keeps the exact size through opening, closing and tabbing, and through typing what it already says", () => {
    const { box, onValue, type } = row(at(17.9))
    for (let i = 0; i < 3; i++) {
      fireEvent.focus(box)
      fireEvent.blur(box)
    }
    fireEvent.keyDown(box, { key: "Enter" })
    fireEvent.keyDown(box, { key: "Escape" })
    for (const text of ["0.705", "0.705 in", "0.705\""]) type(text)
    expect(onValue).not.toHaveBeenCalled()
  })

  it("steps by a sixteenth, and by a sixty-fourth under an inch", () => {
    const wide = row(at(762))
    fireEvent.keyDown(wide.box, { key: "ArrowUp" })
    expect(wide.onValue).toHaveBeenLastCalledWith(763.5875)
    fireEvent.keyDown(wide.box, { key: "ArrowDown", shiftKey: true })
    expect(wide.onValue).toHaveBeenLastCalledWith(746.125)
    expect(saidIn(at(17.9))!.step).toBeCloseTo(25.4 / 64)
  })

  it("comes back to the exact size when a drag does", () => {
    const { box, onValue } = row(at(17.9))
    fireEvent(box, pointer("pointerdown", 100))
    fireEvent(box, pointer("pointermove", 140))
    expect(onValue).toHaveBeenCalled()
    onValue.mockClear()
    fireEvent(box, pointer("pointermove", 100))
    expect(onValue.mock.calls.every(([value]) => value === 17.9)).toBe(true)
  })

  it("takes only whole inches where the source holds a whole number", () => {
    const { onValue, type } = row({ ...at(30, { mm: 25.4 }), kind: "int" })
    type("28-9/16")
    expect(onValue).not.toHaveBeenCalled()
    type("28")
    expect(onValue).toHaveBeenLastCalledWith(28)
  })

  it("keeps the source's own inches, and says what the size was", () => {
    const { box, onValue, type } = row(at(30, { mm: 25.4 }), 28.5)
    expect(box.value).toBe("28-1/2")
    expect(screen.getByText("was 30")).toBeTruthy()
    type("28-9/16")
    expect(onValue).toHaveBeenLastCalledWith(28.5625)
  })
})

it("says a source's inches in mm for somebody who works in mm", () => {
  const { box, onValue, type } = row(at(30, { unit: "mm", mm: 25.4 }))
  expect(box.value).toBe("762")
  type("700")
  expect(onValue).toHaveBeenLastCalledWith(27.559055)
  expect(saidIn(at(30, { unit: "mm", mm: 25.4 }))!.text(27.559055)).toBe("700")
})

it("leaves every other size as it was", () => {
  const plain = { name: "width", kind: "float" as const, default: 762 }
  expect(saidIn(plain)).toBeNull()
  expect(sizeSaid(plain, 762)).toBeNull()
  // A whole number of mm can't hold a sixteenth.
  expect(saidIn({ ...at(762), kind: "int" })).toBeNull()
  const { box, onValue, type } = row(plain)
  expect(box.value).toBe("762")
  type("28-9/16")
  expect(onValue).not.toHaveBeenCalled()
})

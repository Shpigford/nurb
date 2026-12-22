import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import { SizeTag } from "./SizeTag"

it.each(["pointercancel", "lostpointercapture", "Escape"])("restores the start on %s before letting go", (reason) => {
  const onValue = vi.fn()
  const onDrag = vi.fn()
  render(
    <div data-px-mm="10" data-dx="0" data-dy="-1">
      <SizeTag param={{ name: "bore", kind: "float", default: 6 }} value={6} onValue={onValue} onDrag={onDrag} />
    </div>
  )
  const name = screen.getByTitle("Drag to change bore or tap to type")
  const pointer = (type: string, clientY: number) =>
    fireEvent(name, Object.assign(new MouseEvent(type, { bubbles: true, buttons: 1, clientX: 50, clientY }), { pointerId: 3 }))
  pointer("pointerdown", 70)
  pointer("pointermove", 50)
  if (reason === "Escape") fireEvent.keyDown(window, { key: reason })
  else pointer(reason, 50)
  pointer("pointerup", 50)
  expect(onValue.mock.calls).toEqual([[8], [6]])
  expect(onDrag.mock.calls).toEqual([[true], [false]])
  expect(onDrag.mock.invocationCallOrder[1]).toBeGreaterThan(onValue.mock.invocationCallOrder[1])
})

it("nudges whole sizes by one and permits signed positions", () => {
  const onValue = vi.fn()
  const view = render(<SizeTag param={{ name: "bore", kind: "int", default: 6 }} value={6} onValue={onValue} />)
  fireEvent.click(screen.getByLabelText("Increase bore"))
  expect(onValue).toHaveBeenCalledWith(7)
  view.rerender(<SizeTag feature="position" param={{ name: "offset", kind: "float", default: 3 }} value={3} onValue={onValue} />)
  const field = screen.getByLabelText("offset in mm")
  fireEvent.change(field, { target: { value: "-4" } })
  fireEvent.keyDown(field, { key: "Enter" })
  expect(onValue).toHaveBeenLastCalledWith(-4)
})

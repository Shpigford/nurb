import { createRef } from "react"
import { afterEach, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { ViewCube } from "./ViewCube"

afterEach(cleanup)

const latch = { name: "Latch", at: [0, 0, 0] as [number, number, number], from: [1, -1, 1] as [number, number, number], across: 40 }
const open = () => fireEvent.click(screen.getByRole("button", { name: "Camera views" }))

it("lists the views saved with the part over the six sides, and goes to the one picked", () => {
  const onView = vi.fn()
  render(<ViewCube cube={createRef()} snap={() => {}} views={[latch]} onView={onView} />)
  open()
  expect(screen.getAllByRole("menuitemradio").map((row) => row.textContent)).toEqual(["Latch", "Front", "Right", "Back", "Left", "Top", "Bottom"])
  fireEvent.click(screen.getByRole("menuitemradio", { name: "Latch" }))
  expect(onView).toHaveBeenCalledWith(latch)
})

it("saves the view on screen under a typed name, and says why when it cannot", async () => {
  const onSave = vi.fn().mockRejectedValueOnce(new Error("a part holds 12 views; remove one first")).mockResolvedValue(undefined)
  render(<ViewCube cube={createRef()} snap={() => {}} onSave={onSave} />)
  open()
  fireEvent.click(screen.getByRole("menuitem", { name: "Save this view…" }))
  fireEvent.change(screen.getByLabelText("Name this view"), { target: { value: " Hinge " } })
  fireEvent.click(screen.getByRole("button", { name: "Save view" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("a part holds 12 views")
  fireEvent.click(screen.getByRole("button", { name: "Save view" }))
  await waitFor(() => expect(screen.queryByLabelText("Name this view")).toBeNull())
  expect(onSave).toHaveBeenLastCalledWith("Hinge")
})

it("offers to remove a saved view only while the camera is at it", () => {
  const onRemove = vi.fn().mockResolvedValue(undefined)
  const { rerender } = render(<ViewCube cube={createRef()} snap={() => {}} views={[latch]} at={null} onRemove={onRemove} />)
  open()
  expect(screen.queryByText("Remove Latch")).toBeNull()
  rerender(<ViewCube cube={createRef()} snap={() => {}} views={[latch]} at="Latch" onRemove={onRemove} />)
  fireEvent.click(screen.getByText("Remove Latch"))
  expect(onRemove).toHaveBeenCalledWith("Latch")
})

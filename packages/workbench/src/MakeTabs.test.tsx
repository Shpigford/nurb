import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import MakeTabs from "./MakeTabs"

it("draws the tools only when they differ, and moves with the arrows", () => {
  const onShow = vi.fn()
  const { rerender, container } = render(<MakeTabs tabs={[{ label: "Sheet 1", tool: "cnc-machine" }]} shown={0} onShow={onShow} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<MakeTabs tabs={[{ label: "Mat 1, sun", tool: "cricut" }, { label: "Mat 2, letters", tool: "cricut" }]} shown={0} onShow={onShow} />)
  expect(container.querySelector("img")).toBeNull()
  fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" })
  expect(onShow).toHaveBeenCalledWith(1)
  expect(screen.getByRole("tab", { name: "Mat 2, letters" })).toHaveFocus()
  rerender(<MakeTabs tabs={[{ label: "CNC", tool: "cnc-machine" }, { label: "Plates", tool: "3d-printer" }]} shown={0} onShow={onShow} />)
  expect(container.querySelectorAll("img")).toHaveLength(2)
})

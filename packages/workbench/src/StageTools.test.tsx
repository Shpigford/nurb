import { createRef, useState } from "react"
import { expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import type { Section } from "@nurb/ui"
import StageTools from "./StageTools"

function Bar({ seen, size = [110, 160, 16] }: { seen: (section: Section) => void; size?: [number, number, number] }) {
  const [section, setSection] = useState<Section>({ axis: "x", t: 0.5 })
  return (
    <StageTools
      ref={createRef()} viewItems={[]} tools={["section"]} tool="section" onTool={() => {}}
      section={section} setSection={(next) => { seen(next); setSection(next) }} size={size}
      apart={0} setApart={() => {}} measured={{ spots: 0 }} onMeasureAgain={() => {}} moving={null} boards={[]} motion={null}
    />
  )
}

it("says where the cut stands in mm, and goes where a typed number says", () => {
  const seen = vi.fn()
  render(<Bar seen={seen} />)
  const field = screen.getByRole("textbox", { name: "Cut position in millimeters" })
  expect(field).toHaveValue("55.0")
  fireEvent.change(field, { target: { value: "11" } })
  expect(seen).not.toHaveBeenCalled()
  fireEvent.keyDown(field, { key: "Enter" })
  expect(seen).toHaveBeenLastCalledWith({ axis: "x", t: 0.1 })
  expect(field).toHaveValue("11.0")
  // Past the end is the end, and words change nothing.
  fireEvent.change(field, { target: { value: "900" } })
  fireEvent.blur(field)
  expect(field).toHaveValue("110.0")
  fireEvent.change(field, { target: { value: "middle" } })
  fireEvent.blur(field)
  expect(field).toHaveValue("110.0")
})

it("flips to the other half and back, and starts over on another axis", () => {
  const seen = vi.fn()
  render(<Bar seen={seen} />)
  fireEvent.click(screen.getByRole("button", { name: "Flip" }))
  expect(seen).toHaveBeenLastCalledWith({ axis: "x", t: 0.5, flip: true })
  fireEvent.click(screen.getByRole("button", { name: "Flip" }))
  expect(seen).toHaveBeenLastCalledWith({ axis: "x", t: 0.5, flip: false })
  fireEvent.click(screen.getByRole("radio", { name: "Y" }))
  expect(seen).toHaveBeenLastCalledWith({ axis: "y", t: 0.5 })
  expect(screen.getByRole("textbox", { name: "Cut position in millimeters" })).toHaveValue("80.0")
})

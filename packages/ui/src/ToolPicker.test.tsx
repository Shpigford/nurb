import { afterEach, expect, it, vi } from "vitest"
import { useState } from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import ToolPicker, { NO_TOOLS, pickedTools, type CommonTool, type PickedTools } from "./ToolPicker"

afterEach(cleanup)

const common: CommonTool[] = [
  { name: "Drill", group: "Saws and drills" },
  { name: "Laser cutter", group: "Machines", takes: "Cutting area", models: [
    { name: "xTool P2", label: "xTool P2 or P2S", reach: { in: "23-5/8 × 12 in", mm: "600 × 305 mm" }, sure: true },
    { name: "Guessed", label: "Guessed", reach: { in: "4 × 4 in", mm: "100 × 100 mm" }, sure: false },
  ] },
]

function Page({ said }: { said: (tools: unknown) => void }) {
  const [picked, setPicked] = useState<PickedTools>(NO_TOOLS)
  return <ToolPicker common={common} units="mm" value={picked} onChange={(next) => { setPicked(next); said(pickedTools(common, next)) }} />
}

it("fills in the size of a model, and saves a size only when somebody typed one", () => {
  const said = vi.fn()
  render(<Page said={said} />)
  expect(screen.queryByLabelText("Which one?")).toBeNull()
  fireEvent.click(screen.getByRole("checkbox", { name: "Laser cutter" }))
  expect(said).toHaveBeenLastCalledWith(["Laser cutter"])
  const area = () => screen.getByLabelText("Cutting area") as HTMLInputElement
  expect(area().value).toBe("")

  fireEvent.change(screen.getByLabelText("Which one?"), { target: { value: "xTool P2" } })
  expect(area().value).toBe("600 × 305 mm")
  expect(screen.queryByText(/isn’t sure/)).toBeNull()
  expect(said).toHaveBeenLastCalledWith(["xTool P2"])

  fireEvent.change(area(), { target: { value: "500 x 300 mm" } })
  expect(said).toHaveBeenLastCalledWith([{ name: "xTool P2", takes: "500 x 300 mm" }])

  fireEvent.change(screen.getByLabelText("Which one?"), { target: { value: "Guessed" } })
  expect(area().value).toBe("100 × 100 mm")
  expect(screen.getByText(/isn’t sure/)).toBeTruthy()
  expect(said).toHaveBeenLastCalledWith(["Guessed"])
})

it("keeps the model while its box is off, and sends nothing for it", () => {
  const said = vi.fn()
  render(<Page said={said} />)
  fireEvent.click(screen.getByRole("checkbox", { name: "Laser cutter" }))
  fireEvent.change(screen.getByLabelText("Which one?"), { target: { value: "xTool P2" } })
  fireEvent.click(screen.getByRole("checkbox", { name: "Laser cutter" }))
  expect(said).toHaveBeenLastCalledWith([])
  fireEvent.click(screen.getByRole("checkbox", { name: "Laser cutter" }))
  expect(said).toHaveBeenLastCalledWith(["xTool P2"])
})

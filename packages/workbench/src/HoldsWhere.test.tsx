import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import HoldsWhere from "./HoldsWhere"
import type { BaseThing } from "./api"

const panel: BaseThing = {
  name: "Slotted panel",
  rows: [{ what: "Slots", value: "81", note: "Any of them can carry a hook" }],
  need: { id: "a", what: "Sheet, thickness", measure: "On the edge of a slot.", why: "The hook grips it.", unit: "mm", guess_mm: 1.2 },
  picture: { url: "/base.png?at=1", width: 720, height: 640, says: "Drawing" },
}

it("takes the one size it needs, or that nobody can measure it, and says why it didn't go", async () => {
  const onAnswer = vi.fn(() => Promise.reject("Answer when this turn is done."))
  render(<HoldsWhere thing={panel} onAnswer={onAnswer} />)
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "1.5" } })
  fireEvent.click(screen.getByRole("button", { name: "Save" }))
  expect(onAnswer).toHaveBeenLastCalledWith(panel.need, { size: "1.5", unit: "mm" })
  await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Answer when this turn is done."))
  fireEvent.click(screen.getByRole("button", { name: "I can’t measure it" }))
  expect(onAnswer).toHaveBeenLastCalledWith(panel.need, { guess: true })
})

it("asks nothing once it has every size", () => {
  render(<HoldsWhere thing={{ ...panel, need: null }} />)
  expect(screen.getByText("81")).toBeTruthy()
  expect(screen.queryByText("I still need")).toBeNull()
})

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import type { Desk } from "./board"
import DryAndWet from "./DryAndWet"

const desk = (soil?: string, state = "running") => ({ board: { state, says: "", board: "Arduino Uno", values: soil ? { soil } : {} } }) as unknown as Desk

it("takes one number in dry soil and one in wet, and hands both to the chat", async () => {
  const ask = vi.fn()
  const view = (at: Desk | null) => <DryAndWet desk={at} value="soil" picture={null} onAsk={ask} />
  const { rerender } = render(view(desk("480")))
  await userEvent.click(screen.getByRole("button", { name: "This is dry" }))
  rerender(view(desk("300")))
  expect(screen.getByRole("button", { name: "Tell nurb both numbers" })).toBeDisabled()
  await userEvent.click(screen.getByRole("button", { name: "This is wet" }))
  await userEvent.click(screen.getByRole("button", { name: "Tell nurb both numbers" }))
  expect(ask).toHaveBeenCalledWith("In dry soil my sensor says 480, and in wet soil 300. Set the code to that, so that it knows when my soil is dry.")
})

it("says what is missing while no board talks", () => {
  render(<DryAndWet desk={desk(undefined, "no_board")} value="soil" picture={null} onAsk={() => {}} />)
  expect(screen.getByText("Plug the Arduino Uno into this computer, with its code on it.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "This is dry" })).toBeDisabled()
})

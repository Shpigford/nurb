import { fireEvent, render, screen } from "@testing-library/react"
import { createRef } from "react"
import { expect, test, vi } from "vitest"
import type { BoardState } from "./api"
import type { Desk } from "./board"
import { whichOne, whichWords } from "./WhichOne"

const board = (more: Partial<BoardState>): BoardState => ({ state: "which", says: "", board: "ESP32", color: "black", things: 2, which: 3, step: "pull", ...more })
const show = (more: Partial<BoardState>) => {
  const that = vi.fn()
  const { first, body, button } = whichOne({ board: board(more), that } as unknown as Desk, createRef())
  render(<>{first.back}{body}{button}</>)
  return that
}

test("nurb waits for the cable, and there is nothing to press meanwhile", () => {
  show({})
  expect(screen.getByRole("status").textContent).toContain("Pull the cable out of the small black ESP32.")
  expect(screen.getByRole("button", { name: "Waiting for the cable…" })).toHaveProperty("disabled", true)
  expect(screen.getByRole("img").textContent).toContain("Maybe a 3D printer")
})

test("only a press connects, and a no starts over", () => {
  const that = show({ step: "yes" })
  expect(screen.getByRole("status").textContent).toContain("Did you just unplug the ESP32 and plug it in again?")
  expect(that).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "No, let me try again" }))
  fireEvent.click(screen.getByRole("button", { name: "Yes, connect to it" }))
  expect(that.mock.calls).toEqual([[false], [true]])
})

test("a yes shows at once that nurb connects", () => {
  // The state from the engine is a moment behind, or says something else already.
  const { first, body, button } = whichOne({ board: { state: "working", says: "Connecting to the ESP32" }, connecting: board({ step: "yes" }), that: vi.fn() } as unknown as Desk, createRef())
  render(<>{first.back}{body}{button}</>)
  expect(screen.getByRole("status").textContent).toContain("Connecting to the ESP32.")
  expect(screen.queryByRole("button", { name: /No, let me/ })).toBeNull()
  expect(screen.getByRole("button", { name: "Connecting…" })).toHaveProperty("disabled", true)
})

test("what it says fits what is plugged in", () => {
  expect(whichWords(board({ step: "push" })).small).toContain("either")
  expect(whichWords(board({ step: "push", things: 1 })).small).toContain("talked to it")
  expect(whichWords(board({ step: "yes", new: true, things: 3 }))).toMatchObject({ big: "Did you just plug in the ESP32?", small: "If yes, nurb connects to this one and leaves the others alone." })
  expect(whichWords(board({ step: "printer", things: 1 }))).toMatchObject({ big: "That was your 3D printer. Please plug it in again.", small: "Then pull the cable out of the ESP32, the small black one." })
  expect(whichWords(board({ color: undefined })).big).toBe("Pull the cable out of the ESP32.")
  expect(whichWords(board({ things: 1 })).more).toBe("Something is plugged into this computer, and nurb can’t tell what it is.")
})

import { act, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import type { Circuit } from "./api"
import type { Desk } from "./board"
import CodeStep from "./CodeStep"

afterEach(() => vi.useRealTimers())

test("nobody hears what is wrong with their cable before they were asked to plug it in", () => {
  vi.useFakeTimers()
  // nurb has looked for the board since the first wire, and says so.
  const desk = { board: { state: "no_board", says: "", board: "Pico", waited: true }, putting: false } as unknown as Desk
  render(<CodeStep desk={desk} circuit={{ programs: [] } as unknown as Circuit} projectId="p" />)
  expect(screen.getByRole("status").textContent).toContain("Plug the Pico into this computer.")
  act(() => void vi.advanceTimersByTime(15_000))
  expect(screen.getByRole("status").textContent).toContain("nurb doesn’t see the board.")
})

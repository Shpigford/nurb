import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { StageWaiting } from "./StageWaiting"

// It counts the wait ten times a second. On the real clock one more tick could land after the
// test was over and its window gone.
beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it("draws a bar only for a count it was given", () => {
  const { rerender } = render(<StageWaiting title="Getting the plates ready" doing="Starting the engine" />)
  expect(screen.getByRole("status")).toHaveTextContent("Starting the engine")
  expect(screen.queryByRole("progressbar")).toBeNull()
  rerender(<StageWaiting title="Getting the plates ready" doing="Building Rack shelf" done={3} total={20} />)
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3")
  expect(screen.getByText("3 of 20")).toBeVisible()
})

it("counts the wait, and says it can be left once it is long", () => {
  render(<StageWaiting title="Getting the plates ready" doing="Laying it on the bed" longer="You can go somewhere else." />)
  act(() => void vi.advanceTimersByTime(3000))
  expect(screen.getByText("3.0s")).toBeVisible()
  expect(screen.queryByText("You can go somewhere else.")).toBeNull()
  act(() => void vi.advanceTimersByTime(10000))
  expect(screen.getByText("You can go somewhere else.")).toBeVisible()
})

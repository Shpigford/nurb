import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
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

it("keeps the tape through a moment without a count, and gives a lone thing none", async () => {
  const { rerender } = render(<StageWaiting title="Getting the steps ready" doing="Building Foot" done={1} total={1} />)
  expect(screen.queryByRole("progressbar")).toBeNull()
  rerender(<StageWaiting title="Getting the steps ready" doing="Drawing the pieces" done={0} total={14} />)
  expect(screen.getByText("0 of 14")).toBeVisible()
  rerender(<StageWaiting title="Getting the steps ready" doing="Reading the design" />)
  act(() => void vi.advanceTimersByTime(400))
  expect(screen.getByRole("progressbar")).toBeInTheDocument()
  expect(screen.queryByText("0 of 14")).toBeNull()
  // On its way back into the case, and then the seconds.
  act(() => void vi.advanceTimersByTime(400))
  vi.useRealTimers()
  await waitFor(() => expect(screen.queryByRole("progressbar")).toBeNull())
  expect(screen.getByText(/^\d\.\ds$/)).toBeInTheDocument()
})

it("is out of the way the moment what it waited for is here", async () => {
  const { rerender, container } = render(<StageWaiting title="Getting the steps ready" doing="Drawing the pieces" done={9} total={14} />)
  rerender(<StageWaiting open={false} title="Getting the steps ready" doing="Drawing the pieces" done={9} total={14} />)
  const leaving = container.firstElementChild
  expect(leaving).toHaveAttribute("aria-hidden", "true")
  expect(leaving).toHaveClass("pointer-events-none", "absolute")
  vi.useRealTimers()
  await waitFor(() => expect(container.firstElementChild).toBeNull())
})

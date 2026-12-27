import { describe, it, expect, afterEach, vi } from "vitest"
import { fireEvent, render, screen, cleanup, waitFor } from "@testing-library/react"
import { StageBuilding } from "./StageBuilding"

describe("StageBuilding", () => {
  afterEach(cleanup)

  it("says the model is rebuilding while open, and leaves when the build lands", async () => {
    const { rerender } = render(<StageBuilding open expected={2} />)
    expect(screen.getByRole("status")).toHaveTextContent("Rebuilding")

    rerender(<StageBuilding open={false} expected={2} />)
    await waitFor(() => expect(screen.queryByText("Rebuilding")).toBeNull())
  })

  it("names other work the stage waits on", () => {
    render(<StageBuilding open label="Still checking sizes" />)
    expect(screen.getByRole("status")).toHaveTextContent("Still checking sizes")
  })

  it("stops the work in one click, where it can be stopped", () => {
    const stop = vi.fn()
    const { rerender } = render(<StageBuilding open onStop={stop} />)
    fireEvent.click(screen.getByRole("button", { name: "Stop" }))
    expect(stop).toHaveBeenCalledOnce()
    rerender(<StageBuilding open />)
    expect(screen.queryByRole("button")).toBeNull()
  })
})

import { describe, it, expect, afterEach, vi } from "vitest"
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react"
import { BuildFailedBanner, StageNotice } from "./BuildFailed"

afterEach(cleanup)

describe("BuildFailed", () => {
  it("names the revision that failed and the one on screen", () => {
    const { container } = render(<BuildFailedBanner revision={5} shownRevision={4} />)
    expect(screen.getByText("REV 05 did not build")).toBeTruthy()
    expect(screen.getByText("Showing rev 04, the last one that built.")).toBeTruthy()
    expect((container.firstElementChild as HTMLElement).className).toContain("bg-fail-wash")
  })

  it("says what went wrong, whatever kind of failure it was", () => {
    render(<BuildFailedBanner revision={1} error="A rounded edge doesn't fit." />)
    expect(screen.getByText("A rounded edge doesn't fit.")).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("blames the sliders that moved, not the revision still on screen, and puts them back", () => {
    const onUndo = vi.fn()
    const onAsk = vi.fn()
    const changes = [
      { name: "wall_thickness", from: 3.2, to: 0.1 + 0.2 },
      { name: "lid", from: true, to: false },
    ]
    render(<BuildFailedBanner revision={10} shownRevision={10} changes={changes} onUndo={onUndo} onAsk={onAsk} />)
    expect(screen.getByText("These values don’t build")).toBeTruthy()
    expect(screen.queryByText(/rev 10/i)).toBeNull()
    expect(screen.getByText("wall thickness")).toBeTruthy()
    expect(screen.getByText("3.2 → 0.3")).toBeTruthy()
    expect(screen.getByText("on → off")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    fireEvent.click(screen.getByRole("button", { name: "Ask for a fix" }))
    expect(onUndo).toHaveBeenCalledOnce()
    expect(onAsk).toHaveBeenCalledOnce()
  })

  it("goes back up on its own when the error clears", async () => {
    const { rerender } = render(<BuildFailedBanner open revision={5} shownRevision={4} />)
    expect(screen.getByText("REV 05 did not build")).toBeTruthy()
    // The caller keeps it mounted and flips the flag, so the banner owns its exit.
    rerender(<BuildFailedBanner open={false} revision={5} shownRevision={4} />)
    await waitFor(() => expect(screen.queryByText("REV 05 did not build")).toBeNull())
  })

  it("floats the stage notice over the viewer column", () => {
    const { container } = render(<StageNotice>Showing rev 04 · rev 05 did not build</StageNotice>)
    const pill = container.firstElementChild as HTMLElement
    expect(pill.className).toContain("panel")
    expect(pill.className).toContain("rounded-full")
    expect(pill.className).toContain("top-4")
    expect(pill.className).toContain("left-4")
  })
})

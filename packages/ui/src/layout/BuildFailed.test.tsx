import { describe, it, expect, afterEach, vi } from "vitest"
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react"
import { BuildFailedBanner, ProblemsBanner, StageNotice } from "./BuildFailed"

afterEach(cleanup)

describe("BuildFailed", () => {
  it("names the revision that failed and the one on screen", () => {
    const { container } = render(<BuildFailedBanner revision={5} shownRevision={4} />)
    expect(screen.getByText("Rev 5 did not build")).toBeTruthy()
    expect(screen.getByText("Showing rev 4, the last one that built.")).toBeTruthy()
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
    expect(screen.getByText("Wall thickness")).toBeTruthy()
    expect(screen.getByText("3.2 → 0.3")).toBeTruthy()
    expect(screen.getByText("on → off")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    fireEvent.click(screen.getByRole("button", { name: "Ask for a fix" }))
    expect(onUndo).toHaveBeenCalledOnce()
    expect(onAsk).toHaveBeenCalledOnce()
  })

  it("goes back up on its own when the error clears", async () => {
    const { rerender } = render(<BuildFailedBanner open revision={5} shownRevision={4} />)
    expect(screen.getByText("Rev 5 did not build")).toBeTruthy()
    // The caller keeps it mounted and flips the flag, so the banner owns its exit.
    rerender(<BuildFailedBanner open={false} revision={5} shownRevision={4} />)
    await waitFor(() => expect(screen.queryByText("Rev 5 did not build")).toBeNull())
  })

  it("says a stage notice in a panel of its own", () => {
    const { container } = render(<StageNotice>Showing rev 4 · rev 5 did not build</StageNotice>)
    const pill = container.firstElementChild as HTMLElement
    expect(pill.className).toContain("panel")
    expect(pill.textContent).toBe("Showing rev 4 · rev 5 did not build")
  })

  it("lists each problem in plain words, marks the picked one, and asks for a fix", () => {
    const onHighlight = vi.fn()
    const onAsk = vi.fn()
    const problems = [
      { rule: "min_wall", severity: "fail" as const, message: "The wall by the hole is too thin to print." },
      { rule: "requirement", severity: "fail" as const, message: "You asked for a 25 mm seat. It measures 24.6 mm." },
    ]
    render(<ProblemsBanner problems={problems} highlight={1} onHighlight={onHighlight} onAsk={onAsk} />)
    expect(screen.getByText("Fix before printing")).toBeTruthy()
    const [first, second] = screen.getAllByRole("button", { pressed: undefined }).filter((b) => b.hasAttribute("aria-pressed"))
    expect(first.getAttribute("aria-pressed")).toBe("false")
    expect(second.getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(first)
    expect(onHighlight).toHaveBeenLastCalledWith(0)
    fireEvent.click(second)
    expect(onHighlight).toHaveBeenLastCalledWith(null)
    fireEvent.click(screen.getByRole("button", { name: "Ask for a fix" }))
    expect(onAsk).toHaveBeenCalledOnce()
  })

  it("says a sentence two regions share once, and picks the first of them", () => {
    const onHighlight = vi.fn()
    const floating = { rule: "floating", severity: "fail" as const, message: "a region sits on air" }
    const { rerender } = render(<ProblemsBanner problems={[floating, floating]} onHighlight={onHighlight} />)
    fireEvent.click(screen.getByRole("button", { name: "A region sits on air" }))
    expect(onHighlight).toHaveBeenLastCalledWith(0)
    // The second region's marker, picked on the part, still presses the one line, which lets it go.
    rerender(<ProblemsBanner problems={[floating, floating]} highlight={1} onHighlight={onHighlight} />)
    const line = screen.getByRole("button", { name: "A region sits on air" })
    expect(line.getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(line)
    expect(onHighlight).toHaveBeenLastCalledWith(null)
  })

  it("doesn't speak of printing in a project with no print", () => {
    const problems = [{ rule: "panels_meet", severity: "fail" as const, message: "Side and Top don't meet" }]
    const { rerender } = render(<ProblemsBanner problems={problems} />)
    expect(screen.getByText("Fix before printing")).toBeTruthy()
    rerender(<ProblemsBanner problems={problems} unprinted />)
    expect(screen.getByText("Fix before you make it")).toBeTruthy()
  })

  it("says nothing when the part has nothing to fix", () => {
    const { container } = render(<ProblemsBanner problems={[]} onAsk={() => {}} />)
    expect(container.firstChild).toBeNull()
  })
})

import { describe, it, expect, afterEach, vi } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import SharpEdges from "./SharpEdges"

afterEach(cleanup)

describe("SharpEdges", () => {
  it("says how many edges stayed sharp and toggles them on the part", async () => {
    const onToggle = vi.fn()
    render(<SharpEdges asked={26} kept={23} placed={3} shown={false} onToggle={onToggle} />)
    const row = screen.getByRole("button")
    expect(row.textContent).toContain("3 sharp edges")
    // Why they are sharp is for whoever asks to see them.
    expect(row.textContent).not.toContain("23 of 26")
    expect(row.textContent).toContain("Show")
    expect(row.getAttribute("aria-pressed")).toBe("false")
    await userEvent.click(row)
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it("speaks in the singular for one edge and offers to hide it once shown", () => {
    render(<SharpEdges asked={5} kept={4} placed={1} shown onToggle={() => {}} />)
    const row = screen.getByRole("button")
    expect(row.textContent).toContain("1 sharp edge")
    expect(row.textContent).toContain("This one had no room for it, so it prints sharp.")
    expect(row.textContent).toContain("Hide")
  })

  it("says when some sharp edges moved with the part and cannot be marked", () => {
    render(<SharpEdges asked={12} kept={8} placed={1} shown onToggle={() => {}} />)
    expect(screen.getByRole("button").textContent).toContain("8 of 12 edges")
    expect(screen.getByRole("button").textContent).toContain("3 of them moved with the part afterwards, so the view can't mark them.")
  })

  it("is not there when every chamfer landed", () => {
    const { container } = render(<SharpEdges asked={26} kept={26} placed={0} shown={false} onToggle={() => {}} />)
    expect(container.textContent).toBe("")
  })
})

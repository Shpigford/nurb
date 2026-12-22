import { describe, it, expect, afterEach } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import Stage, { StageColumn, StageEmpty } from "./Stage"

afterEach(cleanup)

describe("Stage", () => {
  it("lays the header over a single row of columns on the stage ground", () => {
    const { container } = render(
      <Stage header={<header>HEADER</header>}>
        <StageColumn>VIEWER</StageColumn>
      </Stage>
    )
    const frame = container.firstElementChild as HTMLElement
    expect(frame.className).toContain("h-dvh")
    expect(frame.className).toContain("bg-stage")
    expect(frame.className).toContain("p-4")
    expect(screen.getByText("HEADER")).toBeTruthy()
    expect(screen.getByText("VIEWER").className).toContain("flex-1")
  })

  it("pads the top for a titlebar when asked", () => {
    const { container } = render(
      <Stage topInset={36}>
        <StageColumn>VIEWER</StageColumn>
      </Stage>
    )
    expect((container.firstElementChild as HTMLElement).style.paddingTop).toBe("36px")
  })

  it("covers the air around the header, over a 3D view that fills the window", () => {
    const { container, rerender } = render(<Stage dragRegion header={<header />}>VIEWER</Stage>)
    const strip = container.querySelector("header")!.previousElementSibling as HTMLElement
    expect(strip.hasAttribute("data-tauri-drag-region")).toBe(true)
    // Over the view (z-0), under the header and the panels (z-10).
    expect(strip.className).toContain("fixed inset-x-0 top-0 z-[1]")
    rerender(<Stage header={<header />}>VIEWER</Stage>)
    expect(container.querySelector("header")!.previousElementSibling).toBeNull()
  })

  it("centres an empty stage", () => {
    render(
      <Stage>
        <StageEmpty>NOTHING YET</StageEmpty>
      </Stage>
    )
    expect(screen.getByText("NOTHING YET").className).toContain("justify-center")
  })
})

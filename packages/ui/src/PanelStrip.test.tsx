import { describe, it, expect, afterEach } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import PanelStrip from "./PanelStrip"

afterEach(cleanup)

describe("PanelStrip", () => {
  it("renders the label and the trailing count", () => {
    render(<PanelStrip label="Sizes" trailing="6" />)
    expect(screen.getByText("Sizes")).toBeTruthy()
    expect(screen.getByText("6")).toBeTruthy()
  })

  it("drops the trailing slot when there is nothing to say, and takes the 14 inset", () => {
    const { container } = render(<PanelStrip label="Findings" inset={14} />)
    const strip = container.firstElementChild as HTMLElement
    expect(strip.className).toContain("px-3.5")
    expect(strip.className).toContain("h-10")
    expect(strip.children.length).toBe(1)
  })
})

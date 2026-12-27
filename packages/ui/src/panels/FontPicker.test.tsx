import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { FontChoice } from "../types"
import FontPicker from "./FontPicker"

const picker = (fonts: FontChoice[], more: Partial<Parameters<typeof FontPicker>[0]> = {}) => (
  <>
    <label htmlFor="font" id="font-label">Font</label>
    <FontPicker id="font" options={fonts.filter((f) => f.kind !== "installed").map((f) => f.name)} fonts={fonts} value={fonts[0].name} sample="" onValue={vi.fn()} {...more} />
  </>
)

describe("the font picker", () => {
  afterEach(cleanup)

  it("draws each font with the part's own words", async () => {
    const fonts: FontChoice[] = [
      { name: "Standard", kind: "sans", url: "/fonts/a.ttf" },
      { name: "Heavy", kind: "block", url: "/fonts/b.ttf" },
      { name: "Stencil", kind: "stencil", url: "/fonts/c.ttf" },
    ]
    const onChange = vi.fn()
    render(picker(fonts, { value: "Heavy", sample: "Biscuit", onValue: onChange }))
    const trigger = screen.getByRole("button", { name: "Font" })
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox")
    expect(trigger).toHaveTextContent("BiscuitHeavy")
    await userEvent.click(trigger)
    const options = within(screen.getByRole("listbox")).getAllByRole("option")
    expect(options.map((o) => o.textContent)).toEqual(["BiscuitHeavy", "BiscuitStandard", "BiscuitStencil"])
    expect(options[0]).toHaveAttribute("aria-selected", "true")
    expect(options[2].querySelector("span span")).toHaveStyle({ fontFamily: '"nurb Stencil"' })
    // Three fonts need no kinds to narrow by.
    expect(screen.queryByRole("group", { name: "Kind of lettering" })).toBeNull()
    await userEvent.click(options[2])
    expect(onChange).toHaveBeenCalledWith("Stencil")
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("narrows a long font list by kind, and draws a font's name when the part has no words", async () => {
    const fonts: FontChoice[] = Array.from({ length: 10 }, (_, i) => ({
      name: `Face ${i}`,
      kind: i < 4 ? "script" : "sans",
      url: `/fonts/${i}.ttf`,
    }))
    render(picker(fonts))
    await userEvent.click(screen.getByRole("button", { name: "Font" }))
    expect(screen.getAllByRole("option")).toHaveLength(6)
    await userEvent.click(screen.getByRole("button", { name: /^All / }))
    expect(screen.getAllByRole("option")).toHaveLength(10)
    await userEvent.click(screen.getByRole("button", { name: "Script" }))
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Face 0Face 0", "Face 1Face 1", "Face 2Face 2", "Face 3Face 3"])
  })

  it("offers the fonts installed on this computer after the shipped ones, finds one by name, and refuses one that cannot print", async () => {
    const shipped: FontChoice[] = Array.from({ length: 8 }, (_, i) => ({ name: `Face ${i}`, kind: "sans", url: `/fonts/${i}.ttf` }))
    const fonts: FontChoice[] = [
      ...shipped,
      { name: "Futura", kind: "installed", weight: 700 },
      { name: "Broken Sans", kind: "installed", weight: 700, error: "its letters don't make a solid that can print" },
    ]
    const onChange = vi.fn()
    render(picker(fonts, { onValue: onChange }))
    await userEvent.click(screen.getByRole("button", { name: "Font" }))
    expect(screen.getAllByRole("option")).toHaveLength(6)
    await userEvent.click(screen.getByRole("button", { name: /^All / }))
    expect(screen.getAllByRole("option")).toHaveLength(10)
    expect(screen.getByText("Installed on this computer")).toBeInTheDocument()
    const futura = screen.getAllByRole("option").find((o) => o.textContent === "FuturaFutura")!
    expect(futura.querySelector("span span")).toHaveStyle({ fontFamily: '"Futura"', fontWeight: "700" })

    await userEvent.type(screen.getByRole("searchbox", { name: "Find a font" }), "sans")
    const broken = screen.getByRole("option")
    expect(broken).toHaveAttribute("aria-disabled", "true")
    expect(broken).toHaveTextContent("Broken Sans · can't be used: its letters don't make a solid that can print")
    await userEvent.click(broken)
    expect(onChange).not.toHaveBeenCalled()

    await userEvent.clear(screen.getByRole("searchbox", { name: "Find a font" }))
    await userEvent.type(screen.getByRole("searchbox", { name: "Find a font" }), "fut")
    await userEvent.click(screen.getByRole("option"))
    expect(onChange).toHaveBeenCalledWith("Futura")
  })

  it("says when the part's font is not installed on this computer", () => {
    const fonts: FontChoice[] = [{ name: "Standard", kind: "sans", url: "/fonts/a.ttf" }]
    render(picker(fonts, { value: "Futura" }))
    expect(screen.getByRole("button", { name: "Font" })).toHaveTextContent("Not installed: Futura")
  })
})

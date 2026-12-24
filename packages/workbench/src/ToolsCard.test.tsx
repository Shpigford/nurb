import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import type { Owned } from "./api"
import ToolsCard, { askedTools, SettledTools, settledTools, type AskedTools } from "./ToolsCard"

afterEach(cleanup)

const ask: AskedTools = { id: "q", state: "open", offered: ["Drill", "Hand saw", "Table saw"], printers: ["H2C"] }

describe("ToolsCard", () => {
  it("ticks nothing for the person, and sends what they ticked and typed", () => {
    const onAnswer = vi.fn(async () => {})
    render(<ToolsCard ask={ask} onAnswer={onAnswer} />)
    expect(screen.getByText("Besides your H2C. nurb asks this once.")).toBeTruthy()
    expect(screen.getAllByRole("checkbox").some((box) => (box as HTMLInputElement).checked)).toBe(false)
    expect(screen.getByRole("button", { name: "Just my printer" })).toBeTruthy()
    fireEvent.click(screen.getByLabelText("Table saw"))
    fireEvent.click(screen.getByLabelText("Drill"))
    fireEvent.click(screen.getByLabelText("Other"))
    fireEvent.change(screen.getByLabelText("Other tools you have"), { target: { value: " router " } })
    fireEvent.click(screen.getByRole("button", { name: "Use 3 tools" }))
    expect(onAnswer).toHaveBeenCalledWith(ask, { tools: ["Drill", "Table saw"], other: "router", shown_in: "in" })
  })

  it("offers a printer where none is saved, and takes none for granted", () => {
    const onAnswer = vi.fn(async () => {})
    const none: AskedTools = { ...ask, offered: ["3D printer", ...ask.offered], printers: [] }
    render(<ToolsCard ask={none} owned={{ printer: { name: "3D printer", models: [{ name: "bambu_a1", label: "Bambu Lab A1" }] }, common: [] } as unknown as Owned} onAnswer={onAnswer} />)
    expect(screen.getByText("nurb asks this once.")).toBeTruthy()
    expect(screen.queryByText("Just my printer")).toBeNull()
    expect(screen.getByRole("button", { name: "Use these" })).toHaveProperty("disabled", true)
    fireEvent.click(screen.getByRole("checkbox", { name: "3D printer" }))
    expect(screen.queryByLabelText("Cutting area")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /3D printer model/ }))
    fireEvent.click(screen.getByRole("option", { name: "Bambu Lab A1" }))
    fireEvent.click(screen.getByRole("button", { name: "Use 1 tool" }))
    expect(onAnswer).toHaveBeenCalledWith(none, { tools: ["3D printer"], other: "", shown_in: "in", printer: "bambu_a1" })
  })

  it("can be skipped, and waits while the agent works", () => {
    const onAnswer = vi.fn(async () => {})
    const { rerender } = render(<ToolsCard ask={ask} onAnswer={onAnswer} wait />)
    fireEvent.click(screen.getByLabelText("Drill"))
    expect(screen.getByText("Wait for nurb to finish.")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Use 1 tool" })).toHaveProperty("disabled", true)
    rerender(<ToolsCard ask={ask} onAnswer={onAnswer} />)
    fireEvent.click(screen.getByRole("button", { name: "Skip" }))
    expect(onAnswer).toHaveBeenCalledWith(ask, { tools: [], skip: true })
  })

  it("says what was wrong and keeps what was typed", async () => {
    render(<ToolsCard ask={ask} onAnswer={() => Promise.reject("Give it a shorter name.")} />)
    fireEvent.click(screen.getByLabelText("Other"))
    fireEvent.change(screen.getByLabelText("Other tools you have"), { target: { value: "saw" } })
    fireEvent.click(screen.getByRole("button", { name: "Use 1 tool" }))
    expect((await screen.findByRole("alert")).textContent).toBe("Give it a shorter name.")
    expect(screen.getByLabelText("Other tools you have")).toHaveProperty("value", "saw")
  })

  it("shows only while it is open", () => {
    const row = (state: string) => ({ id: "q", payload: { type: "tools", ...ask, state } })
    expect(askedTools([row("open")])?.id).toBe("q")
    for (const state of ["answered", "skipped", "dropped"]) expect(askedTools([row(state)])).toBeNull()
    render(<ToolsCard ask={askedTools([row("answered")])} />)
    expect(screen.queryByRole("form")).toBeNull()
  })

  it("leaves what was said where it was asked, with a way to change it", () => {
    const onSetup = vi.fn()
    const said = { type: "tools" as const, ...ask, state: "answered" as const, tools: ["xTool P2", "Drill"] }
    expect(settledTools(said)).toBe(true)
    expect(settledTools({ ...said, tools: undefined } as never)).toBe(false)
    render(<SettledTools ask={said} onSetup={onSetup} />)
    expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["xTool P2", "Drill"])
    fireEvent.click(screen.getByRole("button", { name: "Change your tools" }))
    expect(onSetup).toHaveBeenCalled()
  })
})

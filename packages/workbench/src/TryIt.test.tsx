import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { BoardState, Circuit } from "./api"
import type { Desk } from "./board"
import TryIt, { whatHappened } from "./TryIt"

const tries = ["Cover the small window with your hand and walk past.", "The front glows.", "glowing"]
const says = { daytime: "It's bright, so the light stays off.", waiting: "It's dark, and nobody has moved.", glowing: "Somebody moved, so the light is on." }
const circuit = { devices: [{ called: "pico", name: "Pico", pins: [] }], joins: [], programs: [{ device: "pico", code: "glow", signals: {}, says, tries }] } as unknown as Circuit
const board = (state?: string, more: Partial<BoardState> = {}): BoardState => ({ state: "running", says: "", board: "Pico", values: state ? { state } : {}, ...more })
const page = (it: BoardState | null, more: Partial<Parameters<typeof TryIt>[0]> = {}) => <TryIt desk={it && ({ board: it } as Desk)} circuit={circuit} tries={tries} picture={<img alt="the light" />} onAsk={vi.fn()} {...more} />

describe("the last step", () => {
  it("says what to do and what happens, in the project's words", () => {
    render(page(null))
    expect(screen.getByText("“Cover the small window with your hand and walk past.”")).toBeInTheDocument()
    expect(screen.getByText("“The front glows.”")).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("It works without a computer.")
  })
  it("needs no quotes in somebody's own project", () => {
    render(page(null, { circuit: { ...circuit, programs: [{ ...circuit.programs[0], own: true }] } }))
    expect(screen.getByText("The front glows.")).toBeInTheDocument()
  })
  it("shows each state as it comes, and asks whether somebody sees it too", () => {
    const { rerender } = render(page(board("daytime")))
    rerender(page(board("waiting")))
    rerender(page(board("glowing")))
    expect(screen.getAllByRole("listitem").map((one) => one.textContent)).toEqual(["“It’s bright, so the light stays off.”", "“It’s dark, and nobody has moved.”", "“Somebody moved, so the light is on.”"])
    expect(screen.getByRole("status")).toHaveTextContent("Do you see that too? Then it works.")
    expect(screen.queryByRole("button")).toBeNull()
  })
  it("takes nothing for a success that was there before somebody tried", () => {
    render(page(board("glowing")))
    expect(screen.getByRole("status")).not.toHaveTextContent("Then it works")
    expect(screen.getByRole("button", { name: "It doesn’t work" })).toBeInTheDocument()
  })
  it("leads to the chat with what was tried and what the board says", async () => {
    const onAsk = vi.fn()
    render(page(board("daytime"), { onAsk }))
    await userEvent.click(screen.getByRole("button", { name: "It doesn’t work" }))
    expect(onAsk).toHaveBeenCalledWith("I tried it: “Cover the small window with your hand and walk past.” It should be: “The front glows.” That didn’t happen. The Pico says “daytime”. Help me find out why.")
    expect(whatHappened(tries, board(undefined, { state: "no_board" }))).toContain("The board isn’t on this computer right now.")
  })
  it("says whether the clock is right", () => {
    const { rerender } = render(page(board("daytime", { clock: "14:32", clock_off: 1 })))
    rerender(page(board("glowing", { clock: "14:32", clock_off: 1 })))
    expect(screen.getByText("Its clock says 14:32. That’s right.")).toBeInTheDocument()
    rerender(page(board("glowing", { clock: "03:10", clock_off: 38 })))
    expect(screen.getByText(/Its clock says 03:10, and that’s wrong\. Put the code on again/)).toBeInTheDocument()
  })
  it("goes to the wire when the board says that one is loose", async () => {
    const onFault = vi.fn()
    const wired = { ...circuit, joins: [{ n: 4, kind: "wire", pairs: [["light.OUT", "pico.GP2"]], signal: "light" }] } as unknown as Circuit
    render(page(board("wire_loose?"), { circuit: wired, onFault }))
    await userEvent.click(screen.getByRole("button", { name: "Show me the wire" }))
    expect(onFault).toHaveBeenCalledWith([4])
  })
  it("says no more than to try it when the design doesn't say how, and lets somebody ask", async () => {
    const onAsk = vi.fn()
    render(page(null, { tries: [], onAsk }))
    expect(screen.getByText("Do what it’s made for, and see whether it does it.")).toBeInTheDocument()
    expect(screen.queryByText(/doesn’t say/)).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Ask how to try it" }))
    expect(onAsk).toHaveBeenCalled()
  })
})

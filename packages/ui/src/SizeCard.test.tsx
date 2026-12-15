import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import SizeCard, { askedSizes, type AskedSize } from "./SizeCard"

afterEach(cleanup)

const ask = (id: string, name: string, more: Partial<AskedSize> = {}): AskedSize => ({
  id, name, measure: `Across the ${name}.`, why: "It slides on.", unit: "mm", guess_mm: 25, state: "open", value_mm: null, told: false, ...more,
})

describe("SizeCard", () => {
  it("shows only the current question's caliper marks", () => {
    const first = ask("a", "case_width", { diagram: "YXNk" })
    const next = ask("b", "lip_height")
    const { rerender } = render(<SizeCard asks={[first, next]} />)
    expect(screen.getByRole("img").getAttribute("src")).toBe("data:image/png;base64,YXNk")
    rerender(<SizeCard asks={[{ ...first, state: "measured" }, next]} />)
    expect(screen.queryByRole("img")).toBeNull()
  })

  it("asks one at a time, with the answers so far, and keeps the unit", async () => {
    const onAnswer = vi.fn(async () => {})
    const { rerender } = render(<SizeCard asks={[ask("a", "rail_width"), ask("b", "lip_height")]} onAnswer={onAnswer} />)
    expect(screen.getByText("1 of 2")).toBeTruthy()
    expect(screen.queryByText("Lip height")).toBeNull()
    expect(screen.getByRole("button", { name: "Use this size" })).toHaveProperty("disabled", true)
    fireEvent.click(screen.getByRole("radio", { name: "in" }))
    fireEvent.click(screen.getByRole("radio", { name: "Calipers" }))
    fireEvent.change(screen.getByLabelText("Rail width in inches"), { target: { value: " 1 1/4 " } })
    fireEvent.click(screen.getByRole("button", { name: "Use this size" }))
    expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }), { size: "1 1/4", unit: "in", how: "calipers" })
    rerender(<SizeCard asks={[ask("a", "rail_width", { state: "measured", value_mm: 31.75 }), ask("b", "lip_height")]} onAnswer={onAnswer} />)
    expect(screen.getByText("31.75 mm")).toBeTruthy()
    expect(await screen.findByLabelText("Lip height in inches")).toHaveProperty("value", "")
    expect(screen.getByText("2 of 2")).toBeTruthy()
  })

  it("says under the field what was wrong, and keeps what was typed", async () => {
    render(<SizeCard asks={[ask("a", "rail_width")]} onAnswer={() => Promise.reject("That is not a size.")} />)
    fireEvent.change(screen.getByLabelText("Rail width in millimeters"), { target: { value: "two" } })
    fireEvent.click(screen.getByRole("button", { name: "Use this size" }))
    expect((await screen.findByRole("alert")).textContent).toBe("That is not a size.")
    expect(screen.getByLabelText("Rail width in millimeters")).toHaveProperty("value", "two")
  })

  it("uses the guess, and offers a photo", () => {
    const onAnswer = vi.fn(async () => {})
    const onPhoto = vi.fn()
    render(<SizeCard asks={[ask("a", "rail_width")]} onAnswer={onAnswer} onPhoto={onPhoto} />)
    fireEvent.click(screen.getByRole("button", { name: "Send a photo" }))
    expect(onPhoto).toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "I don't know, use 25 mm" }))
    expect(onAnswer).toHaveBeenCalledWith(expect.anything(), { guess: true })
  })

  it("can be skipped, and waits while the agent may ask for more", async () => {
    const onAnswer = vi.fn(async () => {})
    const { rerender } = render(<SizeCard asks={[ask("a", "rail_width")]} onAnswer={onAnswer} wait="You can answer when Claude is done." />)
    fireEvent.change(screen.getByLabelText("Rail width in millimeters"), { target: { value: "25" } })
    expect(screen.getByRole("button", { name: "Use this size" })).toHaveProperty("disabled", true)
    expect(screen.getByText("You can answer when Claude is done.")).toBeTruthy()
    rerender(<SizeCard asks={[ask("a", "rail_width")]} onAnswer={onAnswer} />)
    expect(screen.getByLabelText("Rail width in millimeters")).toHaveProperty("value", "25")
    fireEvent.click(screen.getByRole("button", { name: "Skip Rail width" }))
    expect(onAnswer).toHaveBeenCalledWith(expect.anything(), { skip: true })
  })

  it("only shows the question where nobody can be told the answer", () => {
    render(<SizeCard asks={[ask("a", "rail_width")]} />)
    expect(screen.queryByRole("textbox")).toBeNull()
  })
})

it("a card is there only while something is still asked", () => {
  const row = (entry: AskedSize) => ({ id: entry.id, payload: { type: "ask" as const, ask: entry } })
  const open = row(ask("a", "a"))
  const done = row(ask("b", "b", { state: "measured", value_mm: 3 }))
  const told = row(ask("c", "c", { state: "guessed", value_mm: 3, told: true }))
  const dropped = row(ask("d", "d", { state: "dropped" }))
  expect(askedSizes([told, done, open, dropped, { id: "x" }]).map((entry) => entry.id)).toEqual(["b", "a"])
  expect(askedSizes([done, told])).toEqual([])
})

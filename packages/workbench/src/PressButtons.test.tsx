import { act, fireEvent, render, screen } from "@testing-library/react"
import { createRef } from "react"
import { expect, test, vi } from "vitest"
import type { BoardState } from "./api"
import type { Desk } from "./board"
import { pressButtons, pressing, pressWords, usePresses } from "./PressButtons"

const NEW: BoardState = { state: "press", says: "", board: "S2 Mini" }
const works = (buttons: BoardState["buttons"], more: Partial<BoardState> = {}): BoardState => ({ state: "working", says: "Waiting for the S2 Mini", board: "S2 Mini", buttons, ...more })

function Step({ board, press, leave, at = 0, code = true }: { board: BoardState; press: Desk["press"]; leave: () => void; at?: number; code?: boolean }) {
  const desk = { board, press, leave, putting: false } as unknown as Desk
  const presses = usePresses(desk, at)
  if (!pressing(board)) return <p>The step itself</p>
  const { first, body, button } = pressButtons(desk, presses, code, createRef())
  return <><h2>{first.title}</h2>{first.back}{body}{button}</>
}

const show = (board: BoardState, code = true) => {
  const press = vi.fn()
  const leave = vi.fn()
  const { rerender } = render(<Step board={board} press={press} leave={leave} code={code} />)
  return { press, leave, now: (next: BoardState, at = 0) => act(() => rerender(<Step board={next} press={press} leave={leave} at={at} code={code} />)) }
}
const title = () => screen.getByRole("heading").textContent
const says = () => screen.getByRole("status").textContent

test("nurb waits for the hands from the start, and somebody first finds the buttons", () => {
  const { press, now } = show(NEW)
  expect(press.mock.calls).toEqual([[true]])
  now(works({ step: "hold", again: 0 }))
  expect(title()).toBe("Find the two small buttons.")
  fireEvent.click(screen.getByRole("button", { name: "I know which is which" }))
  expect(title()).toBe("Hold BOOT, press RST, let go.")
  expect(screen.getAllByRole("listitem")).toHaveLength(3)
  expect(screen.getByRole("button", { name: "Waiting for your board…" })).toHaveProperty("disabled", true)
  expect(press).toHaveBeenCalledTimes(1)
})

test("a press on the left button says which one it is, and isn't a try that went wrong", () => {
  const { now } = show(NEW)
  now(works({ step: "hold", again: 1, hint: "order" }))
  expect(says()).toContain("Your board just started again.")
  fireEvent.click(screen.getByRole("button", { name: "Yes, the left one" }))
  expect(says()).toContain("When it works, this screen changes by itself.")
  now(works({ step: "hold", again: 2, hint: "order" }))
  expect(says()).toContain("Almost. BOOT has to be down first.")
})

test("what is printed on a board that nurb knows", () => {
  show({ ...NEW, names: ["0", "RST"] })
  expect(title()).toBe("Hold 0 (zero), press RST, let go.")
  expect(screen.getByText("1. Hold 0 down")).toBeTruthy()
})

test("each hint, the first software and the last press", () => {
  const { now } = show({ ...NEW, names: ["BOOT", "RST"] })
  for (const [hint, words] of [["normal", "Nothing yet. That’s normal."], ["one", "Try it with just one button."], ["chat", "Still nothing? Ask in the chat."]] as const) {
    now(works({ step: "hold", again: 0, hint }, { names: ["BOOT", "RST"] }))
    expect(says()).toContain(words)
  }
  now(works({ step: "on" }, { says: "Keeping a copy of what is on the board", progress: 0.4 }))
  expect(says()).toContain("That’s it. You can let go now.")
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("40")
  now(works({ step: "start" }))
  expect(title()).toBe("Press RST once more.")
})

test("it stops waiting when they go to another step, and a failure waits for a press", () => {
  const { press, leave, now } = show(works({ step: "hold", again: 0 }))
  now(works({ step: "hold", again: 1 }))
  expect(leave).not.toHaveBeenCalled()
  now(works({ step: "hold", again: 1 }), 1)
  expect(leave).toHaveBeenCalledTimes(1)
  now({ ...NEW, last: { why: "gone", says: "The S2 Mini went away." } })
  expect(press).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(press).toHaveBeenCalledTimes(1)
})

test("somebody else's code asks first, and no word promises more than is true", () => {
  expect(pressing({ ...NEW, ask: "code" })).toBe(false)
  expect(pressWords(NEW, { known: true, after: 0, left: "boot" }, ["BOOT", "RST"]).more).toBe("You do this once. After that, new code only needs the cable.")
})

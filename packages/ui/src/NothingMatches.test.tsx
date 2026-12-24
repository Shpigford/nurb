import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import NothingMatches from "./NothingMatches"

// This jsdom ships no localStorage.
const store = new Map<string, string>()
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  clear: () => store.clear(),
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 24, 9))
  localStorage.clear()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})
const pause = (ms = 300) => act(() => void vi.advanceTimersByTime(ms))
const LINE = "Not in the odd drawer either."

it("waits for a pause in the typing, and hands over the word it shows", () => {
  const asked: string[] = []
  const show = (query: string) => <NothingMatches query={query} onAsk={(word) => asked.push(word)} />
  const { rerender } = render(show("bird"))
  expect(screen.queryByRole("button")).toBeNull()
  pause(200)
  rerender(show("birdhouse "))
  pause(200)
  expect(screen.queryByRole("button")).toBeNull()
  pause()
  expect(screen.getByRole("status").textContent).toBe("Nothing here matches “birdhouse”.")
  fireEvent.click(screen.getByRole("button", { name: "Ask for “birdhouse” in the chat" }))
  expect(asked).toEqual(["birdhouse"])
})

it("says the line once a day, and never to a screen reader", () => {
  const once = () => {
    const { unmount } = render(<NothingMatches query="birdhouse" onAsk={() => {}} />)
    pause()
    const line = screen.queryByText(LINE)
    if (line) expect(line.getAttribute("aria-hidden")).toBe("true")
    unmount()
    return line !== null
  }
  expect([once(), once()]).toEqual([true, false])
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  expect(once()).toBe(true)
})

it("keeps the line for a word that somebody never paused on", () => {
  render(<NothingMatches query="bir" onAsk={() => {}} />).unmount()
  render(<NothingMatches query="birdhouse" onAsk={() => {}} />)
  pause()
  expect(screen.getByText(LINE)).toBeTruthy()
})

it("shortens a long search and still hands over all of it", () => {
  const asked: string[] = []
  const long = "a very long description of a birdhouse for the garden".repeat(3)
  render(<NothingMatches query={long} onAsk={(word) => asked.push(word)} />)
  pause()
  expect(screen.getByRole("status").textContent!.length).toBeLessThan(70)
  fireEvent.click(screen.getByRole("button"))
  expect(asked).toEqual([long])
})

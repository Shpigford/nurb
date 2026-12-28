import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { WireCheck, WireTest } from "./api"
import { useWireCheck } from "./useWireCheck"

const FEEL: WireCheck = {
  test: "feel", wire: 4, wires: [4], looks: ["out", "in", "water"],
  states: { no_board: ["Plug it in.", ""], first: ["Air.", ""], works: ["Water.", ""], zero: ["Nothing.", ""], plus: ["Plus.", ""], jumps: ["Loose.", ""], same: ["Same.", ""] },
}
const UNPLUG: WireCheck = { test: "unplug", looks: ["in", "out"], states: { in: ["Power.", ""], out: ["Out.", ""], waited: ["Is it out?", ""] } }
const read = (why: WireTest["why"]): WireTest => ({ test: "feel", why, says: "", readings: [1, 1] })

let board: string
let answers: (WireTest | Error)[]
let asked: string[]
beforeEach(() => {
  vi.useFakeTimers()
  board = "ready"
  answers = []
  asked = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.endsWith("/board")) return new Response(JSON.stringify({ board: { state: board, says: "The engine's own words." } }))
    if (url.endsWith("/update")) return asked.push("update"), (board = "ready"), new Response(JSON.stringify({ copy: null }))
    if (url.endsWith("/rest")) return asked.push("rest"), new Response("{}")
    asked.push(JSON.parse(String(init?.body)).step)
    const next = answers.length > 1 ? answers.shift()! : answers[0]
    return next instanceof Error ? new Response(JSON.stringify({ error: next.message }), { status: 409 }) : new Response(JSON.stringify(next))
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const open = (check: WireCheck) => renderHook(() => useWireCheck(check, "p1"))

it("compares water with air, also when the sensor is dipped in the middle of a reading", async () => {
  answers = [read(null), read("jumps"), read("works")]
  const { result, unmount } = open(FEEL)
  await wait(200)
  expect(result.current).toMatchObject({ line: ["Air.", ""], look: 1, done: false })
  await wait(400)
  // The jump says nothing yet, and air is not measured again: that would take water for air.
  expect(result.current!.line[0]).toBe("Air.")
  await wait(400)
  expect(result.current).toMatchObject({ line: ["Water.", ""], look: 2, done: true })
  expect(asked).toEqual(["first", "changed", "changed"])
  // It stays true when the cable comes out, and nothing is read any more.
  board = "no_board"
  await wait(5000)
  expect(result.current!.done).toBe(true)
  expect(asked).toHaveLength(3)
  unmount()
  expect(asked.at(-1)).toBe("rest")
})

it("calls a wire loose when it keeps jumping, and names a fault with wires to look at", async () => {
  answers = [read(null), read("jumps")]
  const { result } = open(FEEL)
  await wait(100)
  await wait(1200)
  expect(result.current).toMatchObject({ line: ["Loose.", ""], done: false, fault: false })
  answers = [read("zero")]
  await wait(400)
  expect(result.current).toMatchObject({ line: ["Nothing.", ""], fault: true })
  answers = [read("works")]
  await wait(400)
  expect(result.current!.done).toBe(true)
})

it("says after a minute that air and water feel the same", async () => {
  answers = [read(null), read("same")]
  const { result } = open(FEEL)
  await wait(2000)
  expect(result.current!.line[0]).toBe("Air.")
  await wait(61_000)
  expect(result.current).toMatchObject({ line: ["Same.", ""], done: false })
})

it("traps nobody: without a board they go on after a while", async () => {
  board = "no_board"
  const { result } = open(FEEL)
  await wait(100)
  expect(result.current).toMatchObject({ line: ["Plug it in.", ""], look: 0, stuck: false })
  await wait(21_000)
  expect(result.current).toMatchObject({ line: ["Plug it in.", "The engine’s own words."], stuck: true })
  expect(asked).toEqual([])
})

it("sees the cable come out, and believes the person when it can't", async () => {
  const { result } = open(UNPLUG)
  await wait(100)
  expect(result.current).toMatchObject({ line: ["Power.", ""], look: 0, done: false })
  board = "no_board"
  await wait(1600)
  expect(result.current).toMatchObject({ line: ["Out.", ""], look: 1, done: true })
  board = "ready"
  await wait(1600)
  expect(result.current!.done).toBe(false)
  await wait(21_000)
  expect(result.current).toMatchObject({ line: ["Is it out?", ""], done: true })
})

it("updates a new board right there, and asks it nothing before", async () => {
  board = "needs_python"
  answers = [read(null)]
  const { result } = open(FEEL)
  await wait(100)
  expect(result.current).toMatchObject({ look: 1, done: false, here: false })
  expect(result.current!.line[0]).toContain("needs an update first")
  await wait(30_000)
  expect(result.current!.stuck).toBe(false)
  expect(asked).toEqual([])
  await act(async () => result.current!.update!())
  await wait(100)
  expect(asked.slice(0, 2)).toEqual(["update", "first"])
  expect(result.current).toMatchObject({ line: ["Air.", ""], here: true })
  expect(result.current!.update).toBeUndefined()
})

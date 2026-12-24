import { describe, expect, it } from "vitest"
import type { Message } from "@nurb/ui"
import { entryOf, span, tell, type Entry } from "./notes"

const you = (id: string): Entry => ({ id, by: "person", text: "Make it taller" })
const said = (id: string, text = id): Entry => ({ id, by: "agent", text })
const tool = (id: string, text = id): Entry => ({ id, by: "agent", text, tool: true })
const work = (id: string): Entry => ({ id, by: "work", text: "" })
const notes = (entries: Entry[], working = false) => [...tell(entries, working).notes.keys()]

describe("a finished turn", () => {
  const turn = [you("1"), said("plan"), work("w"), tool("Raise the gables"), said("checking"), work("w2"), said("done")]

  it("keeps the last thing the agent said and folds the way there", () => {
    expect(notes(turn)).toEqual(["plan", "Raise the gables", "checking"])
    expect(new Set(tell(turn, false).notes.values())).toEqual(new Set(["1"]))
  })

  it("never hides the last words of a turn that was stopped or failed", () => {
    expect(notes([you("1"), said("plan"), work("w"), said("checking"), work("w2")])).toEqual(["plan"])
    expect(notes([you("1"), said("plan"), tool("a"), tool("Raise the gables")])).toEqual(["a"])
    expect(notes([you("1"), tool("a"), work("w"), tool("b")])).toEqual(["a"])
    expect(notes([you("1"), said("only")])).toEqual([])
  })

  it("keeps a question, a long or laid-out message, and what leads to a card to answer", () => {
    const long = "word ".repeat(100)
    expect(notes([you("1"), said("q", "Left or right? I'll start with left."), work("w"), said("l", long), work("x"),
      said("t", "Two sizes:\n\n- 20 mm\n- 30 mm"), work("y"), said("done")])).toEqual([])
    expect(notes([you("1"), said("pick one"), { ...work("d"), asks: true }, said("done")])).toEqual([])
  })

  it("leaves each turn its own reply, and the app's own lines out of it", () => {
    expect(notes([...turn, { id: "app", by: "app", text: "Checked 3 parts." }, you("2"), said("a"), work("z"), said("b")]))
      .toEqual(["plan", "Raise the gables", "checking", "a"])
  })
})

describe("a running turn", () => {
  it("has a reply only while the agent has not gone back to work", () => {
    expect(notes([you("1"), said("plan"), work("w")], true)).toEqual(["plan"])
    expect(notes([you("1"), said("plan"), work("w"), said("done")], true)).toEqual(["plan"])
    expect(notes([you("1"), tool("Raise the gables")], true)).toEqual(["Raise the gables"])
  })

  it("leaves the turns before it alone", () => {
    expect(notes([you("1"), said("plan"), work("w"), you("2")], true)).toEqual([])
  })
})

it("shows a line said twice in a row once", () => {
  const { notes, repeats } = tell([you("1"), tool("a", "Same"), work("w"), tool("b", "Same "), tool("c", "Same"), said("done")], false)
  expect([...notes.keys()]).toEqual(["c"])
  expect([...repeats]).toEqual([["a", "c"], ["b", "c"]])
  // The reply itself stays the reply.
  const end = tell([you("1"), said("r", "Same"), tool("t", "Same")], false)
  expect([...end.notes]).toEqual([])
  expect([...end.repeats]).toEqual([["t", "r"]])
  // With something else said in between, both are news.
  expect(tell([you("1"), tool("a", "Same"), said("b"), tool("c", "Same"), said("d")], false).repeats.size).toBe(0)
})

it("reads a stored row", () => {
  const row = (more: Partial<Message>): Message => ({ id: "m", role: "assistant", content: "Hi", created_at: "", ...more })
  expect(entryOf(row({ agent: "codex" }))).toMatchObject({ by: "agent", tool: false })
  expect(entryOf(row({ payload: { type: "step", tool: "edit_part_source" } as never }))).toMatchObject({ by: "agent", tool: true })
  expect(entryOf(row({ by_app: true }))).toMatchObject({ by: "app" })
  expect(entryOf(row({ role: "event", content: null, payload: { type: "step", tool: "run_build" } as never }))).toMatchObject({ by: "work" })
  expect(entryOf(row({ content: null, payload: { type: "ask", ask: { state: "open" } } as never }))).toMatchObject({ by: "work", asks: true })
  expect(entryOf(row({ content: null, payload: { type: "tools", state: "open" } as never }))).toMatchObject({ by: "work", asks: true })
})

it("says which numbers a line stands for", () => {
  expect([span([2, 3, 7]), span([4]), span([null, undefined])]).toEqual(["2–7", "4", undefined])
})

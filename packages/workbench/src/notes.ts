// Which of the agent's messages are its reply, and which are notes it made on the way there.

import type { Message } from "@nurb/ui"

/** Who the agent is in the chat, whichever model it runs on. The model's own name is for choosing it, signing in, its limits and errors, and approvals. */
export const SPEAKER = "nurb"

/** One thing in a conversation, in order, as far as telling a note from a reply needs to know it. */
export interface Entry {
  id: string
  /** `work` is anything the agent did rather than said: a tool call, a build, a card. */
  by: "person" | "agent" | "app" | "work"
  /** The person's turns start one even with no words in them. */
  text: string
  /** Written down by a tool call, as what that call was for. */
  tool?: boolean
  /** A card the person has to answer. The words before it are about it. */
  asks?: boolean
}

export interface Told {
  /** Entry id to the turn it is a note of. A turn is named by the message that started it. */
  notes: Map<string, string>
  /** Entries that say again what the next one says, to the one that is shown instead. */
  repeats: Map<string, string>
}

/** Longer than this, or laid out, and it is telling the person something. */
const NOTE_LIMIT = 400
const LAID_OUT = /\n\s*\n|^\s*(?:[-*+]|\d+[.)])\s|^\s*#|^\s*\|/m
const ASKS = /\?(?=\s|$)/

/** Kept in full even with more said after it, because folding it away could lose the person something. */
const matters = (text: string) => text.length > NOTE_LIMIT || LAID_OUT.test(text) || ASKS.test(text)

/**
 * A turn's reply is the last thing the agent said in it, however the turn ended. What it said
 * before that, on its way to the next piece of work, is a note, and so is the line a tool call
 * was given to say what it was for. While the turn runs, nothing is its reply until the agent
 * says something and has not gone back to work.
 */
export function tell(entries: Entry[], working: boolean): Told {
  const notes = new Map<string, string>()
  const repeats = new Map<string, string>()

  const turn = (name: string, from: number, to: number, running: boolean) => {
    const said: number[] = []
    for (let i = from; i < to; i++) {
      const { by, text, tool } = entries[i]
      if (by !== "agent" || !text.trim()) continue
      const last = said[said.length - 1]
      if (last !== undefined && entries[last].text.trim() === text.trim()) {
        // The agent's own words over a tool's copy of them, and otherwise the newer one.
        if (tool && !entries[last].tool) {
          repeats.set(entries[i].id, entries[last].id)
          continue
        }
        repeats.set(entries[last].id, entries[i].id)
        said.pop()
      }
      said.push(i)
    }
    const spoken = said.filter((i) => !entries[i].tool)
    // With no closing words after the last line a tool call wrote, that line stays as well.
    const last = [spoken[spoken.length - 1], said[said.length - 1]]
    const wentOn = (i: number) => entries.slice(i + 1, to).some((e) => e.by === "work" || e.tool)
    for (const i of said) {
      const { id, text, tool } = entries[i]
      if (last.includes(i) && !(running && (tool || wentOn(i)))) continue
      if (!tool && (matters(text) || entries[i + 1]?.asks)) continue
      notes.set(id, name)
    }
  }

  let start = 0
  for (let i = 0; i <= entries.length; i++) {
    if (i < entries.length && entries[i].by !== "person") continue
    if (i > start) turn(entries[start].id, start, i, working && i === entries.length)
    start = i
  }
  // Several copies in a row all lead to the one on the page.
  for (const [id, by] of repeats) {
    let shown = by
    while (repeats.has(shown)) shown = repeats.get(shown)!
    repeats.set(id, shown)
  }
  return { notes, repeats }
}

/** Cards nurb put up, whose words are only for whoever has no card. They stand under what it says about them. */
export const isListed = (payload: Message["payload"]) => payload?.type === "sizes" || payload?.type === "saved_size" || payload?.type === "found"

/** A stored row as an entry. */
export function entryOf(message: Message): Entry {
  const { id, role, content, payload } = message
  const text = content ?? ""
  if (role === "user") return { id, by: "person", text }
  // A card somebody asked for. Its words are for whoever has no card.
  if (isListed(payload)) return { id, by: "work", text: "", asks: true }
  if (role === "assistant" && text) {
    if (message.by_app) return { id, by: "app", text }
    return { id, by: "agent", text, tool: Boolean(payload?.tool) }
  }
  // What the person did by hand is neither side's work on this turn.
  if (role === "event" && text) return { id, by: "app", text }
  const asks = payload?.type === "designs" || (payload?.type === "ask" && payload.ask.state === "open") || (payload?.type === "tools" && payload.state === "open")
  return { id, by: "work", text: "", asks }
}

/** "6 steps", for the line a finished turn's notes fold into. */
export const steps = (count: number) => `${count} ${count === 1 ? "step" : "steps"}`

/** The numbers a line stands for: "2–7", or "4" for one. */
export function span(numbers: (number | null | undefined)[]): string | undefined {
  const known = numbers.filter((n): n is number => typeof n === "number")
  if (!known.length) return undefined
  const [low, high] = [Math.min(...known), Math.max(...known)]
  return low === high ? `${low}` : `${low}–${high}`
}

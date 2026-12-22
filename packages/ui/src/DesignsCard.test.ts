import { describe, expect, it } from "vitest"
import { settledDesigns } from "./DesignsCard"
import type { Message, MessagePayload } from "./types"

const said = (id: string, role: Message["role"], payload?: MessagePayload): Message =>
  ({ id, role, content: null, created_at: "2026-12-22T00:00:00Z", payload }) as Message
const card = (id: string, part_name?: string) => said(id, "assistant", { type: "designs", designs: [], part_name })
const wrote = (id: string, part: string, tool = "write_part_source") =>
  said(id, "assistant", { type: "build", build: { part_name: part }, tool } as unknown as MessagePayload)

describe("settledDesigns", () => {
  it("drops every comparison the agent made on its way to saving the part", () => {
    const messages = [said("u", "user"), card("a", "box"), card("b", "box"), wrote("w", "box")]
    expect([...settledDesigns(messages)]).toEqual(["a", "b"])
  })

  it("keeps the two designs an agent offered and stopped at", () => {
    expect(settledDesigns([said("u", "user"), wrote("w", "box"), card("a", "box")]).size).toBe(0)
  })

  it("keeps the choice a person made, and one about another part", () => {
    const chosen = [card("a", "box"), said("u", "user"), wrote("w", "box")]
    expect(settledDesigns(chosen).size).toBe(0)
    expect(settledDesigns([card("a", "box"), wrote("w", "lid")]).size).toBe(0)
  })

  it("keeps the choice when nurb refused the agent's write", () => {
    const refused = said("w", "event", { type: "step", tool: "write_part_source", step: { object: "box", status: "failed" } } as unknown as MessagePayload)
    expect(settledDesigns([card("a", "box"), refused]).size).toBe(0)
  })

  it("settles a card from before cards named their part", () => {
    expect(settledDesigns([card("a"), wrote("w", "box", "edit_part_source")]).size).toBe(1)
  })
})

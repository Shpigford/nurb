import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Message } from "@nurb/ui"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import PartView from "./PartView"
import { NextSteps, useNextSteps } from "./nextSteps"
import { part, project } from "./fixtures"

const ask = "What sizes can I change?"
let posts: string[]
let answers = true
beforeEach(() => {
  posts = []
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (init?.method !== "POST") return new Response("{}", { status: 404 })
    posts.push(url)
    return answers ? Response.json({}) : new Response("Not Found", { status: 404 })
  })
})
afterEach(() => vi.unstubAllGlobals())

function Chat({ send }: { send: (text: string) => void }) {
  return <NextSteps steps={useNextSteps()} onPick={(step) => (step.run ? step.run() : step.say && send(step.say))} />
}
const page = (messages: Message[], send = (_: string) => {}) => {
  const cup = { ...part("cup", "/cup.glb"), next_steps: [{ id: "sizes", label: ask, say: ask }] }
  return <PartView project={{ ...project("cup", "Cup", [cup]), messages }} partName="cup" onSelectPart={() => {}} onSay={send} chat={<Chat send={send} />} />
}

it("puts the list in the chat without asking the agent", async () => {
  const send = vi.fn()
  render(page([], send))
  await userEvent.click(screen.getByRole("button", { name: ask }))
  expect(posts.filter((url) => url.endsWith("/sizes"))).toEqual(["/api/parts/part-cup/sizes"])
  expect(send).not.toHaveBeenCalled()
})

it("asks the agent where the engine is older and can't", async () => {
  answers = false
  const send = vi.fn()
  render(page([], send))
  await userEvent.click(screen.getByRole("button", { name: ask }))
  await waitFor(() => expect(send).toHaveBeenCalledWith(ask))
  answers = true
})

it("doesn't offer the list right under the list", () => {
  render(page([{ id: "m", part: "cup", role: "assistant", content: "Wall 2.", payload: { type: "sizes", part_id: "part-cup", tool: "show_sizes" }, sequence_number: 1 } as unknown as Message]))
  expect(screen.queryByRole("button", { name: ask })).toBeNull()
})

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import type { Message } from "@nurb/ui"
import SystemMade, { ASK } from "./SystemMade"

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const row = (more: object) => ({ id: "m", role: "assistant", part: null, created_at: "", payload: { type: "system_made", id: "m", project_id: "p", count: 3, changed: 0, left: [], undone: false, undo: true, ...more } }) as unknown as Message

it("says that the shapes are the same, and takes all of it back", async () => {
  const sent: string[] = []
  vi.stubGlobal("fetch", (url: string) => { sent.push(String(url)); return Promise.resolve(new Response("{}")) })
  render(<SystemMade message={row({})} />)
  expect(screen.getByText("3 parts are a system now. Their shapes are the same.")).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "Undo this for all parts" }))
  await vi.waitFor(() => expect(sent).toHaveLength(1))
  expect(sent[0]).toContain("/api/projects/p/followed/m/undo")
})

it("names one that doesn't fit, and asks to change it only when somebody presses", () => {
  const heard: string[] = []
  const hear = (event: Event) => heard.push((event as CustomEvent<string>).detail)
  window.addEventListener(ASK, hear)
  render(<SystemMade message={row({ left: [{ id: "w", name: "Wire holder", says: "0.8 mm of it is in the way." }] })} />)
  expect(heard).toEqual([])
  fireEvent.click(screen.getByRole("button", { name: "Make Wire holder fit" }))
  expect(heard).toEqual(["Change Wire holder so that it fits the system too."])
  window.removeEventListener(ASK, hear)
})

it("what was drawn for the pictures says that prints stay the same", () => {
  const one = { id: "m", role: "assistant", content: null, payload: { type: "system_made", id: "m", project_id: "p", count: 6, changed: 0, left: [], undone: false, undo: true, shown: true } } as unknown as Message
  const { rerender } = render(<SystemMade message={one} />)
  expect(screen.getByText("nurb drew what goes in 6 parts, for the pictures only. What you print is the same.")).toBeTruthy()
  expect(screen.getByRole("button", { name: "Undo this for all parts" })).toBeTruthy()
  rerender(<SystemMade message={{ ...one, payload: { ...one.payload, undone: true, undo: false } } as Message} />)
  expect(screen.getByText("The parts are shown empty again.")).toBeTruthy()
})

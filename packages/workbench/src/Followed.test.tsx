import type { Message } from "@nurb/ui"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vitest"
import Followed from "./Followed"

afterEach(() => vi.unstubAllGlobals())
const row = (more: object) => ({ id: "m", role: "assistant", part: null, created_at: "", payload: { type: "followed", id: "m", project_id: "p", name: "bracket_pitch", from: 25, to: 25.4, unit: "mm", count: 29, done: 29, seconds: 0, problems: [], undone: false, undo: true, ...more } }) as unknown as Message

it("says how far the parts are, what is wrong, and takes the change back", async () => {
  const sent: string[] = []
  vi.stubGlobal("fetch", async (url: string) => (sent.push(url), new Response("{}")))
  const { rerender, container } = render(<Followed message={row({ done: 12, seconds: 130 })} />)
  expect(container).toHaveTextContent("Bracket pitch: 25 mm → 25.4 mm. Rebuilding 29 parts: 12 done, about 2 min left.")
  rerender(<Followed message={row({ problems: ["Tray"] })} />)
  expect(container).toHaveTextContent("29 parts rebuilt and checked. Now with a problem: Tray.")
  await userEvent.click(screen.getByRole("button", { name: /Undo/ }))
  expect(sent).toEqual(["/api/projects/p/followed/m/undo"])
  rerender(<Followed message={row({ undone: true, undo: false })} />)
  expect(container).toHaveTextContent("Bracket pitch is back at 25 mm.")
  rerender(<Followed message={row({ name: undefined, count: 1, done: 1 })} />)
  expect(container).toHaveTextContent(/^1 part rebuilt and checked\.Undo$/)
})

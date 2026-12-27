import type { Message } from "@nurb/ui"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vitest"
import CodeChange from "./CodeChange"

afterEach(() => vi.unstubAllGlobals())
const row = (undo: boolean) => ({ id: "m", role: "assistant", part: "plant", created_at: "", payload: { type: "code_change", project_id: "p", program_id: "c", revision: "r", was: "Seconds per drink was 2", undo } }) as Message

it("says what it was, and takes back only the last change", async () => {
  const sent: [string, unknown][] = []
  let answer = new Response(JSON.stringify({ error: "The code has changed since." }), { status: 409 })
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => (sent.push([url, JSON.parse(String(init.body))]), answer))
  const { rerender } = render(<CodeChange message={row(true)} />)
  await userEvent.click(screen.getByRole("button", { name: "Undo: Seconds per drink was 2" }))
  expect(sent).toEqual([["/api/projects/p/code/c/undo", { revision: "r", part: "plant" }]])
  expect(await screen.findByRole("alert")).toHaveTextContent("The code has changed since.")
  answer = new Response("{}")
  await userEvent.click(screen.getByRole("button", { name: /Undo/ }))
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  rerender(<CodeChange message={row(false)} />)
  expect(screen.queryByRole("button")).toBeNull()
  expect(screen.getByText("Seconds per drink was 2")).toBeInTheDocument()
})

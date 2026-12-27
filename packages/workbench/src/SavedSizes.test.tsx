import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { Message, Variant } from "@nurb/ui"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import PartView from "./PartView"
import Transcript from "./Transcript"
import { part, project } from "./fixtures"

let sent: { method: string; url: string; body: Record<string, unknown> }[]

const size = (name: string, height: number): Variant => ({ name, values: { width: 80, height }, dropped: [], thumbnail_url: `/pic/${name}` })
const cup = (more: Partial<Part> = {}): Part => {
  const plain = part("cup", "/cup.glb?run=1")
  return {
    ...plain, id: "part-cup", params: [{ name: "width", kind: "float", default: 80 }, { name: "height", kind: "float", default: 90 }],
    variants: [size("Tall", 130), size("Same", 90)], own_thumbnail_url: "/pic/own", build: { ...plain.build!, stats: { bbox: [80, 60, 90] } }, ...more,
  }
}
const card = { id: "m1", role: "assistant", content: "For the brushes.", payload: { type: "saved_size", part_id: "part-cup", name: "Tall", values: { width: 80, height: 130 }, size_mm: [80, 60, 130], tool: "save_variant" }, sequence_number: 1 } as unknown as Message
const page = (parts: Part[], name: string, folder = false) => (
  <PartView project={{ ...project("shop", "Shop", parts), folder }} partName={name} onSelectPart={() => {}} chat={<Transcript messages={[card]} />} />
)
const strip = () => within(screen.getByRole("toolbar", { name: "Sizes of Cup" }))
const built = () => sent.filter((s) => s.url.endsWith("/params")).map((s) => s.body.values)

beforeEach(() => {
  sent = []
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (!init?.method || init.method === "GET" || url.endsWith("/slice")) return new Response("{}", { status: 404 })
    const body = init.body ? JSON.parse(String(init.body)) : {}
    sent.push({ method: init.method, url, body })
    if (url.endsWith("/size")) return Response.json({ revision_id: "r1", change: { name: body.name, from: body.was, to: body.value, variant: body.variant } })
    return Response.json({ name: body.name, values: body.values, ok: true })
  })
})
afterEach(() => vi.unstubAllGlobals())

it("shows the saved sizes of a part that is by itself, and goes to one and back with a click", async () => {
  render(page([cup()], "cup"))
  expect(strip().getByRole("button", { name: "Cup" })).toHaveAttribute("aria-current", "page")
  fireEvent.click(strip().getByRole("button", { name: "Tall" }))
  await waitFor(() => expect(built()).toEqual([{ width: 80, height: 130 }]))
  expect(strip().getByRole("button", { name: "Tall" })).toHaveAttribute("aria-current", "page")
  fireEvent.click(strip().getByRole("button", { name: "Cup" }))
  await waitFor(() => expect(built()).toHaveLength(2))
  expect(built()[1]).toEqual({})
  // One with the part's own values is there to be picked, and doesn't stand in for the part.
  expect(strip().getByRole("button", { name: "Cup" })).toHaveAttribute("aria-current", "page")
  fireEvent.click(strip().getByRole("button", { name: "Same" }))
  await waitFor(() => expect(strip().getByRole("button", { name: "Same" })).toHaveAttribute("aria-current", "page"))
})

it("says what was changed in a saved size only while that one is on the page", async () => {
  const at = cup({ overrides: { width: 80, height: 130 }, build: { ...cup().build!, stats: { bbox: [80, 60, 130] } } })
  render(page([at], "cup"))
  const height = screen.getByRole("textbox", { name: "Height in mm" })
  fireEvent.focus(height)
  fireEvent.change(height, { target: { value: "140" } })
  fireEvent.keyDown(height, { key: "Enter" })
  expect(await screen.findByText("Height was 130 mm")).toBeVisible()
  expect(sent.find((s) => s.url.endsWith("/size"))!.body).toMatchObject({ name: "height", was: 130, value: 140, variant: "Tall" })
  fireEvent.click(strip().getByRole("button", { name: "Cup" }))
  expect(screen.queryByText("Height was 130 mm")).toBeNull()
})

it("has no strip for a part by itself that has saved none", () => {
  render(page([cup({ variants: [] })], "cup"))
  expect(screen.queryByRole("toolbar", { name: /^Sizes of/ })).toBeNull()
})

it("saves what is on the page under a new name, and never over one that is there", async () => {
  render(page([cup({ overrides: { width: 80, height: 130 } })], "cup"))
  expect(strip().getByRole("button", { name: "Tall" })).toHaveAttribute("aria-current", "page")
  fireEvent.click(screen.getByRole("button", { name: "More for Tall" }))
  fireEvent.click(await screen.findByRole("menuitem", { name: "Make another size" }))
  const field = await screen.findByRole("textbox", { name: "Name of another size of Cup" })
  fireEvent.change(field, { target: { value: "Taller" } })
  fireEvent.keyDown(field, { key: "Enter" })
  await waitFor(() => expect(sent).toHaveLength(1))
  expect(sent[0].body).toEqual({ name: "Taller", values: { width: 80, height: 130 }, new: true })
})

it("deletes the size on the page, and is on the part's own after it", async () => {
  const { rerender } = render(page([cup({ overrides: { width: 80, height: 130 } })], "cup"))
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) { this.open = true }
  fireEvent.click(screen.getByRole("button", { name: "More for Tall" }))
  fireEvent.click(await screen.findByRole("menuitem", { name: "Delete…" }))
  fireEvent.click(screen.getByRole("button", { name: "Delete" }))
  await waitFor(() => expect(sent[0]).toMatchObject({ method: "DELETE", url: expect.stringContaining("/variants/Tall") }))
  await act(async () => rerender(page([cup({ revision_id: "r2", variants: [size("Same", 90)], build: { ...cup().build!, id: "b2" } })], "cup")))
  expect(strip().getByRole("button", { name: "Cup" })).toHaveAttribute("aria-current", "page")
})

it("puts one nurb made in the chat, with its size and the way to it", async () => {
  const loose = part("lid", "/lid.glb")
  const { rerender } = render(page([cup(), loose], "lid", true))
  expect(screen.getByText("80 × 60 × 130 mm")).toBeVisible()
  // Its words are for whoever has no card.
  expect(screen.queryByText("For the brushes.")).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "Show Tall" }))
  await act(async () => rerender(page([cup(), loose], "cup", true)))
  await waitFor(() => expect(built()).toEqual([{ width: 80, height: 130 }]))
  // Changed since, the old measurements are not its own any more. Gone, there is nothing to show.
  rerender(page([cup({ variants: [size("Tall", 140)] }), loose], "cup", true))
  expect(screen.queryByText("80 × 60 × 130 mm")).toBeNull()
  rerender(page([cup({ variants: [] }), loose], "cup", true))
  expect(screen.getByText("No longer saved")).toBeVisible()
  expect(screen.queryByRole("button", { name: "Show Tall" })).toBeNull()
})

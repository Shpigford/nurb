import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Message, Param } from "@nurb/ui"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import PartView from "./PartView"
import Transcript from "./Transcript"
import { part, project } from "./fixtures"

let sent: { url: string; body: Record<string, any> }[]
const params: Param[] = [{ name: "width", kind: "float", default: 80 }, { name: "depth", kind: "float", default: 60 }, { name: "height", kind: "float", default: 75 }]
const tray = (more: Partial<Part> = {}): Part => {
  const plain = part("tray", "/tray.glb?run=1")
  return { ...plain, params, build: { ...plain.build!, stats: { bbox: [80, 60, 75], size_mm: [80, 60, 75] } as never }, ...more }
}
const lid = part("lid", "/lid.glb")
const page = (of: Part, open = "tray") => <PartView project={{ ...project("shop", "Shop", [of, lid]), folder: true }} partName={open} onSelectPart={() => {}} />
const card = () => within(screen.getByRole("region", { name: "Print" }))
const left = () => sent.filter((s) => s.url.endsWith("/params/let-go")).map((s) => s.url)
const type = async (name: string, value: string) => {
  await userEvent.click(card().getByRole("textbox", { name }))
  await userEvent.keyboard(`${value}{Enter}`)
}

beforeEach(() => {
  sent = []
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (init?.method !== "POST") return new Response("{}", { status: 404 })
    const body = init.body ? JSON.parse(String(init.body)) : {}
    sent.push({ url, body })
    if (url.endsWith("/size/nearest")) return Response.json({ value: null })
    if (url.endsWith("/size")) return Response.json(body.name === "height" ? { refused: "Knife tray: The knives would not lie flat.", why: "check" } : { revision_id: "r1", change: { name: body.name, from: body.was, to: body.value, variant: null } })
    return url.endsWith("/params") ? Response.json({ build: tray().build }) : new Response("{}", { status: 404 })
  })
})
afterEach(() => vi.unstubAllGlobals())

it("keeps saying that a refused size is not saved, also after another one is", async () => {
  render(page(tray()))
  await type("Height in mm", "90")
  expect(await screen.findByText("Knife tray: The knives would not lie flat.")).toBeVisible()
  await type("Width in mm", "85")
  expect(await screen.findByText("Width was 80 mm")).toBeVisible()
  expect(card().getByText("Height 90 mm is not saved")).toBeVisible()
  // The engine hears which of what came along was only typed.
  expect(sent.filter((s) => s.url.endsWith("/size")).at(-1)!.body).toMatchObject({ trying: { height: 90 }, typed: ["height"] })
  await userEvent.click(card().getByRole("button", { name: "Undo: Height 90 mm is not saved" }))
  expect(card().queryByText(/is not saved/)).toBeNull()
  expect(card().getByRole("textbox", { name: "Height in mm" })).toHaveValue("75")
})

it("lets a typed size go when the part is left, and when one is opened that was left with it", async () => {
  const { rerender, unmount } = render(page(tray()))
  await type("Height in mm", "90")
  await screen.findByText(/knives/)
  expect(left()).toEqual([])
  rerender(page(tray(), "lid"))
  await waitFor(() => expect(left()).toEqual(["/api/parts/part-tray/params/let-go"]))
  unmount()
  sent = []
  render(page(tray({ overrides: { height: 90 }, not_saved: ["height"] })))
  await waitFor(() => expect(left()).toEqual(["/api/parts/part-tray/params/let-go"]))
  expect(card().getByText("Height 90 mm is not saved")).toBeVisible()
})

it("says it wherever something is made from it, whichever way it got there", async () => {
  // Left by an older nurb or tried by an agent, so nobody typed it over the button.
  render(page(tray({ overrides: { height: 90 } })))
  expect(left()).toEqual([])
  expect(card().getByText("Not saved yet")).toBeVisible()
  expect(card().getByText("Height 90 mm")).toBeVisible()
  fireEvent.click(screen.getByRole("button", { name: /^Share/ }))
  expect(await screen.findByText("Height 90 mm is not saved, but the link would show it.")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
  expect(await screen.findByText("Height 90 mm is not saved, but it is what you get here")).toBeVisible()
  fireEvent.click(screen.getByRole("button", { name: "Undo" }))
  expect(screen.queryByText(/is not saved/)).toBeNull()
})

it("saves one that was left the way a typed one is, and several at once", async () => {
  const { unmount } = render(page(tray({ overrides: { width: 85 } })))
  await userEvent.click(card().getByRole("button", { name: "Save" }))
  expect(await screen.findByText("Width was 80 mm")).toBeVisible()
  expect(sent.find((s) => s.url.endsWith("/size"))!.body).toMatchObject({ name: "width", value: 85, was: 80, variant: null, trying: {} })
  expect(card().queryByText("Not saved yet")).toBeNull()
  unmount()
  sent = []
  render(page(tray({ overrides: { width: 85, depth: 65 } })))
  expect(card().getByText("Width 85 mm, Depth 65 mm")).toBeVisible()
  await userEvent.click(card().getByRole("button", { name: "Save" }))
  await waitFor(() => expect(sent.find((s) => s.url.endsWith("/apply"))!.body).toMatchObject({ values: { width: 85, depth: 65 }, trying: {} }))
  // A save that fails says so and leaves them where they were.
  expect(card().getByText("Not saved yet")).toBeVisible()
  await userEvent.click(card().getByRole("button", { name: "Undo" }))
  expect(card().queryByText("Not saved yet")).toBeNull()
  expect(left()).toEqual([])
})

it("says nothing over a size that is saved, as the part's own or as one of its saved ones", async () => {
  const tall = { name: "Tall", values: { width: 80, depth: 60, height: 130 }, dropped: [] }
  const { unmount } = render(page(tray({ variants: [tall], overrides: tall.values })))
  fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
  expect(screen.queryByText(/not saved/)).toBeNull()
  unmount()
  render(page(tray()))
  await type("Width in mm", "85")
  await screen.findByText("Width was 80 mm")
  expect(screen.queryByText(/not saved/)).toBeNull()
})

it("stays on the saved size somebody typed in, and measures against that one", async () => {
  const tall = { name: "Tall", values: { width: 80, depth: 60, height: 130 }, dropped: [] }
  render(page(tray({ variants: [tall], overrides: tall.values, build: { ...tray().build!, stats: { bbox: [80, 60, 130], size_mm: [80, 60, 130] } as never } })))
  await type("Height in mm", "200")
  await screen.findByText(/knives/)
  expect(screen.getByRole("button", { name: "Tall" })).toHaveAttribute("aria-current", "page")
  await type("Width in mm", "85")
  await waitFor(() => expect(sent.filter((s) => s.url.endsWith("/size")).at(-1)!.body).toMatchObject({ name: "width", variant: "Tall" }))
  expect(await card().findByText("Height 200 mm is not saved")).toBeVisible()
})

it("says it in the chat's list of sizes too, for this part and for another one", async () => {
  const list = (id: string) => ({ id, role: "assistant", content: "", payload: { type: "sizes", part_id: id, tool: "show_sizes" }, sequence_number: 1 }) as unknown as Message
  const box = { ...lid, params, overrides: { depth: 65 } }
  render(<PartView project={{ ...project("shop", "Shop", [tray({ overrides: { height: 90 } }), box]), folder: true }} partName="tray" onSelectPart={() => {}} chat={<Transcript messages={[list("part-tray"), list("part-lid")]} />} />)
  const rows = screen.getAllByText("not saved").map((e) => e.closest("li")!.textContent)
  expect(rows).toEqual([expect.stringMatching(/^Height/), expect.stringMatching(/^Depth/)])
})

it("names the part a list belongs to when it is not the open one, and says there when a size of it was refused", async () => {
  const list = (id: string) => ({ id, role: "assistant", content: "", payload: { type: "sizes", part_id: id, tool: "show_sizes" }, sequence_number: 1 }) as unknown as Message
  const done = { id: "e", part: "lid", role: "event", content: "Set depth to 65.", payload: { type: "change", change: { name: "depth", from: 60, to: 65, variant: null } }, sequence_number: 2 } as unknown as Message
  const box = { ...lid, params }
  render(<PartView project={{ ...project("shop", "Shop", [tray(), box]), folder: true }} partName="tray" onSelectPart={() => {}} chat={<Transcript messages={[list("part-tray"), list("part-lid"), done]} />} />)
  expect(within(screen.getByRole("list", { name: "Sizes of Tray" })).queryByText("Tray")).toBeNull()
  const lids = within(screen.getByRole("list", { name: "Sizes of Lid" }))
  expect(lids.getByText("Lid")).toBeVisible()
  expect(screen.getByText("Lid: Depth 60 → 65 mm")).toBeVisible()
  await userEvent.click(lids.getByRole("textbox", { name: "Height in mm" }))
  await userEvent.keyboard("90{Enter}")
  expect(await lids.findByText("90 mm was not saved. Knife tray: The knives would not lie flat.")).toBeVisible()
  expect(sent.at(-1)).toMatchObject({ url: "/api/parts/part-lid/size", body: { name: "height", value: 90 } })
  await userEvent.click(lids.getByRole("textbox", { name: "Width in mm" }))
  await userEvent.keyboard("85{Enter}")
  await waitFor(() => expect(lids.queryByText(/Checking/)).toBeNull())
  // The open part is left alone.
  expect(card().getByRole("textbox", { name: "Width in mm" })).toHaveValue("80")
})

it("lets an archived part on its own switch between its saved sizes, and changes none of them", async () => {
  const tall = { name: "Tall", values: { width: 80, depth: 60, height: 130 }, dropped: [] }
  render(<PartView project={project("solo", "Solo", [tray({ variants: [tall], archived: true })])} partName="tray" />)
  await userEvent.click(screen.getByRole("button", { name: "Tall" }))
  await waitFor(() => expect(sent.find((s) => s.url.endsWith("/params"))!.body.values).toEqual(tall.values))
  expect(screen.queryByRole("button", { name: "More for Tall" })).toBeNull()
})

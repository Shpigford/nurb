import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Param, Params } from "@nurb/ui"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import Choices, { rowsOf } from "./Choices"
import PartView from "./PartView"
import { part, project } from "./fixtures"

const NAME: Param = { name: "name", kind: "str", default: "Otto" }
const COLOR: Param = { name: "plate_color", kind: "color", default: "#f2752e" }
const SHELVES: Param = { name: "bracket_count", kind: "int", default: 3 }
const BORDER: Param = { name: "border", kind: "bool", default: false }
const STYLE: Param = { name: "style", kind: "choice", default: "raised", options: ["raised", "cut in"] }
const PAIR: Param[] = [{ name: "grid_x", kind: "int", default: 3 }, { name: "grid_y", kind: "int", default: 2 }]

let saved: [string, unknown][]
let tried: [string, unknown][]
const card = (choices: Param[], values: Params = {}, more: Partial<React.ComponentProps<typeof Choices>> = {}) => (
  <Choices partId="p" choices={choices} values={values} onTry={(n, v) => tried.push([n, v])} onSave={(p, v) => saved.push([p.name, v])} {...more} />
)

beforeEach(() => {
  saved = []
  tried = []
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  // A browser that answers a scroll with a promise once took the whole page down with it.
  Element.prototype.scrollIntoView = (() => Promise.resolve()) as never
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it("shows nothing at all on a part with nothing to pick", () => {
  const { container } = render(card([]))
  expect(container).toBeEmptyDOMElement()
})

it("puts words first, and a pair in one row", () => {
  expect(rowsOf([COLOR, ...PAIR, NAME]).map((r) => (Array.isArray(r) ? r.map((p) => p.name) : "name" in r ? r.name : ""))).toEqual(["name", "plate_color", ["grid_x", "grid_y"]])
})

it("shows words on the part as they are typed, and saves them once the field is left", async () => {
  const { rerender } = render(card([NAME]))
  const field = screen.getByLabelText("Name")
  fireEvent.change(field, { target: { value: "Mi" } })
  rerender(card([NAME], { name: "Mi" }))
  fireEvent.change(field, { target: { value: "Milo" } })
  rerender(card([NAME], { name: "Milo" }))
  expect(tried).toEqual([["name", "Mi"], ["name", "Milo"]])
  expect(saved).toEqual([])
  field.focus()
  await userEvent.keyboard("{Enter}")
  expect(saved).toEqual([["name", "Milo"]])
})

it("saves a count once it has rested, and at once when the part is left or an Undo comes", () => {
  vi.useFakeTimers()
  const flush = { current: () => {} }
  const at = (n: number) => card([SHELVES], { bracket_count: n }, { flush })
  const { rerender, unmount } = render(at(3))
  for (const n of [4, 5, 6]) {
    fireEvent.click(screen.getByRole("button", { name: "More brackets" }))
    rerender(at(n))
    vi.advanceTimersByTime(300)
  }
  expect(saved).toEqual([])
  vi.advanceTimersByTime(400)
  expect(saved).toEqual([["bracket_count", 6]])
  fireEvent.click(screen.getByRole("button", { name: "More brackets" }))
  flush.current()
  expect(saved).toHaveLength(2)
  fireEvent.click(screen.getByRole("button", { name: "Fewer brackets" }))
  unmount()
  vi.advanceTimersByTime(2000)
  expect(saved).toHaveLength(3)
})

it("saves a pick at once: a color by its name, a switch, an option and a number of a pair", async () => {
  render(card([COLOR, BORDER, STYLE, ...PAIR]))
  const color = screen.getByRole("button", { name: /Plate/, expanded: false })
  expect(color).toHaveTextContent("Orange")
  await userEvent.click(color)
  await userEvent.click(screen.getByRole("radio", { name: "Blue" }))
  expect(screen.queryByRole("radio", { name: "Blue" })).toBeNull()
  expect(color).toHaveFocus()
  await userEvent.click(screen.getByRole("switch", { name: "Border" }))
  await userEvent.click(screen.getByRole("radio", { name: "Cut in" }))
  await userEvent.click(screen.getByRole("textbox", { name: "Grid across" }))
  await userEvent.keyboard("4{Enter}")
  expect(saved).toEqual([["plate_color", "#2a5bb8"], ["border", true], ["style", "cut in"], ["grid_x", 4]])
})

it("says any color by the nearest plain name, and takes a typed code as it is", async () => {
  render(card([{ ...COLOR, default: "#1f2a44" }]))
  const color = screen.getByRole("button", { name: /Plate/ })
  expect(color).toHaveTextContent("Navy")
  await userEvent.click(color)
  const code = screen.getByRole("textbox", { name: "Plate, color code" })
  expect(code).toHaveValue("#1F2A44")
  await userEvent.clear(code)
  await userEvent.type(code, "nonsense{Enter}")
  expect(saved).toEqual([])
  await userEvent.clear(code)
  await userEvent.type(code, "0f3a5c{Enter}")
  expect(saved).toEqual([["plate_color", "#0f3a5c"]])
})

it("closes an open list with Escape and saves nothing", async () => {
  render(card([COLOR]))
  await userEvent.click(screen.getByRole("button", { name: /Plate/ }))
  await userEvent.keyboard("{Escape}")
  expect(screen.queryByRole("radiogroup", { name: "Plate" })).toBeNull()
  expect(saved).toEqual([])
})

it("folds what is past the first four rows, never one alone, and opens when the chat changes one of them", async () => {
  const many = [NAME, COLOR, SHELVES, BORDER, STYLE, { ...BORDER, name: "holes" }]
  const { rerender, unmount } = render(card(many.slice(0, 5)))
  expect(screen.queryByRole("button", { name: /more/ })).toBeNull()
  unmount()
  const again = render(card(many, {}, { partId: "q" }))
  expect(screen.queryByRole("switch", { name: "Holes" })).toBeNull()
  again.rerender(card(many.map((p) => (p.name === "holes" ? { ...p, default: true } : p)), {}, { partId: "q" }))
  expect(await screen.findByRole("switch", { name: "Holes" })).toBeChecked()
  await userEvent.click(screen.getByRole("button", { name: "Show less" }))
  expect(screen.getByRole("button", { name: "2 more" })).toBeVisible()
  void rerender
})

it("adds a logo from a file, and says why one was not added", async () => {
  const LOGO: Param = { name: "logo", kind: "artwork", default: "leaf" }
  const onAdd = vi.fn().mockRejectedValueOnce(new Error("It has no shapes.")).mockResolvedValueOnce("anchor")
  render(card([LOGO], {}, { artwork: { kept: [{ name: "leaf", picture: "/leaf.svg" }], onAdd } }))
  await userEvent.click(screen.getByRole("button", { name: /Logo/ }))
  const file = new File(["<svg/>"], "anchor.svg", { type: "image/svg+xml" })
  await userEvent.upload(screen.getByLabelText("Logo, add a logo or drawing"), file)
  expect(await screen.findByRole("alert")).toHaveTextContent("anchor.svg was not added: It has no shapes.")
  await userEvent.upload(screen.getByLabelText("Logo, add a logo or drawing"), file)
  await waitFor(() => expect(saved).toEqual([["logo", "anchor"]]))
})

it("gives the last press to the part it was made on when somebody goes on to another", async () => {
  const sent: [string, unknown][] = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.endsWith("/size")) sent.push([url, JSON.parse(String(init!.body))])
    return url.endsWith("/size") ? Response.json({ revision_id: "x", change: null }) : new Response("{}", { status: 404 })
  })
  const of = (name: string): Part => ({ ...part(name, `/${name}.glb?run=1`), params: [SHELVES] })
  const show = (name: string) => <PartView project={project("shop", "Shop", [of("rack"), of("stand")])} partName={name} onSelectPart={() => {}} />
  const { rerender } = render(show("rack"))
  await userEvent.click(within(screen.getByRole("group", { name: "Choices" })).getByRole("button", { name: "More brackets" }))
  rerender(show("stand"))
  await act(() => new Promise((r) => setTimeout(r, 700)))
  expect(sent.map(([url, body]) => [url, (body as { value: number }).value])).toEqual([["/api/parts/part-rack/size", 4]])
})

it("keeps a change with the saved variant on screen, and with the part once its own sizes are back", async () => {
  const sent: { value: number; variant: string | null }[] = []
  vi.stubGlobal("localStorage", { getItem: (key: string) => (key === "nurb.part-settings-open" ? "true" : null), setItem: () => {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : null
    if (!url.endsWith("/size")) return new Response("{}", { status: 404 })
    sent.push(body)
    return Response.json({ revision_id: "x", change: { name: body.name, from: body.was, to: body.value, variant: body.variant } })
  })
  const width: Param = { name: "width", kind: "float", default: 40 }
  const rack: Part = { ...part("rack", "/rack.glb?run=1"), params: [SHELVES, width], variants: [{ name: "Tall", values: { bracket_count: 5, width: 40 }, dropped: [] }], overrides: { bracket_count: 5, width: 40 } }
  render(<PartView project={project("shop", "Shop", [rack])} partName="rack" onSelectPart={() => {}} />)
  const more = within(screen.getByRole("group", { name: "Choices" })).getByRole("button", { name: "More brackets" })
  await userEvent.click(more)
  await waitFor(() => expect(sent).toHaveLength(1), { timeout: 3000 })
  expect(sent[0]).toMatchObject({ value: 6, variant: "Tall" })
  await userEvent.click(within(screen.getByRole("region", { name: "Part settings" })).getByRole("button", { name: /variant/i }))
  await userEvent.click(await screen.findByText("Defaults"))
  await userEvent.click(more)
  await waitFor(() => expect(sent).toHaveLength(2), { timeout: 3000 })
  expect(sent[1]).toMatchObject({ value: 4, was: 3, variant: null })
})

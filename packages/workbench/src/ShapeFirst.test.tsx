import { act, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import type { ReactNode } from "react"
import type { Params, SizeChange } from "@nurb/ui"
import PartView from "./PartView"
import type { Part } from "./api"
import { part, project } from "./fixtures"

const viewer = vi.hoisted(() => ({ change: null as SizeChange | null | undefined }))
vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: ({ change, sizes }: { change?: SizeChange | null; sizes?: { key: string; node: ReactNode }[] }) => {
    viewer.change = change
    return sizes?.map((s) => <div key={s.key} data-px-mm="10" data-dx="1" data-dy="0">{s.node}</div>)
  },
}))

const plate = part("plate", "/plate.glb?run=b1")
const at = (id: string, width: number, over: Partial<Part["build"] & object> = {}, overrides: Params = {}): Part => ({
  ...plate,
  params: [{ name: "width", kind: "float", default: 80 }],
  overrides,
  build: { ...plate.build!, id, glb_url: `/plate.glb?run=${id}`, stats: { bbox: [width, 60, 4] }, ...over },
})
const page = (p: Part) => <PartView project={project("p1", "First", [p])} partName="plate" />
let answer: (r: Response) => void
let sent: Params[]

beforeEach(() => {
  viewer.change = undefined
  sent = []
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (!url.endsWith("/params") && !url.endsWith("/size")) return Promise.resolve(new Response("{}", { status: 404 }))
    const { values, name, value } = JSON.parse(String(init!.body))
    sent.push(values ?? { [name]: value })
    return new Promise((resolve) => { answer = resolve })
  })
})

it("tells the engine which assembly is open, once", async () => {
  const opened: string[] = []
  vi.stubGlobal("fetch", (url: string) => (url.endsWith("/open") && opened.push(url), Promise.resolve(new Response("{}", { status: 404 }))))
  // Only an assembly has parts to get ready.
  render(page(at("b1", 80))).unmount()
  const several = { stats: { bbox: [80, 60, 4], assembles: true } } as Partial<Part["build"] & object>
  const { rerender } = render(page(at("b1", 80, several)))
  await act(async () => {})
  rerender(page(at("b2", 90, several)))
  await act(async () => {})
  expect(opened).toEqual([`/api/parts/${plate.id}/open`])
})

it("draws where a size is going until the shape lands, then says it is checking", async () => {
  const { rerender } = render(page(at("b1", 80)))
  const field = await screen.findByRole("textbox", { name: "Width in mm" })
  await act(async () => {})
  expect(viewer.change).toBeNull()
  fireEvent.focus(field)
  fireEvent.change(field, { target: { value: "90" } })
  expect(viewer.change).toEqual({ outline: { x: 90 } })
  expect(sent).toEqual([])
  fireEvent.keyDown(field, { key: "Enter" })
  expect(await screen.findByText("Rebuilding")).toBeInTheDocument()
  expect(viewer.change).toEqual({ outline: { x: 90 } })
  // The save builds it, and nothing else does.
  expect(sent).toEqual([{ width: 90 }])

  rerender(page(at("b2", 90, { checking: true }, { width: 90 })))
  expect(viewer.change).toBeNull()
  expect(await screen.findByText("Checking for problems")).toBeInTheDocument()

  const done = at("b2", 90, {}, { width: 90 })
  await act(async () => answer(new Response(JSON.stringify({ revision_id: "r2", change: { name: "width", from: 80, to: 90, variant: null } }))))
  rerender(page(done))
  await expect.poll(() => screen.queryByText("Checking for problems")).toBeNull()
})

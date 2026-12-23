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

// A box drags sideways, four pixels a step. jsdom has no PointerEvent, so a MouseEvent carries the place.
const slideTo = (field: HTMLElement, type: "pointerdown" | "pointermove" | "pointerup", steps = 0) =>
  fireEvent(field, new MouseEvent(type, { bubbles: true, clientX: 100 + steps * 4 }))

beforeEach(() => {
  vi.stubGlobal("localStorage", { getItem: (key: string) => (["nurb.part-settings-open", "nurb.sizes-open"].includes(key) ? "true" : null), setItem: () => {} })
  viewer.change = undefined
  sent = []
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (!url.endsWith("/params")) return Promise.resolve(new Response("{}", { status: 404 }))
    sent.push(JSON.parse(String(init!.body)).values)
    return new Promise((resolve) => { answer = resolve })
  })
})

it("draws where a size is going until the shape lands, then says it is checking", async () => {
  const { rerender } = render(page(at("b1", 80)))
  const field = await screen.findByLabelText("width value")
  await act(async () => {})
  expect(viewer.change).toBeNull()
  slideTo(field, "pointerdown")
  slideTo(field, "pointermove", 10)
  expect(viewer.change).toEqual({ outline: { x: 90 } })
  // The tag on the part has the number, so the stage does not say it twice.
  expect(screen.queryByText(/Let go/)).toBeNull()
  slideTo(field, "pointerup")
  expect(await screen.findByText("Rebuilding")).toBeInTheDocument()
  expect(viewer.change).toEqual({ outline: { x: 90 } })

  rerender(page(at("b2", 90, { checking: true }, { width: 90 })))
  expect(viewer.change).toBeNull()
  expect(await screen.findByText("Checking for problems")).toBeInTheDocument()

  const done = at("b2", 90, {}, { width: 90 })
  await act(async () => answer(new Response(JSON.stringify({ build: done.build }))))
  rerender(page(done))
  await expect.poll(() => screen.queryByText("Checking for problems")).toBeNull()
})

it("builds the way back when the shape it left landed during the drag", async () => {
  const { rerender } = render(page(at("b1", 80)))
  const field = await screen.findByLabelText("width value")
  await act(async () => {})
  slideTo(field, "pointerdown")
  slideTo(field, "pointermove", 10)
  slideTo(field, "pointerup")
  slideTo(field, "pointerdown")
  slideTo(field, "pointermove", 5)
  const landed = at("b2", 90, {}, { width: 90 })
  await act(async () => answer(new Response(JSON.stringify({ build: landed.build }))))
  rerender(page(landed))
  slideTo(field, "pointermove", -10)
  await act(async () => void slideTo(field, "pointerup"))
  expect(sent).toEqual([{ width: 90 }, { width: 80 }])
})

it("still builds after a build takes away the tag being dragged", async () => {
  const lidded = (id: string, width: number): Part => {
    const p = at(id, width)
    return { ...p, params: [...p.params, { name: "lid", kind: "bool", default: false }] }
  }
  const { rerender } = render(page(lidded("b1", 80)))
  const tag = await screen.findByTitle("Drag to change width or tap to type")
  await act(async () => {})
  fireEvent(tag, Object.assign(new MouseEvent("pointerdown", { bubbles: true, buttons: 1 }), { pointerId: 3 }))
  rerender(page(lidded("b2", 85)))
  expect(screen.queryByTitle("Drag to change width or tap to type")).toBeNull()
  await act(async () => void fireEvent.click(screen.getByRole("switch", { name: /lid/i })))
  expect(sent).toEqual([{ lid: true }])
})

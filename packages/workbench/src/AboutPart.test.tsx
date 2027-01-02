import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, it, vi } from "vitest"
import { cameFrom, sharpSaid } from "./AboutPart"
import type { Part, PartBuild, Project } from "./api"
import PartView from "./PartView"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: ({ sharpEdges }: { sharpEdges?: unknown[] | null }) => <div data-testid="viewer" data-sharp={sharpEdges?.length ?? 0} />,
}))

const snap = { kind: "arm" as const, size: 24, depth: 1.2, strain: 0.0098, limit: 0.01, material: "PLA", stand_in: false, often: true, release: false }
const stats = {
  bbox: [80, 60, 20], snaps: [{ ...snap, strain: 0.004 }, snap],
  pegboard: [{ board: "SKÅDIS", kind: "hook", pitch: [20, 40], facing: "back", face: [-40, -30, 40, 30], active: [[0, 0]], available: [[0, 0], [20, 0], [-20, 0]] }],
  channel: [{ width: 18, height: 12, mount: "adhesive", catches: 2, fits: [{ diameter: 4, count: 6 }] }],
  polish: { asked: 5, kept: 2, sharp: [{}, {}] },
} as unknown as PartBuild["stats"]
const gap = { name: "slide_fit", value_mm: 0.2, how: "a guess", provisional: false, unit: "mm", fit_family: "slide" } as unknown as Project["measurements"][number]
const rack = (more: PartBuild["stats"] = stats, name = "rack"): Part => {
  const plain = part(name, "/rack.glb?run=1")
  return { ...plain, measures: ["slide_fit"], build: { ...plain.build!, stats: more } }
}
const page = (of: Part, measurements = [gap]) => <PartView project={{ ...project("p", "Rack", [of]), measurements }} partName={of.name} onSelectPart={() => {}} onPointAt={() => {}} />
const about = () => within(screen.getByRole("region", { name: "About this part" }))

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }))
})

it("keeps what there is to know about a part in Print, closed, one open at a time", async () => {
  render(page(rack()))
  expect(screen.queryByRole("region", { name: "About this part" })).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
  expect(about().getAllByRole("button", { expanded: false }).map((row) => row.textContent)).toEqual(["Pegboard1 of 3 holes", "Cable channel18 × 12 mm", "Snapsbend to 98%", "Fit gaps1"])
  await userEvent.click(about().getByRole("button", { name: /^Snaps/ }))
  expect(about().getByText("98%")).toBeVisible()
  await userEvent.click(about().getByRole("button", { name: /^Fit gaps/ }))
  expect(about().getByRole("textbox", { name: "slide_fit in millimeters" })).toHaveValue("0.2")
  expect(about().queryByText("98%")).toBeNull()
})

it("shows the sharp edges on the design, and takes the marks off again there", () => {
  render(page(rack()))
  fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
  expect(about().getByText("3 sharp edges")).toBeVisible()
  fireEvent.click(about().getByRole("button", { name: "Show" }))
  expect(screen.getByRole("radio", { name: "Design" })).toBeChecked()
  expect(screen.getByTestId("viewer")).toHaveAttribute("data-sharp", "2")
  expect(screen.getByText("These 3 edges had no room for a chamfer, so they print sharp. 1 of them can’t be marked here.")).toBeVisible()
  fireEvent.click(screen.getByRole("button", { name: "Hide" }))
  expect(screen.getByTestId("viewer")).toHaveAttribute("data-sharp", "0")
  expect(sharpSaid(4, 3, 1, true)).toBe("This edge had no room for a chamfer, so it stays sharp.")
})

it("says nothing about a part there is nothing to know about", () => {
  render(page(rack({ bbox: [80, 60, 20] } as never), []))
  fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
  expect(screen.queryByText("About this part")).toBeNull()
})

it("leads from a fit test that is too tight to the gap itself", () => {
  render(page({ ...rack({ bbox: [80, 60, 20] } as never, "rack_fit_test") }, [{ ...gap, provisional: true }]))
  fireEvent.click(screen.getByRole("button", { name: "Change the gap" }))
  expect(about().getByRole("textbox", { name: "slide_fit in millimeters" })).toBeVisible()
})

it("marks a closed row when something in it needs a look, and says what", async () => {
  const layers = { rule: "snap_layers", severity: "warn" as const, message: "bends across the printed layers" }
  const show = (snaps: unknown[], findings: object[] = []) => {
    const of = rack({ bbox: [80, 60, 20], snaps } as never)
    const view = render(page({ ...of, build: { ...of.build!, findings: findings as never } }, []))
    // Not a problem in Design.
    expect(screen.queryByText(/problem/)).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
    return view
  }
  show([snap]).unmount()
  const often = show([{ ...snap, strain: 0.013 }])
  await userEvent.click(about().getByRole("button", { name: /^Snaps ?Needs a look, bend to 130%/ }))
  expect(about().getByText("Too much for a snap that opens often")).toBeVisible()
  often.unmount()
  show([snap], [layers])
  await userEvent.click(about().getByRole("button", { name: /^Snaps ?Needs a look, bend to 98%/ }))
  expect(about().getByText(/bends across the printed layers and can split/)).toBeVisible()
})

it("credits who made it, also when there is nothing else to know", () => {
  const origin = { host: "nurb.app", id: "k3F9xQ2mPa", version: 2, title: "Shelf", name: "Tom", license: "CC-BY-NC-4.0" }
  render(page({ ...rack({ bbox: [80, 60, 20] } as never), origin }, []))
  fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
  expect(about().getByText("From Tom’s Shelf")).toBeVisible()
  expect(about().getByText("CC BY-NC 4.0")).toBeVisible()
  expect(cameFrom({ ...origin, name: null })).toBe("From a shared link")
})

it("publishing hears which design is open, also when nurb.app answers after it", () => {
  const of = rack()
  const publish = { onPart: vi.fn(), look: vi.fn(), open: false, leave: () => {}, button: () => null, screen: () => null, question: () => null, address: () => null }
  const view = (given?: typeof publish) => <PartView project={project("p", "Rack", [of])} partName={of.name} onSelectPart={() => {}} onPointAt={() => {}} publish={given} />
  const { rerender } = render(view())
  rerender(view(publish))
  expect(publish.onPart).toHaveBeenLastCalledWith(of.id)
})

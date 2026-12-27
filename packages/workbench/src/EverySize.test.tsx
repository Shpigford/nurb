import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Message, Spec } from "@nurb/ui"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Part } from "./api"
import PartView from "./PartView"
import { sizesLast } from "./SizesCard"
import Transcript from "./Transcript"
import { part, project } from "./fixtures"

type Sent = { url: string; name: string; value: number; was: number }
let sent: Sent[]
let said: string[]

const params: Part["params"] = [
  { name: "width", kind: "float", default: 100 },
  { name: "wall", kind: "float", default: 2.4 },
  { name: "depth", kind: "float", default: 70 },
  { name: "height", kind: "float", default: 40 },
  { name: "corner", kind: "float", default: 6 },
  { name: "lid_angle", kind: "float", default: 0, pose: true },
  { name: "grid_x", kind: "int", default: 3 },
  { name: "grid_y", kind: "int", default: 2 },
]
const box = (size: [number, number, number], more: Partial<Part> = {}): Part => {
  const plain = part("tray", "/tray.glb?run=1")
  return { ...plain, id: "part-tray", params, build: { ...plain.build!, stats: { bbox: size } }, ...more }
}
const show = (of: Part, more: Partial<React.ComponentProps<typeof PartView>> = {}, spec?: Spec) => {
  const messages = [{ id: "m1", role: "assistant", content: "Width 100, wall 2.4.", payload: { type: "sizes", part_id: "part-tray", tool: "show_sizes" }, sequence_number: 1 }] as unknown as Message[]
  return render(<PartView project={{ ...project("shop", "Shop", [of]), spec: spec ?? null }} partName="tray" onSelectPart={() => {}} onSay={(text) => said.push(text)} chat={<Transcript messages={messages} />} {...more} />)
}
const line = () => screen.getByRole("group", { name: /^Size (of|inside) the part$/ })
const list = () => within(screen.getByRole("list", { name: /^Sizes of/ }))

beforeEach(() => {
  sent = []
  said = []
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (!url.endsWith("/size")) return new Response("{}", { status: 404 })
    const body = JSON.parse(String(init!.body))
    sent.push({ url, ...body })
    return Response.json({ revision_id: `r${sent.length}`, change: { name: body.name, from: body.was, to: body.value, variant: null } })
  })
})
afterEach(() => vi.unstubAllGlobals())

it("goes through every size with Tab, saves the ones that changed, and ends at the button", async () => {
  show(box([100, 70, 40]))
  await userEvent.click(within(line()).getByRole("textbox", { name: "Width in mm" }))
  await userEvent.tab()
  await userEvent.tab()
  expect(within(line()).getByRole("textbox", { name: "Height in mm" })).toHaveFocus()
  await userEvent.tab()
  // The others step aside for it. The corner comes next in the design, the motion's angle is Move's.
  expect(line()).toHaveTextContent(/^Wallmm$/)
  expect(within(line()).getByRole("textbox", { name: "Wall in mm" })).toHaveFocus()
  await userEvent.keyboard("3")
  await userEvent.tab()
  expect(within(line()).getByRole("textbox", { name: "Corner in mm" })).toHaveFocus()
  await userEvent.tab({ shift: true })
  expect(within(line()).getByRole("textbox", { name: "Wall in mm" })).toHaveFocus()
  await userEvent.tab({ shift: true })
  expect(within(line()).getByRole("textbox", { name: "Height in mm" })).toHaveFocus()
  await userEvent.tab()
  await userEvent.tab()
  await userEvent.tab()
  expect(line()).toHaveAccessibleName("Size of the part")
  expect(screen.getByRole("button", { name: "Print this part" })).toHaveFocus()
  await waitFor(() => expect(sent.map((s) => [s.name, s.was, s.value])).toEqual([["wall", 2.4, 3]]))
})

it("goes back to the line with Escape and changes nothing", async () => {
  show(box([100, 70, 40]))
  await userEvent.click(within(line()).getByRole("textbox", { name: "Height in mm" }))
  await userEvent.tab()
  await userEvent.keyboard("9{Escape}")
  expect(line()).toHaveAccessibleName("Size of the part")
  expect(sent).toEqual([])
})

it("asks nurb for a number that no size of the design is", async () => {
  // Two walls wider than its width.
  show(box([104.8, 70, 40]))
  const width = within(line()).getByRole("textbox", { name: "Width in mm" })
  expect(width).toHaveValue("104.8")
  await userEvent.click(width)
  expect(screen.getByText("nurb will redraw the tray for this")).toBeVisible()
  await userEvent.keyboard("120{Enter}")
  expect(said).toEqual(["Make it 120 mm wide."])
  expect(sent).toEqual([])
  // The part is as it was until nurb has drawn it.
  expect(width).toHaveValue("104.8")
  await userEvent.click(width)
  await userEvent.keyboard("{Enter}")
  expect(said).toHaveLength(1)
})

it("leaves such a number alone where there is nobody to ask, or the plan has fixed it", () => {
  show(box([104.8, 70, 40]), { onSay: undefined }).unmount()
  const { unmount } = show(box([104.8, 70, 40]), { onSay: undefined })
  expect(within(line()).queryByRole("textbox", { name: "Width in mm" })).toBeNull()
  unmount()
  show(box([100, 70, 40], { set_by_plan: ["width"] }))
  expect(within(line()).queryByRole("textbox", { name: "Width in mm" })).toBeNull()
  expect(within(line()).getByRole("textbox", { name: "Depth in mm" })).toBeVisible()
})

it("lists every size in the chat with the numbers as they are now, and saves one from there", async () => {
  show(box([100, 70, 40]))
  expect(screen.queryByText("Width 100, wall 2.4.")).toBeNull()
  expect(list().getAllByRole("listitem").map((row) => row.textContent)).toEqual(["Widthmm", "Wallmm", "Depthmm", "Heightmm", "Cornermm", "Grid×"])
  await userEvent.click(list().getByRole("textbox", { name: "Corner in mm" }))
  await userEvent.keyboard("8{Enter}")
  await userEvent.click(list().getByRole("textbox", { name: "Grid deep" }))
  await userEvent.keyboard("4{Enter}")
  await waitFor(() => expect(sent.map((s) => [s.name, s.value])).toEqual([["corner", 8], ["grid_y", 4]]))
  expect(list().getByRole("textbox", { name: "Corner in mm" })).toHaveValue("8")
})

it("says where a fixed size comes from, and offers to measure a measured one again", async () => {
  const spec = { part_name: "tray", summary: "", dimensions: [{ name: "wall", value_mm: 2.4, how: "measured on your phone, with its case on", source: "measured" }, { name: "corner", value_mm: 6, how: "", source: "standard" }], acceptance: [], params: [] } as unknown as Spec
  show(box([100, 70, 40], { set_by_plan: ["wall", "corner"] }), {}, spec)
  expect(list().queryByRole("textbox", { name: "Wall in mm" })).toBeNull()
  await userEvent.click(list().getByRole("button", { name: /Fixed: ?Wall/ }))
  expect(list().getByText("Measured on your phone, with its case on.")).toBeVisible()
  await userEvent.click(list().getByRole("button", { name: "Measure again" }))
  expect(said).toEqual(["I want to measure the wall again."])
  await userEvent.click(list().getByRole("button", { name: /Fixed: ?Corner/ }))
  expect(list().getByText("Fixed by the plan.")).toBeVisible()
  expect(list().getAllByRole("button", { name: "Measure again" })).toHaveLength(1)
})

it("puts the list under what nurb says about it, and leaves everything else in order", () => {
  const who = (e: string) => (e.startsWith("sizes") ? "sizes" : e.startsWith("nurb") ? "agent" : e.startsWith("you") ? "person" : null)
  expect(sizesLast(["you", "sizes", "nurb: These.", "you", "nurb"], who)).toEqual(["you", "nurb: These.", "sizes", "you", "nurb"])
  expect(sizesLast(["you", "nurb", "sizes", "you 2", "sizes 2"], who)).toEqual(["you", "nurb", "sizes", "you 2", "sizes 2"])
})

const trays = (shared: Part["params"][number]["shared"]) => {
  const tray = box([100, 70, 40], {
    name: "wide_tray",
    params: params.map((p) => (p.name === "height" ? { ...p, shared } : p)),
    shared: [{ name: "system.WALL", kind: "float", default: 2, shared: { file: "system", name: "WALL", plain: true, parts: ["knife_tray", "wide_tray"] } }],
  })
  const messages = [{ id: "m1", role: "assistant", content: "", payload: { type: "sizes", part_id: "part-tray", tool: "show_sizes" }, sequence_number: 1 }] as unknown as Message[]
  return render(<PartView project={{ ...project("shop", "Shop", [tray, part("knife_tray", "/k.glb"), part("spoon_tray", "/s.glb"), { ...part("drawer", "/d.glb"), uses: ["wide_tray"] }]), folder: true }} partName="wide_tray" onSelectPart={() => {}} chat={<Transcript messages={messages} />} />)
}

it("says before typing which parts a shared size changes, and picks them out in the strip", async () => {
  trays({ file: "system", name: "HEIGHT", plain: true, parts: ["knife_tray", "spoon_tray", "wide_tray"] })
  expect(screen.queryByText(/^Changes/)).toBeNull()
  await userEvent.click(within(line()).getByRole("textbox", { name: "Height in mm" }))
  const said = screen.getByText("Changes all 3 trays")
  await userEvent.hover(said)
  expect(screen.getByRole("button", { name: "Knife tray" })).toHaveClass("bg-accent-wash!")
  await userEvent.unhover(said)
  expect(screen.getByRole("button", { name: "Knife tray" })).not.toHaveClass("bg-accent-wash!")
  await userEvent.keyboard("55{Enter}")
  expect(await screen.findByText("Height was 40 mm in 3 trays")).toBeVisible()
  expect(sent.map((s) => [s.name, s.was, s.value])).toEqual([["height", 40, 55]])
  await userEvent.click(within(line()).getByRole("textbox", { name: "Width in mm" }))
  expect(screen.queryByText(/^Changes/)).toBeNull()
})

it("points from a size that follows a shared one to that one", async () => {
  trays({ file: "system", name: "RIM_HEIGHT", plain: false, parts: ["knife_tray", "wide_tray"] })
  await userEvent.click(within(line()).getByRole("textbox", { name: "Height in mm" }))
  expect(screen.getByText("Follows the shared rim height, so change that one")).toBeVisible()
})

it("lists what only the shared file has, and saves it without asking for a build that can't have it", async () => {
  trays(undefined)
  const wall = within(screen.getByRole("list", { name: "Shared by several parts" })).getByRole("textbox", { name: "Wall in mm" })
  await userEvent.click(wall)
  expect(screen.getByText("Changes 2 trays")).toBeVisible()
  await userEvent.keyboard("3{Enter}")
  await waitFor(() => expect(sent.map((s) => [s.name, s.was, s.value])).toEqual([["system.WALL", 2, 3]]))
  expect(await screen.findByText("Wall was 2 mm in 2 trays")).toBeVisible()
})

it("never has two numbers with one name on the line", async () => {
  // A sign: its height goes up the letters, and 7 is what stands off the bed.
  show(box([160, 60, 7], { params: [{ name: "length", kind: "float", default: 160 }, { name: "height", kind: "float", default: 60 }, { name: "plate", kind: "float", default: 4 }] }))
  expect(within(line()).getAllByRole("textbox").map((e) => [e.getAttribute("aria-label"), (e as HTMLInputElement).value])).toEqual([["Length in mm", "160"], ["Height in mm", "60"], ["Thickness in mm", "7"]])
  await userEvent.click(within(line()).getByRole("textbox", { name: "Thickness in mm" }))
  await userEvent.keyboard("9{Enter}")
  expect(said).toEqual(["Make it 9 mm thick."])
})

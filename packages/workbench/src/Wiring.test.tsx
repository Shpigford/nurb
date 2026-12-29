import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ComponentProps } from "react"
import * as motion from "motion/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { AssemblyPlan, AssemblyStep, Part } from "./api"
import AssembleView from "./AssembleView"
import LooseWire from "./LooseWire"
import WireList from "./WireList"

vi.mock("motion/react", async (original) => ({ ...(await original<object>()) }))

const step = (heading: string, text: string, more: Partial<AssemblyStep> = {}): AssemblyStep => ({ id: more.wire ? `wire-${more.wire}` : text, heading, text, uses: [], pictures: [{ url: `/s/${heading}.png`, label: "" }], hardware: [], ...more })
const wire = (n: number, heading: string, text: string) => step(heading, text, { wire: n, more: "Then tug gently.", says: "Under screw 1.", pictures: [{ url: `/s/${heading}.png`, label: "", fits: true }] })
const PLAN: AssemblyPlan = {
  title: "Plant",
  steps: [step("Parts", "Get these ready."), wire(1, "1", "Black wire: under the screw marked GND."), step("2", "Push both cables through the back."), wire(2, "3", "Yellow wire: under the screw marked 1."), step("4", "Close it with the back."), step("Done", "That is the whole Plant.")],
  needs: { pieces: [{ name: "Back", count: 1 }], things: [] },
  wires: [{ title: "Soil sensor", rows: [{ n: 1, colors: ["#23282f"], edge: "#050608", name: "GND", to: "screw GND" }, { n: 2, colors: ["#f6be14"], edge: "#9a7204", name: "AOUT", to: "screw 1" }] }],
}
let plan: AssemblyPlan
const asked: string[] = []
let images: { src: string; onload: (() => void) | null; onerror: (() => void) | null }[]

/** Answers with the steps, and keeps where somebody is in them. */
const engine = async (url: string, init?: RequestInit) => {
  if (url.endsWith("/place")) plan = { ...plan, place: { ...JSON.parse(String(init?.body)), moved: (plan.place?.moved ?? 0) + 1 } }
  return new Response(JSON.stringify(plan))
}

beforeEach(() => {
  plan = PLAN
  asked.length = 0
  images = []
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) })
  vi.stubGlobal("fetch", engine)
  vi.stubGlobal("Image", class { onload = null; onerror = null; src = ""; constructor() { images.push(this) } })
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(716)
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(650)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const part = { id: "p", name: "plant", title: null, params: [], overrides: {}, revision: 1, uses: ["back"], build: { id: "r1", status: "ok", glb_url: "/p.glb", stats: {} } } as unknown as Part
const onAsk = vi.fn()
const view = (over: Partial<ComponentProps<typeof AssembleView>> = {}) => (
  <AssembleView part={part} projectId="p1" named={(n) => n} values={{}} building={false} hardware={[]} savedHardware={null} onInstructions={async () => {}} onDesign={() => {}} onAsk={onAsk} {...over} />
)
const list = () => within(screen.getByRole("complementary")).getAllByRole("listitem").map((li) => li.textContent + (li.getAttribute("aria-current") ? " now" : "") + (within(li).queryByRole("img", { name: "Connected" }) ? " in" : ""))

it("shows the wires beside their steps, and the pieces beside the others", async () => {
  render(view())
  await screen.findByText("Get these ready.")
  expect(list()).toEqual(["Back×1"])
  await userEvent.keyboard("{ArrowRight}")
  expect(screen.getByText("Then tug gently.")).toBeInTheDocument()
  expect(list()).toEqual(["GNDscrew GND now", "AOUTscrew 1"])
  await userEvent.keyboard("{ArrowRight}")
  expect(list()).toEqual(["GNDscrew GND in", "AOUTscrew 1"])
  await userEvent.keyboard("{ArrowRight}")
  expect(list()).toEqual(["GNDscrew GND in", "AOUTscrew 1 now"])
  await userEvent.keyboard("{ArrowRight}")
  expect(list()).toEqual(["Back×1"])
})

it("puts two soldered wires in at once, counts their joints, and holds one that looks different against three", async () => {
  const fits = (...urls: string[]) => urls.map((url) => ({ url, label: "", fits: true }))
  plan = {
    ...PLAN,
    steps: [
      step("1", "Cut two wires.", { wires: [], pictures: fits("/s/1.png") }),
      step("2", "Black and yellow wires: board to screen.", { wire: 1, wires: [1, 2], pictures: fits("/s/2.png") }),
      step("3", "Turn both boards over and solder the 2 wires.", { more: "Every hole with a wire end in it gets a joint.", wires: [1, 2], joints: 4, compare: { text: "Compare it with these.", more: "Both can be done again." }, pictures: fits("/s/3.png", "/s/3b.png") }),
      step("4", "Close it with the back."),
    ],
  }
  render(view())
  await screen.findByText(/Cut two wires/)
  expect(list()).toEqual(["GNDscrew GND", "AOUTscrew 1"])
  await userEvent.keyboard("{ArrowRight}")
  expect(list()).toEqual(["GNDscrew GND now", "AOUTscrew 1 now"])
  await userEvent.keyboard("{ArrowRight}")
  expect(list()).toEqual(["GNDscrew GND now", "AOUTscrew 1 now"])
  expect(screen.getByRole("button", { name: "All 4 look like that" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "One looks different" }))
  expect(screen.getByText("Compare it with these.")).toBeInTheDocument()
  expect(screen.queryByText("Every hole with a wire end in it gets a joint.")).toBeNull()
  await waitFor(() => expect(images.some((i) => i.src.startsWith("/s/3b.png"))).toBe(true))
  await userEvent.click(screen.getByRole("button", { name: "Fixed, all 4 are good" }))
  expect(screen.getByText("4. Close it with the back.")).toBeInTheDocument()
})

it("asks for a picture of its own size, and keeps the last one until the next is here", async () => {
  plan = { ...PLAN, steps: [wire(1, "1", "Black wire."), wire(2, "2", "Yellow wire."), step("Done", "That is it.")] }
  render(view())
  await screen.findByText(/Black wire/)
  const load = (url: string) => act(async () => images.filter((i) => i.src.includes(url)).forEach((i) => i.onload?.()))
  // One for the page, and one of those it gets ready ahead.
  await waitFor(() => expect(images.filter((i) => i.src === "/s/1.png?theme=light&w=704&h=640")).toHaveLength(2))
  await load("/s/1.png")
  expect(screen.getByRole("img", { name: "Black wire. Under screw 1. Then tug gently." })).toHaveAttribute("width", "704")
  fireEvent.click(screen.getByRole("button", { name: "Next" }))
  expect(screen.getByRole("img", { name: /^Black wire/ })).toBeInTheDocument()
  await waitFor(() => expect(images.filter((i) => i.src.startsWith("/s/2.png")).length).toBeGreaterThan(0))
  await load("/s/2.png")
  expect(screen.getByRole("img", { name: /^Yellow wire/ })).toBeInTheDocument()
})

it("says what is wrong with the wiring in place of the steps, and offers the chat", async () => {
  plan = { title: "", steps: [], needs: { pieces: [], things: [] }, trouble: "The signal of the soil sensor touches plus." }
  render(view())
  expect(await screen.findByText("The signal of the soil sensor touches plus.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Download PDF" })).toBeDisabled()
  await userEvent.click(screen.getByRole("button", { name: "Ask for a fix" }))
  expect(onAsk).toHaveBeenCalledWith("Fix the wiring: The signal of the soil sensor touches plus.")
})

it("shows where a loose wire is, with the caller's own buttons", async () => {
  const bodies: string[] = []
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    bodies.push(`${url} ${init.body}`)
    return new Response(JSON.stringify({ title: "Tug both pump wires.", more: "Unplug USB first.", says: "Loose: copper shows.", url: "/w/5-6.png", wires: PLAN.wires }))
  })
  const onWires = vi.fn()
  render(<LooseWire part={part} projectId="p1" wires={[5, 6]} onWires={onWires}><button type="button">Try the pump</button></LooseWire>)
  expect(await screen.findByText("Tug both pump wires.")).toBeInTheDocument()
  expect(bodies).toEqual(['/api/parts/p/wiring {"wires":[5,6],"closed":true}'])
  await waitFor(() => expect(images.some((i) => i.src === "/w/5-6.png?theme=light&w=704&h=640")).toBe(true))
  await act(async () => images.forEach((i) => i.onload?.()))
  expect(screen.getByRole("img", { name: "Tug both pump wires. Loose: copper shows. Unplug USB first." })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Try the pump" })).toBeInTheDocument()
  expect(onWires).toHaveBeenCalledWith(PLAN.wires)
})

it("marks several wires that are in already", () => {
  render(<WireList groups={PLAN.wires!} now={[1, 2]} next={Infinity} />)
  const rows = screen.getAllByRole("listitem")
  expect(rows.map((row) => row.getAttribute("aria-current"))).toEqual(["step", "step"])
  expect(screen.getAllByRole("img", { name: "Connected" })).toHaveLength(2)
})

it("stays at a wire whose color somebody corrected", async () => {
  const { rerender } = render(view())
  await screen.findByText("Get these ready.")
  await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
  expect(screen.getByText(/Yellow wire/)).toBeInTheDocument()
  plan = { ...plan, steps: PLAN.steps.map((s) => (s.wire === 2 ? { ...s, text: "Blue wire: under the screw marked 1." } : s)) }
  rerender(view({ part: { ...part, build: { ...part.build!, id: "r2" } } }))
  expect(await screen.findByText("3. Blue wire: under the screw marked 1.")).toBeInTheDocument()
})

it("draws a wire once, and not for somebody who wants less motion", async () => {
  const quiet = vi.spyOn(motion, "useReducedMotion").mockReturnValue(false)
  const ways: string[] = []
  plan = { ...PLAN, steps: [step("Parts", "Get these ready."), { ...wire(1, "1", "Black wire."), draws: true }, { ...wire(2, "2", "Yellow wire."), draws: true }, step("Done", "That is it.")] }
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (!url.includes("/way")) return engine(url, init)
    ways.push(url)
    // The second one has no way to draw, and its picture is there all the same.
    return url.includes("w=") && ways.length === 1 ? new Response(JSON.stringify({ lines: [{ d: "M0 0L9 9", color: "#23282f" }], width: 5 })) : new Response("{}", { status: 404 })
  })
  const arrive = () => act(async () => images.forEach((i) => i.src && i.onload?.()))
  // Pictures come once they are asked for, which is a moment after the step is there.
  const seen = (name: RegExp) => waitFor(async () => {
    await arrive()
    expect(screen.getByRole("img", { name })).toBeInTheDocument()
  })
  const first = render(view())
  await screen.findByText("Get these ready.")
  fireEvent.click(screen.getByRole("button", { name: "Next" }))
  await screen.findByText(/Black wire/)
  await waitFor(() => expect(images.some((i) => i.src.endsWith("&bare=1"))).toBe(true))
  await arrive()
  expect(ways).toEqual(["/s/way?w=704&h=640"])
  expect(screen.getByTestId("wire-drawing").querySelector("path")).toHaveAttribute("stroke", "#23282f")
  await waitFor(() => expect(screen.queryByTestId("wire-drawing")).toBeNull(), { timeout: 2000 })
  fireEvent.click(screen.getByRole("button", { name: "Next" }))
  await waitFor(() => expect(ways).toHaveLength(2))
  await seen(/^Yellow wire/)
  expect(screen.queryByTestId("wire-drawing")).toBeNull()
  // Back to a wire that drew itself already.
  fireEvent.click(screen.getByRole("button", { name: "Back" }))
  await seen(/^Black wire/)
  expect(ways).toHaveLength(2)
  first.unmount()
  quiet.mockReturnValue(true)
  render(view())
  await screen.findByText(/Black wire/)
  await seen(/^Black wire/)
  expect(ways).toHaveLength(2)
})

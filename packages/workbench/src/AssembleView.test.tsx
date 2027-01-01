import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ComponentProps } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { AssemblyStep, Part, Place } from "./api"
import AssembleView, { inPlace } from "./AssembleView"
import PartView from "./PartView"
import { part as fixture, project } from "./fixtures"
import { FakeSocket, installSocket } from "./socket-stub"

vi.mock("@nurb/ui", async (original) => ({ ...(await original<object>()), ViewerIsland: () => <div data-testid="viewer" /> }))

const step = (heading: string, text: string, uses: string[] = []): AssemblyStep => ({ id: text, heading, text, uses, pictures: [{ url: `/s/${heading}.png`, label: "" }], hardware: [] })
const STEPS = [
  step("Parts", "Print these first."),
  step("1", "Start with the Body.", ["Body"]),
  { ...step("2", "Add the Lid. Fasten it with 4 screws.", ["Lid", "M3 × 8 mm screw"]), hardware: [{ url: "/s/h.png", count: 4, name: "M3 x 8 mm screw" }] },
  step("Done", "That is the whole Box."),
]
const screws = [{ kind: "screw" as const, size: "M3", length: 8, name: "M3 × 8 mm screw", count: 4 }]
let steps: AssemblyStep[]
let refused: string | null
/** What the engine says that the moves belong to. */
let moving: string | undefined
/** What the engine keeps. */
let place: Place | null
beforeEach(() => {
  place = null
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) })
  steps = STEPS
  refused = null
  moving = undefined
  installSocket()
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.endsWith("/place")) {
      if (init?.method === "POST") place = { ...JSON.parse(String(init.body)), moved: (place?.moved ?? 0) + 1 }
      return new Response(JSON.stringify({ place }))
    }
    if (!url.endsWith("/steps")) return new Response("{}", { status: 404 })
    if (refused) return new Response(JSON.stringify({ error: refused }), { status: 409 })
    return new Response(JSON.stringify({ title: "Box", place, steps, moving, ...(moving ? { moves: "/moves", shapes: "/shapes" } : {}), needs: { pieces: [{ name: "Body", count: 1 }, { name: "Lid", count: 1 }], things: [{ name: "AA battery", count: 8 }, { name: "Glue", count: 0 }] } }))
  })
})
afterEach(() => vi.unstubAllGlobals())

const box = { id: "p-box", name: "box", title: null, params: [], overrides: {}, revision: 1, uses: ["body", "lid"], build: { id: "r1", status: "ok", glb_url: "/box.glb", stats: { hardware: screws } } } as unknown as Part
const onInstructions = vi.fn(async () => {})
const view = (over: Partial<ComponentProps<typeof AssembleView>> = {}) => (
  <AssembleView part={box} projectId="p1" named={(n) => n[0].toUpperCase() + n.slice(1)} values={{}} building={false} hardware={screws} savedHardware={null}
    onInstructions={onInstructions} onDesign={() => {}} {...over} />
)
const marked = () => screen.getAllByRole("listitem").filter((li) => li.getAttribute("aria-current") === "step").map((li) => li.textContent)

// The step before had them plug it into a charger, and nurb still waited for the cable that it had told them to pull.
it("lets somebody try it without the computer, and asks about a cable only when one comes in", async () => {
  steps = [step("1", "Plug the USB charger into the Uno."), { ...step("2", "Try it."), try: ["Hold the probe in air.", "The light flashes."] }, step("Done", "That is the whole reminder.")]
  const desk = (at: string) => ({ board: { state: "which", says: "", board: "Arduino Uno", things: 1, which: 3, step: at }, that: vi.fn() }) as unknown as ComponentProps<typeof AssembleView>["desk"]
  const wired = { ...box, build: { ...box.build, stats: { hardware: screws, circuit: { programs: [{ own: true }], findings: [], joins: [], devices: [] } } } } as unknown as Part
  const { rerender } = render(view({ desk: desk("push"), part: wired }))
  await userEvent.click(await screen.findByRole("button", { name: "Next" }))
  expect(await screen.findByText("Hold the probe in air.")).toBeInTheDocument()
  expect(screen.queryByText("Which one is it?")).toBeNull()
  expect(screen.getByRole("button", { name: "Next" })).toBeEnabled()
  rerender(view({ desk: desk("yes"), part: wired }))
  expect(await screen.findByRole("button", { name: "Yes, connect to it" })).toBeInTheDocument()
})

it("opens on the steps, marks what each one uses, and goes by arrow", async () => {
  render(view())
  expect(await screen.findByText("Print these first.")).toBeInTheDocument()
  const card = screen.getByRole("complementary", { name: "What you need" })
  expect(card).toHaveTextContent("Pieces of BoxBody×1Lid×1You’ll also needAA battery×8GlueM3 × 8 mm screw×4")
  expect(marked()).toEqual([])
  expect(screen.getByRole("button", { name: "Next" })).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  expect(screen.getByText("Step 2 of 2")).toBeInTheDocument()
  expect(marked()).toEqual(["Lid×1", "M3 × 8 mm screw×4"])
  // A click on the page takes the focus off the buttons, and the arrows still work.
  ;(document.activeElement as HTMLElement).blur()
  await userEvent.keyboard("{ArrowLeft}")
  expect(marked()).toEqual(["Body×1"])
  await userEvent.click(within(card).getByRole("button", { name: "Download PDF" }))
  expect(onInstructions).toHaveBeenCalled()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  // The last page counts the screws on the card, and a screen reader hears that it is done.
  expect(screen.getByText("Now stand back and look at it.")).toHaveAttribute("aria-hidden", "true")
  expect(screen.getByText("Any screws left over? There shouldn’t be. This took all 4.")).toBeInTheDocument()
  expect(screen.getByText("All 2 steps done. That is the whole Box.")).toHaveAttribute("role", "status")
  await userEvent.click(screen.getByRole("button", { name: "Start over" }))
  expect(screen.getByText("Print these first.")).toBeInTheDocument()
})

it("opens where the person left off, and at the start once that step is another one", async () => {
  const first = render(view())
  await screen.findByText("Print these first.")
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  first.unmount()
  const again = render(view())
  expect(await screen.findByText("Step 2 of 2")).toBeInTheDocument()
  again.unmount()
  steps = [STEPS[0], STEPS[1], step("2", "Add 2 x Lid.", ["Lid"]), STEPS[3]]
  render(view())
  expect(await screen.findByText("Print these first.")).toBeInTheDocument()
})

it("follows a phone that went on, and never goes back by what it said itself", async () => {
  render(view())
  await screen.findByText("Print these first.")
  await userEvent.keyboard("{ArrowRight}")
  await waitFor(() => expect(place?.moved).toBe(1))
  const says = (place: Place) => act(() => FakeSocket.instances.at(-1)!.emit({ kind: "place", id: "p-box", project_id: "p1", place }))
  says({ step: STEPS[2].text, n: 2, of: 2, moved: 5 })
  expect(screen.getByText("Step 2 of 2")).toBeInTheDocument()
  says({ step: STEPS[1].text, n: 1, of: 2, moved: 4 })
  expect(screen.getByText("Step 2 of 2")).toBeInTheDocument()
  says({ step: "a last page with another name", end: "last", moved: 6 })
  expect(screen.getByText("Now stand back and look at it.")).toBeInTheDocument()
})

it("never takes the keyboard from somebody who types", async () => {
  render(<><textarea aria-label="Chat" />{view()}</>)
  screen.getByRole("textbox", { name: "Chat" }).focus()
  await screen.findByText("Print these first.")
  expect(screen.getByRole("textbox", { name: "Chat" })).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  expect(screen.getByText("Print these first.")).toBeInTheDocument()
})

it("says what the engine is on, then why there are no steps, and tries again", async () => {
  refused = "The kernel stopped."
  render(view({ progress: { doing: "ordering", name: null, done: 12, total: 80 }, expected: [{ part: "body" }, { part: "lid" }, { part: "lid" }] }))
  expect(screen.getByText("Working out the order")).toBeInTheDocument()
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "12")
  expect(screen.getByRole("complementary")).toHaveTextContent("Body×1Lid×2")
  expect(await screen.findByText("The kernel stopped.")).toBeInTheDocument()
  refused = null
  await userEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(await screen.findByText("Print these first.")).toBeInTheDocument()
})

it("works the steps out again when the engine lost its pictures, and only then says that they did not load", async () => {
  let asked = 0
  const rest = fetch
  vi.stubGlobal("fetch", async (url: string) => (asked++, rest(url)))
  render(view())
  const picture = () => screen.findByAltText("Print these first.")
  const was = await picture()
  fireEvent.error(was)
  expect(screen.queryByRole("alert")).toBeNull()
  await waitFor(() => expect(asked).toBe(2))
  await waitFor(() => expect(was).not.toBeInTheDocument())
  fireEvent.error(await picture())
  expect(screen.getByRole("alert")).toHaveTextContent("The pictures did not load.")
  await userEvent.click(screen.getByRole("button", { name: "Try again" }))
  await waitFor(() => expect(asked).toBe(3))
  expect(screen.queryByRole("alert")).toBeNull()
  fireEvent.load(await picture())
  expect(screen.queryByRole("status", { name: "Drawing the picture" })).toBeNull()
})

/** Runs `then` the moment the steps are on the page, before React gets to its effects. */
function atOnce(then: () => void) {
  const seen = new MutationObserver(() => {
    if (!screen.queryByAltText("Print these first.")) return
    seen.disconnect()
    then()
  })
  seen.observe(document.body, { childList: true, subtree: true })
}

it("remembers a picture that failed the moment the steps came", async () => {
  let asked = 0
  const rest = fetch
  vi.stubGlobal("fetch", async (url: string) => (asked++, rest(url)))
  atOnce(() => screen.getByAltText("Print these first.").dispatchEvent(new Event("error")))
  render(view())
  await waitFor(() => expect(asked).toBe(2))
  await waitFor(() => expect(screen.getByRole("button", { name: "Download PDF" })).toBeEnabled())
  fireEvent.error(screen.getByAltText("Print these first."))
  expect(await screen.findByRole("alert")).toHaveTextContent("The pictures did not load.")
  expect(asked).toBe(2)
})

it("has the keyboard on Next, and the arrows, the moment the steps come", async () => {
  let focused: Element | null = null
  atOnce(() => {
    focused = document.activeElement
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }))
  })
  render(view())
  await screen.findByText("Step 1 of 2")
  expect(focused).toBe(screen.getByRole("button", { name: "Next" }))
})

const base = fixture("lid", "/lid.glb")
const shown = (over: Partial<Part>, stats: object = {}) =>
  render(<PartView project={project("p1", "First", [{ ...base, ...over, build: { ...base.build!, ...over.build, stats: { ...base.build!.stats, ...stats } } }])} partName="lid" chat={<textarea aria-label="Chat" />} />)
const offers = () => screen.getAllByRole("radio").map((r) => r.textContent)

it("is offered only for a part with something to put together, by what its build says", () => {
  for (const [over, stats, expected] of [
    [{}, {}, false],
    [{}, { assembles: false }, false],
    [{ uses: ["foot"] }, { assembles: false }, false], // one piece on a desk
    [{ uses: ["foot"] }, {}, true], // built before the build said so
    [{}, { hardware: screws }, true],
    [{}, { joint: "pins" }, true],
    [{}, { assembles: true }, true],
  ] as const) {
    const { unmount } = shown(over as Partial<Part>, stats)
    expect(offers()).toEqual(expected ? ["Design", "Print", "Assemble"] : ["Design", "Print"])
    unmount()
  }
})

it("takes the design's place with the switch as the way out", async () => {
  shown({}, { assembles: true })
  await userEvent.click(screen.getByRole("radio", { name: "Assemble" }))
  expect(await screen.findByText("Print these first.")).toBeInTheDocument()
  expect(screen.queryByTestId("viewer")).toBeNull()
  expect(screen.queryByRole("complementary", { name: "Size and printing" })).toBeNull()
  expect(screen.getByRole("textbox", { name: "Chat" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("radio", { name: "Print" }))
  expect(screen.getByRole("complementary", { name: "Print" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("radio", { name: "Design" }))
  expect(screen.getByTestId("viewer")).toBeInTheDocument()
})

it("calls the middle view Make for every part of a project with a piece that is not printed", () => {
  const base = fixture("lid", "/lid.glb")
  const wood = { ...fixture("stool", "/stool.glb"), build: { ...base.build!, stats: { making: { printed: 1, rows: [] } } } }
  const shown = (parts: Part[], open: string) => render(<PartView project={project("p1", "First", parts)} partName={open} chat={<textarea aria-label="Chat" />} />)
  const first = shown([base, wood], "stool")
  expect(offers()).toEqual(["Design", "Make"])
  expect(screen.getByRole("button", { name: "Make this" })).toBeInTheDocument()
  first.unmount()
  // The lid itself is a print, and its button says so.
  const second = shown([base, wood], "lid")
  expect(offers()).toEqual(["Design", "Make"])
  expect(screen.getByRole("button", { name: "Print this part" })).toBeInTheDocument()
  second.unmount()
  shown([base], "lid")
  expect(offers()).toEqual(["Design", "Print"])
})

it("shows every bought thing of an electronics project with its picture, name and count", async () => {
  steps = [
    { ...step("Parts", "Get these ready."), pictures: [{ url: "/s/print.png", label: "Print 1 part" }, { url: "/s/buy.png", label: "Buy these" }],
      groups: [{ title: "Print 1 part", text: "1 × Box." }, { title: "Have these at hand", text: "1 Pico. Not in the picture: 3 jumper wires.", each: true }],
      things: [{ url: "/s/pico.png", count: 1, name: "Raspberry Pi Pico H" }, { url: "/s/jumper.png", count: 3, name: "Jumper wire, pin to socket" }] },
    step("1", "Start with the Body."),
  ]
  render(view())
  const list = await screen.findByRole("list", { name: "Have these at hand" })
  expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Raspberry Pi Pico H", "3 × Jumper wire, pin to socket"])
  expect([...list.querySelectorAll("img")].map((img) => img.getAttribute("src"))).toEqual([expect.stringContaining("/s/pico.png"), expect.stringContaining("/s/jumper.png")])
  expect(screen.queryByText(/Not in the picture/)).toBeNull()
})

it("shows what to check before buying in words alone, since there is no picture of it", async () => {
  steps = [
    { ...step("Parts", "Get these ready."), pictures: [{ url: "/s/print.png", label: "Print 1 part" }],
      groups: [{ title: "Print 1 part", text: "1 × Box." }, { title: "Check before you buy", text: "Look on the package for the current." }, { title: "Not needed any more", text: "Round magnets: The box is heavy enough." }] },
    step("1", "Start with the Body."),
  ]
  render(view())
  expect(await screen.findByText("Look on the package for the current.")).toBeInTheDocument()
  expect(screen.getByText("Round magnets: The box is heavy enough.")).toBeInTheDocument()
})

it("shows no wire of a board that isn't soldered yet, and none as done", async () => {
  steps = [
    { ...step("1", "Order your board."), board: true }, { ...step("2", "Push the Pico into its sockets."), arrived: true }, { ...step("3", "Solder the pins."), joints: 6 },
    { ...step("4", "Plug in the soil sensor."), wires: [3, 4] }, { ...step("5", "Red pump wire."), wire: 7 },
  ]
  const rows = [3, 4, 7].map((n) => ({ n, colors: ["#000000"], edge: "#000000", name: `Wire ${n}`, to: "GND" }))
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ title: "Box", steps, wires: [{ title: "Soil sensor, at Soil", rows }], needs: { pieces: [{ name: "Body", count: 1 }], things: [] } })))
  render(view())
  await screen.findByText(/Order your board/)
  for (const said of [/Push the Pico/, /Solder the pins/]) {
    await userEvent.keyboard("{ArrowRight}")
    screen.getByText(said)
    expect(screen.queryByText("Wire 3")).toBeNull()
  }
  await userEvent.keyboard("{ArrowRight}")
  expect(screen.getByText("Wire 3")).toBeInTheDocument()
  expect(marked()).toHaveLength(2)
})

it("goes back to the order when the design no longer is the board somebody solders", async () => {
  steps = [{ ...step("1", "Order your board."), board: true }, { ...step("2", "Push the Pico into its sockets."), arrived: true }]
  const side = { number: 1, ordered: true, file: "box-board-1.zip", said: "Made for the design before", now: "Made for the design as it is now" }
  let board: object = { size: [60, 46], number: 1, saved: true, ordered: "PCBWay", before: null, makers: [], pictures: "/b", file: "box-board-1.zip", words: ["Soil"], rows: ["2 long rows"], pins: [3], holes: 47, corners: 4, thick: 1.6, missing: null }
  vi.stubGlobal("fetch", async (url: string) => new Response(JSON.stringify(url.endsWith("/own-board") ? board : { title: "Box", steps, needs: { pieces: [{ name: "Body", count: 1 }], things: [] } })))
  const { rerender } = render(view({ onKeepFile: vi.fn() }))
  await userEvent.click(await screen.findByRole("button", { name: "It’s here" }))
  await screen.findByText(/Push the Pico/)
  board = { ...board, number: 2, saved: false, ordered: null, before: side, file: "box-board-2.zip" }
  rerender(view({ onKeepFile: vi.fn(), part: { ...box, revision: 2, build: { ...box.build!, id: "r2" } } }))
  await screen.findByRole("button", { name: "Go back to board 1" })
})

it("counts as built only for somebody who stayed on the steps, and asks under the finished thing", async () => {
  const onBuilt = vi.fn()
  vi.useFakeTimers({ shouldAdvanceTime: true })
  try {
    render(view({ onBuilt, closing: <p>Publish it?</p> }))
    await screen.findByText("Print these first.")
    const go = (key: string) => fireEvent.keyDown(window, { key })
    // Looking ahead goes to the end too.
    for (let n = 0; n < 3; n++) go("ArrowRight")
    expect(screen.getByText("Publish it?")).toBeInTheDocument()
    expect(onBuilt).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Start over" }))
    expect(screen.queryByText("Publish it?")).toBeNull()
    go("ArrowRight")
    vi.advanceTimersByTime(11_000)
    go("ArrowRight")
    go("ArrowRight")
    expect(onBuilt).toHaveBeenCalledExactlyOnceWith(2)
  } finally {
    vi.useRealTimers()
  }
})

// After an update nurb builds the same shape again by itself, and the page went pale over a film for as long as that took.
it("stays as it is while the same shape is built again, and says so when it is another one", async () => {
  const built = (id: string, glb: string) => ({ ...box, build: { ...box.build, id, glb_url: glb } }) as unknown as Part
  const waits = () => document.querySelector(".opacity-45") !== null
  const { rerender } = render(view())
  await screen.findByText("Print these first.")
  await waitFor(() => expect(waits()).toBe(false))
  steps = [step("Parts", "Have these at hand."), ...STEPS.slice(1)]
  rerender(view({ part: built("r2", "/box.glb") }))
  expect(waits()).toBe(false)
  expect(await screen.findByText("Have these at hand.")).toBeInTheDocument()
  rerender(view({ part: built("r3", "/other.glb") }))
  expect(waits()).toBe(true)
  await waitFor(() => expect(waits()).toBe(false))
})

// The engine had let go of the steps, and getting them again took the button away from a film that was there.
it("keeps the button for the film while it gets lost pictures again", async () => {
  moving = "one"
  const engine = fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (url.startsWith("/moves") ? new Response('{"state":"working"}') : engine(url, init)))
  render(view())
  const button = () => screen.getByRole("button", { name: "Watch it go together" })
  await waitFor(() => expect(button()).toBeEnabled())
  let answer = () => {}
  const rest = fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url.endsWith("/steps")) await new Promise<void>((done) => (answer = done))
    return rest(url, init)
  })
  const was = screen.getByAltText("Print these first.")
  fireEvent.error(was)
  await act(() => new Promise((done) => setTimeout(done, 20)))
  expect(button()).toBeEnabled()
  answer()
  await waitFor(() => expect(was).not.toBeInTheDocument())
  expect(button()).toBeEnabled()
})

// A design without hardware had a new empty list for it each time, and every redraw of the page flashed all pictures.
it("asks for no picture again when the page is drawn again, or when the same shape is built again", async () => {
  const sources = vi.spyOn(HTMLImageElement.prototype, "src", "set")
  const built = (id: string) => ({ ...box, build: { ...box.build, id, stats: {} } }) as unknown as Part
  moving = "one"
  const from = (n: number) => (steps = STEPS.map((one) => ({ ...one, pictures: one.pictures.map((picture) => ({ ...picture, url: `/steps/r${n}${picture.url}` })) })))
  from(1)
  const { rerender } = render(view({ part: built("r1"), hardware: [] }))
  await screen.findByText("Print these first.")
  await act(() => new Promise((done) => setTimeout(done, 50)))
  const shown = [...document.querySelectorAll("figure img")]
  const asked = sources.mock.calls.length
  for (let n = 2; n < 12; n++) {
    from(n)
    rerender(view({ part: built(n < 7 ? "r1" : `r${n}`), hardware: [] }))
    await act(() => new Promise((done) => setTimeout(done, 5)))
  }
  expect([...document.querySelectorAll("figure img")]).toEqual(shown)
  expect(sources.mock.calls.length).toBe(asked)
  sources.mockRestore()
})

it("ticks off a thing once no later step takes it, and not for the page that lists everything", () => {
  const some = [step("Parts", "Get these ready.", ["Body", "Lid", "Screw", "Foot"]), step("1", "Body first.", ["Body", "Screw"]), step("2", "Add the lid.", ["Lid", "Screw"]), step("Done", "That is all.")]
  expect([0, 1, 2, 3].map((at) => inPlace(some, at))).toEqual([[], [], ["Body"], ["Body", "Screw", "Lid"]])
})

import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import type { WireCheck } from "./api"
import AssemblySteps, { clock } from "./AssemblySteps"
import { heldAt } from "./useServo"
import { askAbout } from "./useWay"

afterEach(() => vi.unstubAllGlobals())

const step = (n: number) => ({ heading: String(n), text: `Step ${n}`, pictures: [{ url: `/s/${n}/0.png`, label: "" }], hardware: [], uses: [] })

it("has the next steps drawn while this one is read, one at a time, and says when a picture is still coming", async () => {
  const asked: { src: string; done: () => void }[] = []
  class Ahead {
    onload = () => {}
    onerror = () => {}
    set src(src: string) {
      asked.push({ src: src.replace(/\?.*/, "").replace(/^https?:\/\/[^/]+/, ""), done: () => this.onload() })
    }
  }
  vi.stubGlobal("Image", Ahead)
  const steps = [1, 2, 3, 4, 5].map(step)
  const at = (n: number) => <AssemblySteps projectId="p1" steps={steps} at={n} onStep={() => {}} onRetry={() => {}} />
  const { rerender, container } = render(at(0))
  const finish = () => act(async () => asked.at(-1)!.done())
  expect(asked.map((a) => a.src)).toEqual(["/s/1/0.png"])
  await finish()
  await finish()
  await finish()
  expect(asked.map((a) => a.src)).toEqual(["/s/1/0.png", "/s/2/0.png", "/s/3/0.png"])
  // Going on starts from there, and nothing carries on for the step that was left.
  rerender(at(3))
  expect(asked.at(-1)!.src).toBe("/s/4/0.png")

  // Not for the half second that most take.
  expect(container.querySelector(".animate-spin, [class*=animate-spin]")).toBeNull()
  await vi.waitFor(() => expect(container.querySelector(".animate-spin, [class*=animate-spin]")).not.toBeNull())
  fireEvent.load(screen.getByAltText("Step 4"))
  expect(container.querySelector("[class*=animate-spin]")).toBeNull()
})

it("shows a picture at once, and then one with as many pixels as its window has on this screen", async () => {
  const asked: { src: string; done: () => void }[] = []
  vi.stubGlobal("Image", class {
    onload = () => {}
    set src(src: string) {
      if (src) asked.push({ src: src.replace(/.*\?theme=light/, ""), done: () => this.onload() })
    }
  })
  vi.stubGlobal("devicePixelRatio", 2)
  let wide = 640
  let grew = () => {}
  vi.stubGlobal("ResizeObserver", class { constructor(seen: () => void) { grew = seen } observe() {} disconnect() {} })
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => wide)
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(500)
  const { container } = render(<AssemblySteps projectId="p1" steps={[step(1)]} at={0} onStep={() => {}} onRetry={() => {}} />)
  // What is seen: all but the ones that wait to be loaded or have faded away.
  const seen = () => [...container.querySelectorAll("figure img:not(.opacity-0)")].map((one) => one.getAttribute("src")!.replace(/.*\?theme=light/, ""))
  const load = () => container.querySelectorAll("figure img").forEach((one) => fireEvent.load(one))
  const finish = () => act(async () => asked.at(-1)!.done())
  load()
  expect(seen()).toEqual([""])
  await finish()
  expect(asked.at(-1)!.src).toBe("&room=1280x1024")
  await finish()
  // The soft one stays until the sharp one is loaded.
  expect(seen()).toEqual([""])
  load()
  expect(seen()).toEqual(["&room=1280x1024"])
  // A larger window keeps the one it has until the next is here.
  wide = 1270
  act(() => grew())
  await vi.waitFor(() => expect(asked.length).toBe(3))
  await finish()
  expect(asked.at(-1)!.src).toBe("&room=2560x1024")
  expect(seen()).toEqual(["&room=1280x1024"])
  await finish()
  expect(seen()).toEqual(["&room=1280x1024"])
  load()
  expect(seen()).toEqual(["&room=2560x1024"])
  expect(container.querySelector("[class*=animate-spin]")).toBeNull()
  vi.restoreAllMocks()
})

it("shows the box with its cable in or out, whichever it is, and never both", async () => {
  vi.useFakeTimers()
  let state = "ready"
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ board: { state, says: "" } })))
  const check = { test: "unplug" as const, looks: ["in", "out"] as ("in" | "out")[], states: { in: ["Still in.", ""], out: ["Out.", ""], waited: ["Out?", ""] } as Record<string, [string, string]> }
  const boxed = { ...step(1), pictures: ["in", "out"].map((look) => ({ url: `/s/1/${look}.png`, label: "" })), check }
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
  const seen = () => screen.getAllByAltText("Step 1").map((img) => img.getAttribute("src")!.match(/(in|out)\.png/)![1])
  try {
    render(<AssemblySteps projectId="p1" steps={[boxed, step(2)]} at={0} onStep={() => {}} onRetry={() => {}} />)
    await wait(100)
    expect(seen()).toEqual(["in"])
    state = "no_board"
    await wait(4000)
    expect(seen()).toEqual(["out"])
  } finally {
    vi.useRealTimers()
  }
})

it("turns a servo on a press, and keeps it held through the steps until USB comes out", async () => {
  vi.useFakeTimers()
  const asked: string[] = []
  let state = "ready"
  let holds: string | undefined
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.endsWith("/board")) return new Response(JSON.stringify({ board: { state, says: "", holds } }))
    const what = url.split("/").at(-1)!
    asked.push(what)
    holds = what === "turn" ? "servo" : undefined
    return new Response(JSON.stringify({ test: "turn", why: null, says: "", wires: [5, 6] }))
  })
  const out = { test: "unplug" as const, looks: [], states: { in: ["Still in.", ""], out: ["Out.", ""], waited: ["Out?", ""] } as Record<string, [string, string]> }
  const steps = [step(1), { ...step(2), turn: { device: "servo", at: 145 } }, step(3), step(4), { ...step(5), check: out }, step(6)]
  expect(steps.map((_, n) => heldAt(steps, n))).toEqual([null, "servo", "servo", "servo", null, null])
  const onStep = vi.fn()
  const onFault = vi.fn()
  const at = (n: number) => <AssemblySteps projectId="p1" steps={steps} at={n} onStep={onStep} onFault={onFault} onRetry={() => {}} />
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
  const press = async (name: string) => (fireEvent.click(screen.getByRole("button", { name })), wait(100))
  try {
    state = "no_board"
    const { rerender, unmount } = render(at(1))
    await wait(100)
    screen.getByText("Plug in the USB cable.")
    expect(screen.queryByRole("button", { name: "Turn the servo" })).toBeNull()
    state = "ready"
    await wait(2000)
    expect(asked).toEqual([])
    await press("Turn the servo")
    await press("No, nothing")
    expect(onFault).toHaveBeenCalledWith([5, 6])
    await press("Turn the servo")
    // Without its cable it may stand anywhere when it comes back, so it is turned again.
    state = "no_board"
    await wait(2000)
    screen.getByText("Plug in the USB cable.")
    state = "ready"
    await wait(2000)
    await press("Turn the servo")
    await press("Yes, it turned")
    expect(onStep).toHaveBeenCalledWith(2)
    rerender(at(2))
    await wait(60_000)
    rerender(at(3))
    await wait(60_000)
    expect(asked).toEqual(["turn", "turn", "turn"])
    expect(screen.queryByText("The servo isn’t held any more.")).toBeNull()
    // The cable came out, or nurb was closed: it says so, and nobody is kept from going on.
    state = "no_board"
    holds = undefined
    await wait(2000)
    screen.getByText("The servo isn’t held any more.")
    expect(screen.queryByRole("button", { name: "Turn it again" })).toBeNull()
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next" }).disabled).toBe(false)
    state = "ready"
    await wait(2000)
    await press("Turn it again")
    expect(screen.queryByText("The servo isn’t held any more.")).toBeNull()
    expect(asked.at(-1)).toBe("turn")
    rerender(at(4))
    await wait(100)
    expect(asked.at(-1)).toBe("let-go")
    unmount()
    await wait(100)
    expect(asked.filter((what) => what !== "turn")).toEqual(["let-go"])
  } finally {
    vi.useRealTimers()
  }
})

const PRESS: WireCheck = { test: "pressed", wire: 4, wires: [3, 4], part: [3, 4], looks: ["out", "in"], states: { no_board: ["Plug it in.", ""], ready: ["Press it now.", "nurb waits."], works: ["It works.", ""] } }

/** The page at a test, with a board whose answers are set from outside. */
function atTest(check: WireCheck, onAsk?: (text: string) => void) {
  const now = { state: "ready", answer: { test: check.test, why: "same", says: "I saw no press." } as Record<string, unknown>, status: 200 }
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.endsWith("/board")) return new Response(JSON.stringify({ board: { state: now.state, says: "It isn't here." } }))
    if (url.endsWith("/rest")) return new Response("{}")
    // A test takes its time on the board.
    await new Promise((done) => setTimeout(done, 1000))
    return new Response(JSON.stringify(now.answer), { status: now.status })
  })
  // The part's wires are 3 and 4, with another part's test between them.
  const steps = [step(1), { ...step(2), wire: 3 }, { ...step(3), wire: 9 }, { ...step(4), check: { ...check, wire: 9, part: [9] } }, { ...step(5), wire: 4 }, { ...step(6), check }, step(7)]
  let at = 5
  const page = () => <AssemblySteps projectId="p1" steps={steps} at={at} onStep={(n) => { at = n; view.rerender(page()) }} onAsk={onAsk} onRetry={() => {}} />
  const view = render(page())
  return { now, where: () => at }
}
/** In small steps, so that the page can answer in between. */
const later = async (ms: number) => {
  for (let gone = 0; gone < ms; gone += 250) await act(() => vi.advanceTimersByTimeAsync(250))
}
const button = (name: string) => screen.queryByRole<HTMLButtonElement>("button", { name })
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })))

it("leads through a part's own wires and back to its test when nothing is pressed", async () => {
  vi.useFakeTimers()
  try {
    const onAsk = vi.fn()
    const { now, where } = atTest(PRESS, onAsk)
    await later(500)
    expect(button("Show me the wires")).toBeNull()
    await later(1000)
    screen.getByText("I saw no press.")
    // A pump or a motor may wait for it, so there is no way past.
    expect(button("Go on without it")).toBeNull()
    expect(button("Next")!.disabled).toBe(true)
    await press("Ask in the chat")
    expect(onAsk).toHaveBeenCalledWith("I’m at “Step 6” and it doesn’t work. The test says: “Press it now. I saw no press.” It hangs on wires 3, 4. What can it be?")
    await press("Show me the wires")
    expect(where()).toBe(1)
    screen.getByRole("note")
    // Past the other part, whose test would keep them there.
    await press("Next")
    expect(where()).toBe(4)
    await press("Back")
    expect(where()).toBe(1)
    await press("Next")
    now.answer = { test: "pressed", why: "works", says: "" }
    await press("Test it again")
    expect(where()).toBe(5)
    expect(screen.queryByRole("note")).toBeNull()
    await later(1500)
    screen.getByText("It works.")
    expect(button("Show me the wires")).toBeNull()
    await press("Next")
    expect(where()).toBe(6)
  } finally {
    vi.useRealTimers()
  }
})

it("takes a late press, and lets somebody go on without what can do no harm", async () => {
  vi.useFakeTimers()
  try {
    const { now, where } = atTest({ ...PRESS, harmless: true })
    await later(1500)
    expect(button("Ask in the chat")).toBeNull()
    expect(button("Go on without it")).not.toBeNull()
    // The arrow is no press on that button.
    fireEvent.keyDown(window, { key: "ArrowRight" })
    expect(where()).toBe(5)
    now.answer = { test: "pressed", why: "works", says: "" }
    await later(2500)
    expect(button("Go on without it")).toBeNull()
    expect(button("Next")!.disabled).toBe(false)
  } finally {
    vi.useRealTimers()
  }
})

it.each([
  ["a sensor that never feels a difference", "feel", "ready", { why: null, says: "" }, 200, 65_000],
  ["a wire that keeps jumping", "feel", "ready", { why: "jumps", says: "" }, 200, 5_000],
  ["a wire in the wrong hole", "feel", "ready", { why: "zero", says: "" }, 200, 2_000],
  ["a board that refuses", "pressed", "ready", { error: "The board doesn't answer." }, 409, 2_000],
  ["a cable that stays out", "pressed", "no_board", {}, 200, 23_000],
])("leaves nobody alone with %s", async (_, test, state, answer, status, ms) => {
  vi.useFakeTimers()
  try {
    const states = { ...PRESS.states, first: ["Air.", ""], same: ["Same.", ""], jumps: ["Loose.", ""], zero: ["Nothing.", ""] } as WireCheck["states"]
    const harmless = { ...PRESS, test: test as WireCheck["test"], states, harmless: true }
    const { now, where } = atTest(harmless, () => {})
    Object.assign(now, { state, answer: { test, ...answer }, status })
    await later(ms)
    for (const name of ["Show me the wires", "Ask in the chat", "Go on without it"]) expect(button(name), name).not.toBeNull()
    await press("Go on without it")
    expect(where()).toBe(6)
  } finally {
    vi.useRealTimers()
  }
})

it("offers no way past a motor that the board won't run, and says what a sensor read", async () => {
  vi.useFakeTimers()
  try {
    const { now } = atTest({ ...PRESS, test: "nudge", run: "Run the pump" }, () => {})
    Object.assign(now, { answer: { error: "The board couldn't do this test." }, status: 409 })
    await later(100)
    expect(button("Ask in the chat")).toBeNull()
    await press("Run the pump")
    await later(1100)
    expect(button("Show me the wires")).not.toBeNull()
    expect(button("Ask in the chat")).not.toBeNull()
    expect(button("Go on without it")).toBeNull()
    expect(button("Run the pump")).not.toBeNull()
  } finally {
    vi.useRealTimers()
  }
  expect(askAbout(step(1), ["Nothing.", ""], [0, 0.01])).toContain("It read 0.0 V.")
  expect(askAbout({ ...step(1), check: { ...PRESS, part: [2] } }, ["Loose.", ""], [0.42, 2.9])).toContain("It read 0.4 to 2.9 V. It hangs on wire 2.")
})

it("waits for the test of a page that was just left, and takes that for no fault", async () => {
  vi.useFakeTimers()
  try {
    const { now } = atTest({ ...PRESS, harmless: true }, () => {})
    Object.assign(now, { answer: { error: "nurb is already working on a board.", why: "busy_here" }, status: 409 })
    await later(6000)
    screen.getByText("nurb waits.")
    expect(button("Ask in the chat")).toBeNull()
    Object.assign(now, { answer: { test: "pressed", why: "same", says: "I saw no press." }, status: 200 })
    await later(4000)
    expect(button("Ask in the chat")).not.toBeNull()
  } finally {
    vi.useRealTimers()
  }
})

it("says minutes for a film that is longer than one", () => {
  expect([5, 59.5, 89.99999999, 90].map(clock)).toEqual(["0:05", "0:59", "1:30", "1:30"])
})

it("says at a step why it can't be done, and writes the request for a fix", () => {
  const onAsk = vi.fn()
  const steps = [step(1), { ...step(2), wrong: "The divider can’t get in here: the case is in the way." }]
  const at = (n: number) => <AssemblySteps projectId="p1" steps={steps} at={n} onStep={() => {}} onRetry={() => {}} onAsk={onAsk} />
  const { rerender } = render(at(0))
  expect(screen.queryByRole("button", { name: "Ask for a fix" })).toBeNull()
  rerender(at(1))
  fireEvent.click(screen.getByRole("button", { name: "Ask for a fix" }))
  expect(onAsk).toHaveBeenCalledWith("Fix this so I can put it together. At step 2: The divider can’t get in here: the case is in the way.")
})

import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import AssemblySteps from "./AssemblySteps"
import { heldAt } from "./useServo"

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

  expect(container.querySelector(".animate-spin, [class*=animate-spin]")).not.toBeNull()
  fireEvent.load(screen.getByAltText("Step 4"))
  expect(container.querySelector("[class*=animate-spin]")).toBeNull()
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

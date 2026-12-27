import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Message, SavedChange } from "@nurb/ui"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "./App"
import type { Part, Project } from "./api"
import SizeLine from "./SizeLine"
import { changeLines, changeSaid, newestOf } from "./SavedChange"
import { part, project, summaries } from "./fixtures"
import { FakeSocket, installSocket } from "./socket-stub"

vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({ sizes, change }: import("react").ComponentProps<typeof actual.ViewerIsland>) => (
      <div data-testid="viewer" data-change={JSON.stringify(change ?? null)}>{sizes?.map((s) => <div key={s.key} data-testid={s.line ? "line" : "tag"}>{s.node}</div>)}</div>
    ),
    cue: () => {},
  }
})

type Sent = { name: string; value: number; was: number; variant: string | null; trying: Record<string, unknown>; undo: boolean; attempt: string }
const base = part("lid", "/glb/p2/lid.glb?run=1")
const box = (size: [number, number, number]) => ({ ...base.build!, stats: { bbox: size } })
const plain: Partial<Part> = {
  params: [
    { name: "width", kind: "float", default: 100 },
    { name: "depth", kind: "float", default: 70 },
    { name: "height", kind: "float", default: 40 },
    { name: "wall", kind: "float", default: 2 },
  ],
  build: box([100, 70, 40]),
}
let state: Project
let sent: Sent[]
let answer: (asked: Sent) => unknown
/** Attempts the page stopped, and what a save that was stopped is told. */
let stops: string[]
const stopped = async (asked: Sent) => {
  await waitFor(() => expect(stops).toContain(asked.attempt))
  return { refused: "Stopped.", why: "stopped" }
}

const withPart = (over: Partial<Part>) => project("p2", "Second", [{ ...base, ...plain, ...over }])
const field = (name: string) => screen.getByRole("textbox", { name })
const line = () => within(screen.getByRole("region", { name: "Print" }))

/** The engine, as far as sizes go: it holds each one, and says no to a number that is not what it holds. */
function engine() {
  const held = Object.fromEntries(state.parts[0].params.map((p) => [p.name, p.default])) as Record<string, number>
  let revision = 1
  return (asked: Sent) => {
    if (held[asked.name] !== asked.was) return { refused: "moved", why: "moved", now: held[asked.name] }
    held[asked.name] = asked.value
    return { revision_id: `s${++revision}`, change: { name: asked.name, from: asked.was, to: asked.value, variant: asked.variant } }
  }
}

const start = async (over: Partial<Part> = {}) => {
  state = withPart(over)
  answer = engine()
  render(<App />)
  await screen.findByRole("region", { name: "Print" })
}
const put = async (name: string, text: string, key = "{Enter}") => {
  await userEvent.click(field(name))
  await userEvent.keyboard(text + key)
}

beforeEach(() => {
  sent = []
  stops = []
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) })
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  installSocket()
  history.replaceState(null, "", "/?project=p2&part=lid")
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url === "/api/projects") return Response.json({ projects: summaries })
    if (url === "/api/projects/p2") return Response.json(state)
    if (url === "/api/parts/part-lid/params") return Response.json({ build: base.build })
    if (url === "/api/parts/part-lid/params/call-off") return stops.push(JSON.parse(String(init!.body)).attempt), Response.json({ called_off: true })
    if (url === "/api/parts/part-lid/size/nearest") return Response.json({ value: 34 })
    if (url !== "/api/parts/part-lid/size") return new Response("nothing here", { status: 404 })
    const asked = JSON.parse(String(init!.body)) as Sent
    sent.push(asked)
    const said = await answer(asked)
    return said instanceof Response ? said : Response.json(said)
  })
})
afterEach(() => vi.unstubAllGlobals())

describe("the size line", { timeout: 15000 }, () => {
  it("saves a typed size on Enter and puts it back with Undo", async () => {
    await start()
    const width = field("Width in mm") as HTMLInputElement
    await userEvent.click(width)
    expect([width.selectionStart, width.selectionEnd]).toEqual([0, 3])
    await userEvent.keyboard("120")
    // The part shows where it is going, with its name and the number.
    expect(screen.getByTestId("line")).toHaveTextContent("Width120 mm")
    expect(JSON.parse(screen.getByTestId("viewer").dataset.change!)).toEqual({ outline: { x: 120 } })
    expect(sent).toEqual([])
    await userEvent.keyboard("{Enter}")
    expect(await line().findByText("Width was 100 mm")).toBeVisible()
    expect(sent).toEqual([{ name: "width", value: 120, was: 100, variant: null, trying: {}, undo: false, attempt: expect.any(String) }])
    expect(field("Width in mm")).toHaveValue("120")
    await userEvent.click(line().getByRole("button", { name: "Undo" }))
    await waitFor(() => expect(sent).toHaveLength(2))
    expect(sent[1]).toMatchObject({ value: 100, was: 120, undo: true })
    await waitFor(() => expect(line().queryByText(/was/)).toBeNull())
    expect(field("Width in mm")).toHaveValue("100")
  })

  it("saves nothing for the same number, Escape, or what is no number", async () => {
    await start()
    for (const [text, key] of [["100", "{Enter}"], ["120", "{Escape}"], ["wide", "{Enter}"], ["100 mm", "{Enter}"]]) await put("Width in mm", text, key)
    await userEvent.click(field("Depth in mm"))
    await userEvent.tab()
    expect(field("Height in mm")).toHaveFocus()
    // The wall is not on the line, so it comes next, and then the button.
    await userEvent.tab()
    expect(within(screen.getByRole("group", { name: "Size inside the part" })).getByRole("textbox", { name: "Wall in mm" })).toHaveFocus()
    await userEvent.tab()
    expect(sent).toEqual([])
    expect(field("Width in mm")).toHaveValue("100")
  })

  it("steps with the arrows, ten at a time with Shift, and saves once", async () => {
    await start()
    await put("Width in mm", "{ArrowUp}{ArrowUp}{Shift>}{ArrowDown}{/Shift}{ArrowUp}")
    await waitFor(() => expect(sent.map((s) => s.value)).toEqual([93]))
  })

  it("loses none of several sizes typed one after the other", async () => {
    await start()
    const told = answer
    answer = async (asked) => { await new Promise((r) => setTimeout(r, 40)); return told(asked) }
    for (const n of ["101", "102", "103"]) await put("Width in mm", n)
    await put("Depth in mm", "80")
    await waitFor(() => expect(sent.map((s) => [s.name, s.was, s.value])).toEqual([["width", 100, 101], ["width", 101, 102], ["width", 102, 103], ["depth", 70, 80]]))
    await line().findByText("Depth was 70 mm")
    // Command-Z goes back through them, and only outside a text field.
    for (const left of [[103, 70], [102, 70], [101, 70], [100, 70]]) {
      fireEvent.keyDown(document.body, { key: "z", metaKey: true })
      await waitFor(() => expect([field("Width in mm"), field("Depth in mm")].map((f) => Number((f as HTMLInputElement).value))).toEqual(left))
      await waitFor(() => expect(sent.at(-1)!.undo).toBe(true))
      await act(() => new Promise((r) => setTimeout(r, 60)))
    }
    expect(sent).toHaveLength(8)
  })

  it("stops a size in one click and puts the old one back", async () => {
    await start()
    answer = stopped
    await put("Width in mm", "120")
    await userEvent.click(await screen.findByRole("button", { name: "Stop" }))
    await waitFor(() => expect(field("Width in mm")).toHaveValue("100"))
    expect(stops).toEqual([sent[0].attempt])
    await waitFor(() => expect(screen.queryByRole("button", { name: "Stop" })).toBeNull())
    expect(line().queryByText(/Not saved|was/)).toBeNull()
  })

  it("ends the work on a size when it is typed again, and saves only the last", async () => {
    await start()
    const told = answer
    answer = (asked) => (asked.value === 103 ? told(asked) : stopped(asked))
    for (const n of ["101", "102", "103"]) await put("Width in mm", n)
    await line().findByText("Width was 100 mm")
    expect(sent.every((s) => s.was === 100)).toBe(true)
    expect(stops).toEqual(sent.slice(0, -1).map((s) => s.attempt))
    expect(field("Width in mm")).toHaveValue("103")
  })

  it("never writes over a size somebody else set, and says so", async () => {
    await start()
    await put("Width in mm", "120")
    await line().findByText("Width was 100 mm")
    answer = () => ({ refused: "moved", why: "moved", now: 130 })
    await userEvent.click(line().getByRole("button", { name: "Undo" }))
    expect(await line().findByText("Width is 130 mm now, so nothing was undone.")).toBeVisible()
    expect(field("Width in mm")).toHaveValue("130")
  })

  it("keeps a refused size on screen, says why and offers one that works", async () => {
    await start()
    answer = () => ({ refused: "The box isn’t deep enough for that.", why: "check" })
    await put("Width in mm", "40")
    expect(await line().findByText("Not saved yet")).toBeVisible()
    expect(line().getByText("The box isn’t deep enough for that.")).toBeVisible()
    expect(field("Width in mm")).toHaveValue("40")
    // The settings card stays folded: it has nothing to add.
    expect(screen.queryByText(/unsaved/)).toBeNull()
    answer = engine()
    await userEvent.click(await line().findByRole("button", { name: "Use 34 mm" }))
    await waitFor(() => expect(sent.at(-1)).toMatchObject({ value: 34, was: 100 }))
  })

  it("offers to send a size again that got no answer", async () => {
    await start()
    answer = () => new Response("gone", { status: 502 })
    await put("Width in mm", "120")
    expect(await line().findByText("Not saved. Try again.")).toBeVisible()
    answer = engine()
    await userEvent.click(line().getByRole("button", { name: "Try again" }))
    expect(await line().findByText("Width was 100 mm")).toBeVisible()
  })

  it("changes the saved variant on screen, and sends nothing else of it", async () => {
    const tall = { width: 100, depth: 70, height: 130, wall: 2 }
    await start({ variants: [{ name: "Tall", values: tall, dropped: [] }], overrides: tall, build: box([100, 70, 130]) })
    await put("Width in mm", "120")
    await line().findByText("Width was 100 mm")
    expect(sent).toEqual([{ name: "width", value: 120, was: 100, variant: "Tall", trying: {}, undo: false, attempt: expect.any(String) }])
  })

  it("saves only the typed size, and says what else is not saved", async () => {
    await start({ overrides: { wall: 3 } })
    await put("Width in mm", "120")
    await waitFor(() => expect(sent[0]).toMatchObject({ name: "width", trying: { wall: 3 } }))
  })

  it("lets go of the row when somebody else changes the part", async () => {
    await start()
    await put("Width in mm", "120")
    await line().findByText("Width was 100 mm")
    state = withPart({ revision_id: "r9", params: plain.params!.map((p) => (p.name === "width" ? { ...p, default: 120 } : p)), build: box([120, 90, 40]) })
    act(() => FakeSocket.instances.at(-1)!.emit({ kind: "part", id: "part-lid", project_id: "p2" }))
    await waitFor(() => expect(line().queryByText("Width was 100 mm")).toBeNull())
  })

  it("only opens a number that one size is known to be", async () => {
    // A wall on each side makes the part wider than its width, and screws in the wall reach past it.
    await start({ build: { ...box([104, 70, 40]), stats: { bbox: [104, 70, 40], drawn_bbox: [104, 70, 52] } } })
    expect(screen.queryByRole("textbox", { name: "Width in mm" })).toBeNull()
    expect(field("Depth in mm")).toBeVisible()
    expect(screen.queryByRole("textbox", { name: "Height in mm" })).toBeNull()
    expect(screen.getByRole("group", { name: "Size of the part" })).toHaveTextContent("104")
  })

  it.each([["archived", { archived: true }], ["a fixed copy", { fixed_copy: true }], ["locked by the plan", { set_by_plan: ["width", "depth", "height"] }]] as [string, Partial<Part>][])("is only read on a part that is %s", async (_, over) => {
    await start(over)
    expect(screen.queryByRole("textbox", { name: /^(Width|Depth|Height) in mm$/ })).toBeNull()
  })

  it("speaks inches where the card does, also for a size the design counts in mm", async () => {
    await start({ unit: "in", params: [{ name: "width", kind: "float", default: 609.6 }], build: { ...box([609.6, 235, 762]), stats: { bbox: [609.6, 235, 762], making: { printed: 1, rows: [] } } } })
    expect(field("Width in inches")).toHaveValue("24")
    await put("Width in inches", "25-1/2")
    await waitFor(() => expect(sent[0]).toMatchObject({ was: 609.6, value: 647.7 }))
    expect(await line().findByText("Width was 24 in")).toBeVisible()
  })

  it("says what the keys do three times and then never again", async () => {
    await start()
    for (const shown of [true, true, true, false]) {
      await userEvent.click(field("Width in mm"))
      expect(!!screen.queryByText("Enter to change it, Tab for the next size")).toBe(shown)
      await userEvent.keyboard("{Escape}")
    }
  })
})

describe("sizes in the chat", () => {
  const at = (seconds: number) => new Date(Date.UTC(2026, 0, 1, 0, 0, seconds)).toISOString()
  const change = (id: string, name: string, from: number, to: number, seconds: number, undo?: boolean): Message =>
    ({ id, role: "event", content: "x", part: "lid", created_at: at(seconds), payload: { type: "change", change: { name, from, to, variant: null, ...(undo && { undo }) } } }) as unknown as Message
  const lines = (messages: Message[]) => {
    const said = changeLines(messages)
    return messages.flatMap((m) => (said.get(m.id) ? [changeSaid({ name: said.get(m.id)!.name, kind: "float", default: 1 }, said.get(m.id) as SavedChange)] : []))
  }

  it("makes one line of a size set again and again, and none of one that was put back", () => {
    expect(lines([change("a", "width", 100, 110, 0), change("b", "width", 110, 120, 5), change("c", "depth", 70, 80, 9)])).toEqual(["Width 100 → 120 mm", "Depth 70 → 80 mm"])
    expect(lines([change("a", "width", 100, 110, 0), change("b", "depth", 70, 80, 5), change("c", "depth", 80, 70, 9, true), change("d", "width", 110, 100, 12, true)])).toEqual([])
    // Taken back one step at a time, the line follows, and goes with the last one.
    const two = [change("a", "width", 100, 110, 0), change("b", "width", 110, 120, 5), change("c", "width", 120, 110, 8, true)]
    expect(lines(two)).toEqual(["Width 100 → 110 mm"])
    expect(lines([...two, change("d", "width", 110, 100, 9, true)])).toEqual([])
    // Later is another time, and a new number after an Undo is no part of it.
    expect(lines([change("a", "width", 100, 110, 0), change("b", "width", 110, 120, 500)])).toHaveLength(2)
    expect(lines([change("a", "width", 88, 95, 0, true), change("b", "width", 95, 85, 5)])).toEqual(["Width 88 → 95 mm", "Width 95 → 85 mm"])
  })

  it("keeps lines apart when something was said between them", () => {
    const said = { id: "s", role: "user", content: "Deeper", created_at: at(3), payload: null } as unknown as Message
    const all = [change("a", "width", 100, 110, 0), said, change("b", "width", 110, 100, 5, true)]
    expect(lines(all)).toEqual(["Width 100 → 110 mm", "Width 110 → 100 mm"])
    expect([...newestOf(all, changeLines(all))]).toEqual(["b"])
  })
})

it("says once ever that a number can be clicked, and never to somebody who has clicked one", async () => {
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) })
  const sizes = [{ axis: "x" as const, mm: 80, value: 80, param: { name: "width", kind: "float" as const, default: 80 } }]
  const line = (fresh: boolean) => <SizeLine fresh={fresh} sizes={sizes} onPoint={() => {}} onTyping={() => {}} onSave={() => {}} />
  const said = () => screen.queryByText("Click a number to change it")
  const { rerender, unmount } = render(line(false))
  expect(said()).toBeNull()
  rerender(line(true))
  expect(said()).toBeInTheDocument()
  // A rebuild in between doesn't take it away before it was read.
  rerender(line(false))
  rerender(line(true))
  expect(said()).toBeInTheDocument()
  await userEvent.click(screen.getByRole("textbox"))
  expect(said()).toBeNull()
  unmount()
  render(line(true)).unmount()
  kept.clear()
  kept.set("nurb.size-hint", "1")
  render(line(true))
  expect(said()).toBeNull()
})

import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { BoardAnswer, BoardState, Circuit, PretendWeek } from "./api"
import { liveWords, useBoard } from "./board"
import BoardCard from "./BoardCard"
import CodeStep, { CodeButton, whatFailed } from "./CodeStep"
import { NO_WIFI } from "./wifi"
import { FakeSocket, installSocket } from "./socket-stub"

const plant: Circuit = {
  devices: [{ called: "pump", name: "Submersible pump, 3 V", pins: [] }],
  joins: [{ n: 4, kind: "wire", color: "yellow", signal: "soil", pairs: [["soil.AOUT", "clue.1"]] }],
  programs: [{ device: "clue", code: "thirsty", signals: {} }],
}
const story = (over: Partial<NonNullable<BoardState["story"]>> = {}) => ({ since: 1000, name: "soil", points: [[1000, 1.4], [1500, null], [2000, 1.6]] as [number, number | null][], happened: [], drinks: [], ...over })
let answer: BoardAnswer
let asked: { url: string; body: unknown }[]
beforeEach(() => {
  installSocket()
  asked = []
  answer = { board: { state: "ready", says: "", board: "CLUE" }, tests: {}, asks: null, picture: null }
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (init?.method === "POST") asked.push({ url, body: JSON.parse(String(init.body)) })
    return new Response(JSON.stringify(init?.method === "POST" ? { rev: "x", copy: null, stopped: null } : answer))
  })
})
afterEach(() => vi.unstubAllGlobals())

const onWire = vi.fn()
const onLook = vi.fn()
function Page({ wired = true }: { wired?: boolean }) {
  const desk = useBoard("p1", wired)
  if (!desk) return <p>nothing</p>
  return <><CodeStep desk={desk} circuit={plant} projectId="p1" /><CodeButton desk={desk} onNext={() => {}} /><BoardCard desk={desk} circuit={plant} onWire={onWire} onLook={onLook} /></>
}

it("asks nothing for a design without electronics", async () => {
  const fetched = vi.fn()
  vi.stubGlobal("fetch", fetched)
  render(<Page wired={false} />)
  await act(async () => {})
  expect(fetched).not.toHaveBeenCalled()
  expect(screen.getByText("nothing")).toBeInTheDocument()
})

it("says yes to the code that was on the screen, and puts it on with the same press", async () => {
  answer.board = { state: "ready", says: "", board: "CLUE", ask: "code", hash: "abc" }
  answer.asks = { hash: "abc", can: ["Turn the submersible pump on and off"], code: [{ name: "thirsty", text: "import wiring" }] }
  render(<Page />)
  expect(await screen.findByText("Somebody else wrote this code.")).toBeInTheDocument()
  expect(screen.getByText("Turn the submersible pump on and off")).toBeInTheDocument()
  expect(screen.queryByText("import wiring")).toBeNull()
  await userEvent.click(screen.getByRole("button", { name: "Read the code" }))
  expect(screen.getByText("import wiring")).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "Put it on the board" }))
  await waitFor(() => expect(asked.map(({ url }) => url.split("/board")[1])).toEqual(["/yes", "/load"]))
  expect(asked[0].body).toEqual({ hash: "abc" })
})

it("never says yes to code that isn't the code on the screen", async () => {
  answer.board = { state: "ready", says: "", board: "CLUE", ask: "code", hash: "abc" }
  answer.asks = { hash: "abc", can: [], code: [{ name: "thirsty", text: "import wiring" }] }
  render(<Page />)
  const put = await screen.findByRole("button", { name: "Put it on the board" })
  // The code changes. The event is here, and the new code isn't yet.
  act(() => FakeSocket.instances.at(-1)!.emit({ kind: "board", id: "p1", project_id: "p1", board: { ...answer.board!, hash: "def" } }))
  expect(put).toBeDisabled()
  expect(asked).toEqual([])
})

it("asks about somebody else's change in the step that shows it, and never on the card", async () => {
  for (const state of ["newer_here", "stopped"] as const) {
    answer.board = { state, says: "It isn't running.", board: "CLUE", ask: "keyboard", hash: "abc" }
    answer.asks = { hash: "abc", can: [], code: [] }
    const { unmount } = render(<Page />)
    const card = await screen.findByRole("complementary", { name: "On the board" })
    await userEvent.click(within(card).getByRole("button", { name: "Look at the new code" }))
    expect(onLook).toHaveBeenCalled()
    expect(asked).toEqual([])
    unmount()
  }
})

it("follows the board as it talks, and leads to the wire that is loose", async () => {
  answer.board = { state: "running", says: "", board: "CLUE", values: { soil: "1.42", state: "happy", drinks: "1" }, story: story({ drinks: [1900], happened: [{ at: 1900, is: "drink", first: true, seconds: 2 }] }) }
  render(<Page />)
  expect(await screen.findByText("All good. The soil is wet enough.")).toBeInTheDocument()
  expect(screen.getByText("1 drink")).toBeInTheDocument()
  expect(screen.getAllByTestId("drink")).toHaveLength(1)
  expect(screen.getByText("First drink, ever")).toBeInTheDocument()
  expect(screen.queryByText("below the line it’s thirsty"), "the program didn't say where that line is").toBeNull()
  act(() => FakeSocket.instances.at(-1)!.emit({ kind: "board", id: "p1", project_id: "p1", board: { ...answer.board!, values: { soil: "0.00", state: "can't feel: is the sensor's wire loose?" } } }))
  await userEvent.click(screen.getByRole("button", { name: "Show me the wire" }))
  expect(onWire).toHaveBeenCalledWith([4])
})

it("says what came of the pretend week, holds nobody up for it, and says before the yes that the code runs here", async () => {
  const step = (week: PretendWeek, ask?: "code") => {
    const desk = { board: { state: "ready" as const, says: "", board: "CLUE", ...(ask ? { ask, hash: "a" } : {}) }, tests: {}, asks: ask ? { hash: "a", can: [], code: [] } : null, picture: null, putting: false, copy: null, put: () => {}, goBack: () => {}, stayed: null, press: () => {}, leave: () => {}, that: () => {}, wifi: NO_WIFI, refresh: () => {} }
    return <><CodeStep desk={desk} circuit={{ ...plant, programs: [{ ...plant.programs[0], week }] }} projectId="p1" /><CodeButton desk={desk} onNext={() => {}} /></>
  }
  const { rerender } = render(step({ state: "running", short: "I’m running the code through a pretend week." }))
  expect(screen.getByText("nurb is still trying the code on a pretend board.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Put it on the board" })).toBeEnabled()
  rerender(step({ state: "done", short: "In a pretend week, the pump never ran for more than 2 seconds at a time." }))
  expect(screen.getByText("In a pretend week, the pump never ran for more than 2 seconds at a time.")).toBeInTheDocument()
  rerender(step({ state: "waiting", why: "yes", short: "Somebody else wrote this code." }, "code"))
  expect(screen.getByText(/nurb also tries this code on this computer/)).toBeInTheDocument()
  // Where nurb never runs a stranger's code, it doesn't say that it will.
  rerender(step({ state: "waiting", why: "elsewhere", short: "I don't run it on this one." }, "code"))
  expect(screen.queryByText(/nurb also tries/)).toBeNull()
})

it("says that something was kept without its path, and has a button where a folder can be opened", () => {
  const desk = { board: { state: "running" as const, says: "", board: "CLUE", values: { state: "happy" } }, tests: {}, asks: null, picture: null, putting: false, copy: "/somewhere/board-copies/CLUE 1", put: () => {}, goBack: () => {}, stayed: null, press: () => {}, leave: () => {}, that: () => {}, wifi: NO_WIFI, refresh: () => {} }
  const open = vi.fn()
  const { rerender } = render(<CodeStep desk={desk} circuit={plant} projectId="p1" onShowFolder={open} />)
  expect(screen.getByText("nurb kept what was on it before.")).toBeInTheDocument()
  screen.getByRole("button", { name: "Show the code from before" }).click()
  expect(open).toHaveBeenCalledWith(desk.copy)
  rerender(<CodeStep desk={desk} circuit={plant} projectId="p1" />)
  expect(document.body.textContent).toContain("nurb kept what was on it before.")
  expect(document.body.textContent).not.toContain("board-copies")
  rerender(<CodeStep desk={{ ...desk, copy: null }} circuit={plant} projectId="p1" />)
  expect(screen.queryByText(/kept/)).toBeNull()
})

it("draws no curve before there is one", async () => {
  answer.board = { state: "running", says: "", board: "CLUE", values: { soil: "1.42", state: "happy" }, story: story({ points: [[1000, 1.4], [1100, 1.4]] }) }
  render(<Page />)
  expect(await screen.findByText("Just woke up.")).toBeInTheDocument()
})

it("asks what only a person hears after the agent's own test, and leads on from a no", async () => {
  const tried = { by: "agent" as const, at: 1, test: "nudge" as const, wire: 6, why: null, says: "", wires: [5, 6] }
  answer.board = { state: "running", says: "", board: "CLUE", values: { state: "happy" }, tried }
  render(<Page />)
  expect(await screen.findByText("Did it hum?")).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "No, nothing" }))
  expect(onWire).toHaveBeenLastCalledWith([5, 6])
  await userEvent.click(screen.getByRole("button", { name: "Yes, it hums" }))
  expect(screen.getByText("All good. The soil is wet enough.")).toBeInTheDocument()
  const send = (it: object) => act(() => FakeSocket.instances.at(-1)!.emit({ kind: "board", id: "p1", project_id: "p1", board: { ...answer.board!, tried: it } }))
  send({ ...tried, at: 2, test: "feel", wire: 4, why: "zero", says: "I read 0 V.", wires: [4, 3, 2] })
  expect(screen.getByText("The sensor feels nothing.")).toBeInTheDocument()
  send({ ...tried, at: 3, by: "person" })
  expect(screen.getByText("All good. The soil is wet enough."), "their own test was in front of them").toBeInTheDocument()
})

const back = { rev: "1a2b3c4d", worked: true, failed: false, at: Date.now() / 1000 - 60, newer: false, fits: true }

it("offers the version that worked first when the code stops with an error, and goes back with one press", async () => {
  answer.board = { state: "stopped", says: "The program on the CLUE stopped in line 4 of thirsty.", board: "CLUE", trouble: { is: "error", said: "" }, back }
  render(<Page />)
  const card = within(await screen.findByRole("complementary", { name: "On the board" }))
  expect(card.getByText("The new code stopped with an error.")).toBeInTheDocument()
  expect(card.queryByText(/line 4/)).toBeNull()
  expect(card.getByText(/ran without an error\. The new one stays in History\./)).toBeInTheDocument()
  expect(card.queryByRole("button", { name: "More for the code on the board" })).toBeNull()
  await userEvent.click(card.getByRole("button", { name: "Go back to the one that worked" }))
  await waitFor(() => expect(asked).toEqual([{ url: expect.stringContaining("/board/back"), body: { rev: "1a2b3c4d" } }]))
})

it("says so when the code that worked doesn't fit the wires any more, and offers the fix", async () => {
  answer.board = { state: "stopped", says: "The program on the CLUE stopped.", board: "CLUE", trouble: { is: "error", said: "" }, back: { ...back, fits: false } }
  render(<Page />)
  expect(await screen.findByText(/the wiring in the design has changed since/)).toBeInTheDocument()
  expect(screen.getAllByText("The code stopped with an error.").length).toBeGreaterThan(0)
  expect(screen.queryByRole("button", { name: "Go back to the one that worked" })).toBeNull()
})

it("keeps the way back in the menu while all is well, and calls a newer one newer", async () => {
  answer.board = { state: "running", says: "", board: "CLUE", values: { state: "happy" }, back: { ...back, worked: false } }
  const { unmount } = render(<Page />)
  expect(await screen.findByText("All good. The soil is wet enough.")).toBeInTheDocument()
  expect(screen.queryByText(/version before/)).toBeNull()
  await userEvent.click(screen.getByRole("button", { name: "More for the code on the board" }))
  await userEvent.click(screen.getByRole("menuitem", { name: /Go back to the version before/ }))
  await waitFor(() => expect(asked[0]?.body).toEqual({ rev: "1a2b3c4d" }))
  unmount()
  answer.board = { ...answer.board, back: { ...back, newer: true, worked: false, failed: true } }
  render(<Page />)
  await userEvent.click(await screen.findByRole("button", { name: "More for the code on the board" }))
  expect(screen.getByRole("menuitem", { name: /Go to the newer version/ })).toBeEnabled()
  expect(screen.getByText("That one stopped with an error.")).toBeInTheDocument()
})

it("doesn't blame the code when somebody pressed the board's button", async () => {
  answer.board = { state: "stopped", says: "The CLUE was stopped with its button. Unplug it and plug it in again.", board: "CLUE", trouble: { is: "safe_mode", why: "button", said: "" }, back }
  render(<Page />)
  expect((await screen.findAllByRole("button", { name: "Start it again" })).length).toBeGreaterThan(0)
  expect(screen.queryByRole("button", { name: "Go back to the one that worked" })).toBeNull()
})

it("hands the line and the file to the fix, and says too little memory as it is", async () => {
  const says = "The program on the CLUE stopped in line 4 of thirsty."
  const board: BoardState = { state: "stopped", says, board: "CLUE", trouble: { is: "error", kind: "OSError", said: "" } }
  expect(whatFailed(board)).toContain(says)
  expect(liveWords(board, plant).big).toEqual(["The code stopped with an error."])
  expect(liveWords({ ...board, says: "The program needs more memory than the CLUE has.", trouble: { is: "error", kind: "MemoryError", said: "" } }, plant).big).toEqual(["The program needs more memory than the CLUE has."])
  const newer = liveWords({ ...board, back: { ...back, newer: true } }, plant)
  expect([newer.big[0], newer.small.endsWith("This one stays in History.")]).toEqual(["The code stopped with an error.", true])
})

it("asks about the board of the design on the page, in a project with several", async () => {
  const fetched: string[] = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    fetched.push(`${init?.method ?? "GET"} ${url.replace(/^https?:\/\/[^/]+/, "")}`)
    return new Response(JSON.stringify(init?.method === "POST" ? { rev: "x", copy: null, stopped: null } : answer))
  })
  const One = ({ design }: { design: string }) => {
    const desk = useBoard("p1", true, plant, null, design)
    return desk ? <CodeButton desk={desk} onNext={() => {}} /> : null
  }
  const { rerender } = render(<One design="tag" />)
  await screen.findByRole("button", { name: "Put it on the board" })
  rerender(<One design="box" />)
  const put = await screen.findByRole("button", { name: "Put it on the board" })
  await act(async () => put.click())
  expect(fetched[0]).toBe("GET /api/projects/p1/board?board=tag.clue")
  expect(fetched).toContain("POST /api/projects/p1/board/load?board=box.clue")
})

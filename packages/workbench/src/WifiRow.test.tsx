import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { BoardAnswer, BoardState, Circuit } from "./api"
import { useBoard } from "./board"
import BoardCard from "./BoardCard"
import CodeStep, { CodeButton } from "./CodeStep"
import { FakeSocket, installSocket } from "./socket-stub"
import type { WifiDoor } from "./wifi"

const alarm: Circuit = {
  devices: [{ called: "pico", name: "Pico W", runs: "raspberry_pi_pico_w", pins: [] }],
  joins: [],
  programs: [{ device: "pico", code: "freezer", signals: {}, tells: { called: "the freezer alarm", says: [["too warm", "The freezer is getting warm."]] } }],
}
const weather: Circuit = { ...alarm, programs: [{ device: "pico", code: "lamp", signals: {} }] }
const thing = (over = {}) => ({ project: "p1", board: "pico", yes: [], no: [], ...over })
let answer: BoardAnswer
let did: string[]
/** Closes the window. */
let close: () => void
beforeEach(() => {
  installSocket()
  did = []
  answer = { board: board(), tests: {}, asks: null, picture: null }
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (init?.method === "POST") did.push(url.split("/board")[1])
    return new Response(JSON.stringify(init?.method === "POST" ? (url.endsWith("/back") ? { window: true } : { copy: null }) : answer))
  })
})
afterEach(() => vi.unstubAllGlobals())

const board = (over: Partial<BoardState> = {}): BoardState => ({ state: "ready", says: "", board: "Pico W", connects: true, wifi: false, called: ["freezer alarm", "alarm"], ...over })
const door = (over: Partial<WifiDoor> = {}): WifiDoor => ({
  phones: 1,
  things: [],
  ask: async (project, of) => void did.push(`ask ${project} ${of}`),
  open: (kind, project, of) => {
    did.push(`${kind} ${project} ${of}`)
    return new Promise((done) => (close = done))
  },
  connectPhone: () => void did.push("connect"),
  ...over,
})
function Page({ of = alarm, at = door() }: { of?: Circuit; at?: WifiDoor | null }) {
  const desk = useBoard("p1", true, of, at)
  if (!desk) return null
  return <><div data-testid="step"><CodeStep desk={desk} circuit={of} projectId="p1" /><CodeButton desk={desk} circuit={of} onNext={() => {}} /></div>{["running", "newer_here", "stopped"].includes(desk.board.state) ? <BoardCard desk={desk} circuit={of} onWire={() => {}} onLook={() => {}} /> : null}</>
}
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

it("asks the phone first, and the window comes by itself once it said yes", async () => {
  const { rerender } = render(<Page />)
  expect(await screen.findByText("Your alarm is plugged in.")).toBeInTheDocument()
  expect(screen.getByText("nurb asks for your Wi-Fi next.")).toBeInTheDocument()
  await press("Put it on the board")
  expect(await screen.findByText("Your phone has a question for you.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Waiting for your phone…" })).toBeDisabled()
  expect(did).toEqual(["ask p1 pico"])
  rerender(<Page at={door({ things: [thing({ no: ["Sam’s iPhone"] })] })} />)
  expect(screen.getByText("Your phone said not now.")).toBeInTheDocument()
  // Another project's yes is none for this one.
  rerender(<Page at={door({ things: [thing({ project: "p2", yes: ["Sam’s iPhone"] })] })} />)
  expect(did).toHaveLength(1)
  rerender(<Page at={door({ things: [thing({ yes: ["Sam’s iPhone"] })] })} />)
  // The app's modal lies over the page, and the step behind it is as it was.
  expect(await screen.findByText("Your alarm is plugged in.")).toBeInTheDocument()
  expect(did).toEqual(["ask p1 pico", "wifi p1 pico"])
  await act(async () => close())
  await waitFor(() => expect(screen.getByRole("button", { name: "Put it on the board" })).toBeEnabled())
  expect(did).toHaveLength(2)
})

it("goes back to the one that worked, and opens the window for its last press", async () => {
  answer.board = board({ state: "stopped", says: "The program on the Pico W stopped.", wifi: true, trouble: { is: "error", said: "" }, back: { rev: "abc", worked: true, failed: false, at: 1, newer: false, fits: true } })
  const { rerender } = render(<Page />)
  await press((await screen.findByRole("button", { name: "Go back to the one that worked" })).textContent!)
  const card = within(screen.getByRole("complementary", { name: "On the board" }))
  expect(await card.findByText("Your phone has a question for you.")).toBeInTheDocument()
  expect(card.queryByRole("button", { name: "Go back to the one that worked" })).toBeNull()
  rerender(<Page at={door({ things: [thing({ yes: ["Sam’s iPhone"] })] })} />)
  expect(await card.findByRole("button", { name: "Go back to the one that worked" })).toBeInTheDocument()
  expect(did).toEqual(["/back", "ask p1 pico", "wifi p1 pico"])
  await act(async () => close())
})

it("lets a password be taken off and a message be tested when nothing new may go online", async () => {
  answer.board = board({ state: "running", connects: undefined, wifi: true, online: "yes", values: { state: "cold" } })
  render(<Page />)
  const row = within(await screen.findByRole("region", { name: "Wi-Fi" }))
  await userEvent.click(row.getByRole("button", { name: "Send a test message" }))
  await act(async () => close())
  await waitFor(() => expect(row.getByRole("button", { name: "Take my Wi-Fi off it" })).toBeEnabled())
  await userEvent.click(row.getByRole("button", { name: "Take my Wi-Fi off it" }))
  expect(did).toEqual(["wifi_online p1 pico", "wifi_off p1 pico"])
  await act(async () => close())
})

it("asks for no new password when none can be typed", async () => {
  answer.board = board({ state: "running", connects: undefined, wifi: true, online: "wrong_password", values: { state: "cold" } })
  render(<Page />)
  const row = within(await screen.findByRole("region", { name: "Wi-Fi" }))
  expect(row.getByText("The password doesn’t seem right.")).toBeInTheDocument()
  expect(row.queryByRole("button", { name: "Connect it again" })).toBeNull()
  expect(row.getByRole("button", { name: "Take my Wi-Fi off it" })).toBeEnabled()
})

it("goes on without the phone's answer when somebody wants that", async () => {
  render(<Page />)
  await screen.findByText("Your alarm is plugged in.")
  await press("Put it on the board")
  await screen.findByText("Your phone has a question for you.")
  await press("Go on without my phone")
  expect(did).toEqual(["ask p1 pico", "wifi p1 pico"])
})

it("says to connect a phone when there is none", async () => {
  render(<Page at={door({ phones: 0 })} />)
  expect(await screen.findByText("Connect your phone first.")).toBeInTheDocument()
  await press("Connect my phone")
  expect(did).toEqual(["connect"])
})

it.each(["needs_python", "old_python"] as const)("gets a board ready with the same press: %s", async (state) => {
  answer.board = board({ state })
  render(<Page of={weather} />)
  await waitFor(() => expect(screen.getByRole("button", { name: "Put it on the board" })).toBeEnabled())
  await press("Put it on the board")
  await waitFor(() => expect(did).toEqual(["/update", "wifi p1 pico"]))
  act(() => FakeSocket.instances.at(-1)!.emit({ kind: "board", id: "p1", project_id: "p1", board: board({ state: "working", says: "Saving a copy of the CircuitPython" }) }))
  expect(await screen.findByText("Getting the board ready. Please leave the cable in.")).toBeInTheDocument()
})

it("opens no window when the board didn't get ready", async () => {
  answer.board = board({ state: "needs_python" })
  const fetched = globalThis.fetch
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (url.endsWith("/update") ? new Response(JSON.stringify({ error: "x" }), { status: 409 }) : fetched(url, init)))
  render(<Page of={weather} />)
  await waitFor(() => expect(screen.getByRole("button", { name: "Put it on the board" })).toBeEnabled())
  await press("Put it on the board")
  await waitFor(() => expect(screen.getByRole("button", { name: "Put it on the board" })).toBeEnabled())
  expect(did).toEqual([])
})

it("says why the window didn't come, and offers it again", async () => {
  render(<Page of={weather} at={door({ open: () => Promise.reject("Finish the other question first.") })} />)
  await screen.findByText("Your alarm is plugged in.")
  await press("Put it on the board")
  expect(await screen.findByText("Finish the other question first.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled()
})

it("never says twice that it didn't work, and has nothing to close on the page", async () => {
  render(<Page of={weather} at={door({ open: () => Promise.reject("That didn’t work. Close this and try again.") })} />)
  await screen.findByText("Your alarm is plugged in.")
  await press("Put it on the board")
  expect(await screen.findByText("Leave the cable in and try it once more.")).toBeInTheDocument()
  expect(screen.getAllByText(/didn’t work/)).toHaveLength(1)
})

it("takes no password in a browser, and says where to type it", async () => {
  answer.board = board({ state: "running", wifi: true, online: "no_wifi", values: { state: "cold" } })
  const { unmount } = render(<Page at={null} />)
  expect((await screen.findAllByText("Your alarm didn’t get online.")).length).toBeGreaterThan(0)
  expect(screen.queryByRole("button", { name: "Connect it again" })).toBeNull()
  expect(screen.queryByRole("button", { name: "Take my Wi-Fi off it" })).toBeNull()
  unmount()
  answer.board = board()
  render(<Page at={null} />)
  expect(await screen.findByText(/can only be typed in the nurb app/)).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Put it on the board" })).toBeDisabled()
})

it.each([
  ["yes", "Online", null], ["wrong_password", "The password doesn’t seem right.", "Connect it again"], ["not_found", "Your alarm can’t find your Wi-Fi.", "Connect it again"],
  ["no_wifi", "Your alarm didn’t get online.", "Connect it again"], ["no_answer", "On your Wi-Fi, but not online yet.", null], ["refused", "nurb.app doesn’t know your alarm any more.", "Connect it again"], [undefined, "Not online yet", null],
] as const)("the card says how it is online: %s", async (online, says, way) => {
  answer.board = board({ state: "running", wifi: true, online, values: { state: "cold" } })
  render(<Page />)
  const row = await screen.findByRole("region", { name: "Wi-Fi" })
  expect(row).toHaveTextContent(says)
  const step = screen.getByTestId("step")
  if (way) {
    expect(step).toHaveTextContent(says)
    await userEvent.click(screen.getAllByRole("button", { name: way })[1])
    expect(did).toEqual(["wifi p1 pico"])
  } else expect(screen.queryByRole("button", { name: "Connect it again" })).toBeNull()
  if (online === "yes") expect(step).toHaveTextContent("Your freezer alarm is online.")
})

it("sends a test message and takes the Wi-Fi off, each in the window", async () => {
  answer.board = board({ state: "running", wifi: true, online: "yes", values: { state: "cold" } })
  render(<Page />)
  await screen.findByRole("region", { name: "Wi-Fi" })
  await press("Send a test message")
  expect(screen.getByRole("button", { name: "Take my Wi-Fi off it" })).toBeDisabled()
  await act(async () => close())
  await waitFor(() => expect(screen.getByRole("button", { name: "Take my Wi-Fi off it" })).toBeEnabled())
  await press("Take my Wi-Fi off it")
  expect(did).toEqual(["wifi_online p1 pico", "wifi_off p1 pico"])
})

it("puts a change on from the card through the window too, and shows nothing of this for a board that stays offline", async () => {
  answer.board = board({ state: "newer_here", wifi: true })
  const { unmount } = render(<Page of={weather} />)
  await waitFor(() => expect(screen.getAllByRole("button", { name: "Put it on the board" })).toHaveLength(2))
  await userEvent.click(screen.getAllByRole("button", { name: "Put it on the board" })[1])
  await waitFor(() => expect(did).toEqual(["wifi p1 pico"]))
  unmount()
  answer.board = { state: "running", says: "", board: "Pico W", values: { state: "cold" } }
  render(<Page of={weather} />)
  await screen.findByRole("complementary", { name: "On the board" })
  expect(screen.queryByRole("region", { name: "Wi-Fi" })).toBeNull()
})

import { act, fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import * as api from "./api"
import type { BoardState, Circuit, FirstTurn, WireGroup } from "./api"
import type { Desk } from "./board"
import type { ShownStep } from "./closing"
import { asked, begins, useFirstTry, whatNurbDoes } from "./FirstTry"

const arrow = Array.from({ length: 6 }, (_, n) => [n * 10, 50] as [number, number])
let face: api.FirstMark["face"]
const mark = (side: "left" | "right") => ({ face, width: 720, height: 600, side, battery: [300, 100] as [number, number], button: [200, 200] as [number, number], arrow })
const step = (is: "stand" | "wheels" | "code" | "drive") => ({ heading: "16", text: { stand: "Put the robot on its stand.", wheels: "Try the wheels.", code: "Give it its own code.", drive: "Let it drive." }[is], first: { is, switch: "The switch is on the battery holder.", marks: is === "wheels" ? [mark("right"), mark("left")] : [mark("right")] }, pictures: [], hardware: [], uses: [] }) as unknown as ShownStep
const circuit = {
  devices: [
    { called: "robot", name: "Robot board", pins: [] },
    { called: "cells", name: "Holder for 4 AA batteries with a switch", pins: [{ pin: "red", does: "supply" }] },
  ],
  joins: [
    { n: 1, kind: "wire", pairs: [["left.red", "robot.M1A"]] }, { n: 2, kind: "wire", pairs: [["left.white", "robot.M1B"]] },
    { n: 3, kind: "wire", pairs: [["cells.red", "robot.VIN"]] }, { n: 4, kind: "plug", pairs: [["neck.orange", "robot.GP0"]] },
  ],
  programs: [{ device: "robot", code: "drive", signals: { left_a: "board.GP8", head: "board.GP0" } }],
} as unknown as Circuit
const row = (n: number, name: string, to: string) => ({ n, name, to, colors: ["#d33"], edge: "#a11" })
const wires: WireGroup[] = [{ title: "Left", rows: [row(1, "Red", "M1A"), row(2, "White", "M1B")] }, { title: "Batteries", rows: [row(3, "Red", "+")] }, { title: "Head", rows: [row(4, "Orange", "GP0")] }]
const TURNS: FirstTurn[] = [{ motor: "left" }, { motor: "right" }]
const board = (state: BoardState["state"], first = { turns: TURNS, head: true, passed: false }): BoardState => ({ state, says: "", board: "robot board", first })

let now: (next: BoardState) => void
const put = vi.fn()
const next = vi.fn()
const ask = vi.fn()

function Page({ is, start }: { is: "stand" | "wheels" | "code" | "drive"; start: BoardState }) {
  const [state, setState] = useState(start)
  now = setState
  const desk = { board: state, putting: false, put, refresh: vi.fn(), asks: null, picture: null } as unknown as Desk
  const it = useFirstTry({ step: step(is), desk, circuit, wires, projectId: "p", onAsk: ask, toWheels: vi.fn() })!
  const { body, button, first } = it.show(next, () => {}, (n) => <img alt={`picture ${n}`} />)
  return <main><h1>{first.title}</h1><p>{first.more}</p>{body}<footer>{first.back}{button}</footer><output>{it.looking?.join()}</output></main>
}

const press = async (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })))
const says = (text: string) => expect(screen.getByRole("main").textContent).toContain(text)

beforeEach(() => {
  // As the engine: it keeps the answer and says all of them.
  let seen: FirstTurn[] = TURNS
  vi.spyOn(api, "sawWheel").mockImplementation(async (_, turn, wheel, forward) => {
    seen = seen.map((one) => (one.motor === turn ? { motor: turn, wheel, forward } : one))
    return { board: board("no_board", { turns: seen, head: true, passed: seen.every((one) => one.wheel) }) }
  })
  vi.spyOn(api, "testOnBoard").mockResolvedValue({ rev: "1" })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

async function toTheQuestion() {
  render(<Page is="wheels" start={board("no_board")} />)
  says("Switch the batteries off.")
  await press("They’re off")
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Waiting for the cable…" }).disabled).toBe(true)
  act(() => now(board("ready")))
  says("The robot is connected.")
  await press("Put the test on the robot")
  expect(api.testOnBoard).toHaveBeenCalledWith("p")
  act(() => now(board("testing")))
  says("Pull the cable out.")
  act(() => now(board("no_board")))
  says("It won’t move yet. It waits for you to press its button.")
  await press("They’re on")
  await press("It moved")
  says("Did the left wheel go forward?")
}

test("from the batteries off to both wheels, by what the person says and what nurb sees of the cable", async () => {
  await toTheQuestion()
  // The left wheel is seen from its own side.
  expect(screen.getAllByAltText("picture 1")).toHaveLength(2)
  await press("No, backward")
  expect(api.sawWheel).toHaveBeenLastCalledWith("p", "left", "left", false)
  says("Did the right wheel go forward?")
  says("It turns second.")
  await press("Yes")
  expect(api.sawWheel).toHaveBeenLastCalledWith("p", "right", "right", true)
  says("Did its head look to both sides?")
  await press("Yes")
  says("The left wheel ran backward, so nurb turns it round in the code. You don’t have to move a wire.")
  await press("Next")
  expect(next).toHaveBeenCalledOnce()
})

test("another board that stays plugged in, and somebody else’s code, don’t hold the test up", async () => {
  render(<Page is="wheels" start={{ ...board("ready"), ask: "code", hash: "h" }} />)
  await press("They’re off")
  await press("Put the test on the robot")
  expect(api.testOnBoard).toHaveBeenCalledWith("p")
  act(() => now(board("testing")))
  says("Pull the cable out.")
  act(() => now(board("other_board")))
  says("It won’t move yet. It waits for you to press its button.")
})

test("the other wheel turned: the question is about that one, and then the one that is left", async () => {
  await toTheQuestion()
  await press("Something else")
  await press("The other wheel turned")
  says("Did the right wheel go forward?")
  says("nurb swaps left and right for you.")
  await press("Yes")
  expect(api.sawWheel).toHaveBeenLastCalledWith("p", "left", "right", true)
  says("Did the left wheel go forward?")
})

test("a wheel that didn’t turn shows its own two wires, and nothing at all the batteries’", async () => {
  await toTheQuestion()
  await press("Something else")
  await press("It didn’t turn")
  says("The left wheel didn’t turn.")
  says("Switch the batteries off before you touch a wire.")
  expect(screen.getAllByRole("listitem").map((one) => one.textContent)).toEqual(["RedM1A", "WhiteM1B"])
  await press("Try again")
  await press("Nothing moved")
  says("Check three things.")
  await press("Check the wires")
  expect(screen.getAllByRole("listitem").map((one) => one.textContent)).toEqual(["Red+"])
})

test("an answer that nurb didn’t get stays a question", async () => {
  await toTheQuestion()
  vi.mocked(api.sawWheel).mockRejectedValueOnce(new Error("Put the test on the robot first."))
  await press("Yes")
  says("Did the left wheel go forward?")
  expect(screen.getByRole("alert").textContent).toBe("Put the test on the robot first.")
})

test("its own code waits for the test, and goes on with the button of every other board", async () => {
  const passed = { turns: TURNS, head: true, passed: true }
  render(<Page is="code" start={board("no_board", passed)} />)
  await press("They’re off")
  act(() => now(board("newer_here", passed)))
  await press("Put the code on the robot")
  expect(put).toHaveBeenCalledOnce()
  act(() => now(board("starting", passed)))
  says("The robot has its own code now.")
  act(() => now(board("no_board", passed)))
  await press("They’re on")
  expect(next).toHaveBeenCalledOnce()
})

test("without the test there is no way to its own code", () => {
  render(<Page is="code" start={board("no_board")} />)
  says("Try the wheels first.")
  expect(screen.queryByRole("button", { name: "They’re off" })).toBeNull()
})

test("on the floor it is gentle first, and something wrong goes to the chat", async () => {
  render(<Page is="drive" start={board("no_board")} />)
  says("Put it on the floor, never on a table.")
  await press("Next")
  says("after 20 seconds it stops by itself.")
  await press("Something was wrong")
  expect(ask.mock.calls[0][0]).toContain("something was wrong")
  await press("It drove well")
  says("Full speed this time.")
})

test("its eyes are only where the design has a face, and go with what happens", async () => {
  const eyes = () => screen.queryAllByTestId("eyes").map((one) => one.getAttribute("data-mood"))
  const { unmount } = render(<Page is="drive" start={board("no_board")} />)
  expect(eyes()).toEqual([])
  unmount()
  face = [[100, 100], [160, 130], [100, 150]]
  render(<Page is="drive" start={board("no_board")} />)
  expect(eyes()).toEqual(["asleep"])
  await press("Next")
  expect(eyes()).toEqual(["awake"])
  await press("It drove well")
  expect(eyes()).toEqual(["happy"])
  face = undefined
})

test("where a step begins, and which wheel a question is about", () => {
  expect(begins("wheels", board("testing"))).toEqual({ is: "out" })
  expect(begins("wheels", board("no_board", { turns: TURNS, head: false, passed: true }))).toEqual({ is: "moves" })
  expect(begins("code", board("running"))).toEqual({ is: "out" })
  expect(begins("code", { ...board("stopped"), trouble: { is: "error", said: "" } })).toEqual({ is: "off" })
  expect(asked(TURNS, 0)).toBe("left")
  expect(asked(TURNS, 0, true)).toBe("right")
  expect(asked([{ motor: "left", wheel: "right", forward: true }, { motor: "right" }], 1)).toBe("left")
})

test("what nurb does about each answer", () => {
  const saw = (a: string, forwardA: boolean, b: string, forwardB: boolean): FirstTurn[] => [{ motor: "left", wheel: a, forward: forwardA }, { motor: "right", wheel: b, forward: forwardB }]
  expect(whatNurbDoes(saw("left", true, "right", true))).toBe("Both wheels go forward.")
  expect(whatNurbDoes(saw("left", false, "right", false))).toBe("Both wheels ran backward, so nurb turns them round in the code. You don’t have to move a wire.")
  expect(whatNurbDoes(saw("right", true, "left", true))).toBe("Left and right were swapped, so nurb swaps them in the code. You don’t have to move a wire.")
})

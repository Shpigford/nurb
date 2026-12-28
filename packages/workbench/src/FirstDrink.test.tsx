import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { BoardState } from "./api"
import type { Desk } from "./board"
import FirstDrink, { drinkWords } from "./FirstDrink"

const { testWire } = vi.hoisted(() => ({ testWire: vi.fn() }))
vi.mock("./api", async (real) => ({ ...(await real<object>()), testWire }))

const board = (state: string, more: Partial<BoardState> = {}): BoardState => ({ state: "running", says: "", board: "Pico", values: { state, wait: "600", drinks: "0" }, story: { since: 100, name: "soil", points: [], happened: [{ at: 1000, is: "woke" }], drinks: [] }, ...more })
const watch = { wire: 9, run: "Run the pump", flow: { d: "M0 0L10 10", width: 1200, height: 900 } }
const page = (it: BoardState) => <FirstDrink desk={{ board: it } as Desk} watch={watch} projectId="p" picture={<img alt="the plant" />} />

afterEach(() => vi.useRealTimers())

describe("the first drink", () => {
  it("counts down to it, and never below any moment now", () => {
    expect(drinkWords(board("thirsty"), { drank: false, now: 1060 }).small).toContain("within about 9 minutes.")
    expect(drinkWords(board("thirsty"), { drank: false, now: 1590 }).small).toContain("within about 1 minute.")
    expect(drinkWords(board("thirsty"), { drank: false, now: 2000 }).small).toBe("The first drink comes any moment now.")
  })
  it("says what to do when it can't drink", () => {
    expect(drinkWords(board("stopped: is the glass empty?"), { drank: false, now: 0 }).big).toBe("It stopped. Is the glass empty?")
    expect(drinkWords(board("no answer: is the sensor's wire loose?"), { drank: false, now: 0 }).big).toBe("It doesn’t hear the sensor.")
    expect(drinkWords(board("can't feel: is the sensor out of the soil?"), { drank: false, now: 0 }).big).toBe("The sensor feels air.")
    expect(drinkWords(null, { drank: false, now: 0 }).big).toBe("Looking for the board.")
    expect(drinkWords(board("", { state: "no_board", values: undefined, story: undefined }), { drank: false, now: 0 }).big).toBe("Plug the Pico into this computer.")
  })
  it("lets the water run while it drinks and says that it works", () => {
    vi.useFakeTimers({ now: 2_000_000 })
    const { rerender } = render(page(board("thirsty")))
    expect(screen.queryByTestId("water")).toBeNull()
    rerender(page(board("drinking")))
    expect(screen.getByTestId("water")).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("It’s drinking!")
    const after = board("thirsty")
    after.values!.drinks = "1"
    after.story!.happened.push({ at: 2001, is: "drink", first: true })
    rerender(page(after))
    expect(screen.getByRole("status")).toHaveTextContent("That was its very first drink.Did water come out of the tube? Then it works.")
    act(() => void vi.advanceTimersByTime(6000))
    expect(screen.queryByTestId("water")).toBeNull()
  })
  it("goes by the count of the board, whatever it had before", () => {
    const told = (drinks: string) => board("thirsty", { story: undefined, values: { state: "thirsty", drinks } })
    const { rerender } = render(page(told("4")))
    expect(screen.getByRole("status")).toHaveTextContent("It’s thirsty.")
    rerender(page(told("5")))
    expect(screen.getByRole("status")).toHaveTextContent("That was a drink.")
  })
  it("lets somebody with wet soil see the water anyway", async () => {
    testWire.mockResolvedValue({})
    render(page(board("happy")))
    expect(screen.getByRole("status")).toHaveTextContent("it isn’t thirsty")
    await userEvent.click(screen.getByRole("button", { name: "Run the pump" }))
    expect(testWire).toHaveBeenCalledWith("p", 9, "nudge")
    expect(await screen.findByText("Did water come out?")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Once more" })).toBeEnabled()
  })
  it("lets nobody press while it drinks, and somebody who waits", () => {
    const { rerender } = render(page(board("thirsty")))
    expect(screen.getByRole("button", { name: "Run the pump" })).toBeEnabled()
    rerender(page(board("drinking")))
    expect(screen.queryByRole("button")).toBeNull()
  })
  it("counts from the button, because the board starts anew then, and lets go of its question at the drink", async () => {
    testWire.mockResolvedValue({})
    const at = Date.now() / 1000
    const waits = (state: string, drinks: string) => board(state, { values: { state, drinks, wait: "600" }, story: { since: at - 540, name: "soil", points: [], happened: [], drinks: [] } })
    const { rerender } = render(page(waits("thirsty", "0")))
    expect(screen.getByRole("status")).toHaveTextContent("within about 1 minute.")
    await userEvent.click(screen.getByRole("button", { name: "Run the pump" }))
    expect(await screen.findByText(/within about 10 minutes\./)).toHaveTextContent("Run the pump once more.")
    rerender(page(waits("drinking", "1")))
    rerender(page(waits("thirsty", "1")))
    expect(screen.getByRole("status")).toHaveTextContent("That was a drink.")
  })
})

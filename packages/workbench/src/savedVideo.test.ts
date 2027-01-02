import { afterEach, expect, it, vi } from "vitest"
import { filmFor } from "./savedVideo"

const { answers } = vi.hoisted(() => ({ answers: { left: 0 } }))
vi.mock("./api", () => ({
  fetchMoves: async () => ({ state: "ready", more: answers.left-- > 0, n: 1 }),
  fetchShapes: async () => new ArrayBuffer(0),
}))
afterEach(() => vi.useRealTimers())

it("waits until every way in was looked for, so a slow computer saves the same video as a fast one", async () => {
  vi.useFakeTimers()
  answers.left = 300 // a little over three minutes
  const film = filmFor({ moves: "/moves", shapes: "/shapes" }, [], new AbortController().signal)
  let done = false
  void film.then(() => (done = true))
  await vi.advanceTimersByTimeAsync(120_000)
  expect(done).toBe(false)
  await vi.advanceTimersByTimeAsync(120_000)
  expect((await film)![0]).toMatchObject({ more: false })
})

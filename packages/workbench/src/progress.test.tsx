import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { FakeSocket, installSocket } from "./socket-stub"

beforeEach(() => {
  vi.resetModules()
  installSocket()
})
afterEach(() => vi.unstubAllGlobals())

const at = (over = {}) => ({ doing: "building", name: "lid", done: 1, total: 3, ...over })

describe("progress", () => {
  it("follows one part, and lets go when the work or the engine ends", async () => {
    const { useProgress } = await import("./progress")
    const { result, rerender } = renderHook(({ part }) => useProgress("p1", part), { initialProps: { part: "box" } })
    const say = (event: object) => act(() => FakeSocket.instances.at(-1)!.emit({ kind: "progress", project_id: "p1", id: "box", ...event }))
    say({ progress: at() })
    expect(result.current).toMatchObject({ name: "lid", done: 1 })
    say({ id: "other", progress: at({ name: "foot" }) })
    expect(result.current).toMatchObject({ name: "lid" })
    rerender({ part: "other" })
    expect(result.current).toBeNull()
    rerender({ part: "box" })
    say({ progress: at() })
    say({ progress: null })
    expect(result.current).toBeNull()
    say({ progress: at() })
    act(() => FakeSocket.instances.at(-1)!.drop())
    expect(result.current).toBeNull()
  })

  it("never has a page read its project again", async () => {
    const { useLive } = await import("./live")
    const heard = vi.fn()
    renderHook(() => useLive(heard))
    act(() => FakeSocket.instances.at(-1)!.emit({ kind: "progress", project_id: "p1", id: "box", progress: at() }))
    act(() => FakeSocket.instances.at(-1)!.emit({ kind: "build", project_id: "p1", id: "b" }))
    expect(heard).toHaveBeenCalledTimes(1)
  })

  it("puts the count in words where there is no bar", async () => {
    const { progressLine, progressWords } = await import("./progress")
    const named = (n: string) => `The ${n}`
    expect(progressWords(at() as never, named)).toBe("Building The lid")
    expect(progressLine(at() as never, named)).toBe("Building The lid, 1 of 3")
    expect(progressLine(at({ doing: "checking wood", name: null, done: 2, total: 5 }) as never, named)).toBe("Checking how the pieces fit together, 2 of 5")
    expect(progressLine(at({ doing: "picturing", name: null, done: 12, total: 59 }) as never, named)).toBe("Drawing the pictures, 12 of 59")
    expect(progressLine(at({ doing: "waiting", done: null, total: null }) as never, named)).toBe("Finishing The lid first")
    expect(progressLine(at({ doing: "waiting", name: null, done: null, total: null }) as never, named)).toBe("Getting ready")
    // How many parts are still to be made, which is the whole line.
    expect(progressLine(at({ doing: "updating", name: null, done: 2, total: 33 }) as never, named)).toBe("Updating 2 of 33 parts")
    expect(progressLine(at({ doing: "updating", name: null, done: 0, total: 33 }) as never, named)).toBe("Putting the parts together")
  })
})

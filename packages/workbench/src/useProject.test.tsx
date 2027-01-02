import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { configure } from "./api"
import { part, project } from "./fixtures"
import { FakeSocket, installSocket } from "./socket-stub"
import { useProject } from "./useProject"

const first = project("p1", "First", [part("bracket", "/glb/p1/bracket.glb")])

beforeEach(() => {
  installSocket()
})

afterEach(() => {
  configure({ base: "" })
  vi.unstubAllGlobals()
})

// Each answer in turn: the first fetch lands the project, the second is the failure
// under test.
function stubFetch(answers: (() => Response | Promise<Response>)[]) {
  let i = 0
  vi.stubGlobal("fetch", async () => {
    const answer = answers[Math.min(i, answers.length - 1)]
    i += 1
    return answer()
  })
}

describe("useProject", () => {
  it("reports missing when the project is gone", async () => {
    stubFetch([() => new Response(JSON.stringify({ error: "No project p1." }), { status: 404 })])
    const { result } = renderHook(() => useProject("p1"))
    await waitFor(() => expect(result.current.missing).toBe(true))
    expect(result.current.project).toBeNull()
  })

  it("asks for nothing again while a board on the desk talks", async () => {
    let asked = 0
    vi.stubGlobal("fetch", async () => { asked += 1; return new Response(JSON.stringify(first)) })
    const { result } = renderHook(() => useProject("p1"))
    await waitFor(() => expect(result.current.project).not.toBeNull())
    const before = asked
    const socket = FakeSocket.instances.at(-1)!
    for (let n = 0; n < 20; n++) act(() => socket.emit({ kind: "board", id: "p1", project_id: "p1", board: { state: "running", says: "", values: { soil: String(n) } } }))
    await new Promise((done) => setTimeout(done, 50))
    expect(asked).toBe(before)
    act(() => socket.emit({ kind: "build", id: "b", project_id: "p1" }))
    await waitFor(() => expect(asked).toBeGreaterThan(before))
  })

  it("reads once for changes that come together, and again only for one its answer has not seen", async () => {
    const waiting: ((at: number) => void)[] = []
    vi.stubGlobal("fetch", () => new Promise<Response>((done) => waiting.push((at) => done(new Response(JSON.stringify({ ...first, at }))))))
    const { result } = renderHook(() => useProject("p1"))
    await act(async () => waiting[0](10))
    await waitFor(() => expect(result.current.project).not.toBeNull())
    const socket = FakeSocket.instances.at(-1)!
    const change = (at?: number) => act(() => socket.emit({ kind: "part", id: "x", project_id: "p1", at }))
    change(11), change(12), change(13)
    expect(waiting).toHaveLength(2)
    await act(async () => waiting[1](13))
    expect(waiting).toHaveLength(2)
    change(14), change(15)
    await act(async () => waiting[2](14))
    await waitFor(() => expect(waiting).toHaveLength(4))
    // An older engine numbers nothing, and a new connection may have missed some: those never wait for a read that is out.
    change()
    expect(waiting).toHaveLength(5)
  })

  it("stops reporting missing once another project is asked for", async () => {
    stubFetch([
      () => new Response(JSON.stringify({ error: "No project p1." }), { status: 404 }),
      () => new Promise<Response>(() => {}),
    ])
    const { result, rerender } = renderHook(({ id }) => useProject(id), {
      initialProps: { id: "p1" },
    })
    await waitFor(() => expect(result.current.missing).toBe(true))

    // p2 has not answered yet, so nothing is known to be gone.
    rerender({ id: "p2" })
    await waitFor(() => expect(result.current.missing).toBe(false))
  })

  it("keeps the project on screen when the connection drops", async () => {
    stubFetch([
      () => new Response(JSON.stringify(first)),
      () => Promise.reject(new TypeError("Failed to fetch")),
    ])
    const { result } = renderHook(() => useProject("p1"))
    await waitFor(() => expect(result.current.project?.id).toBe("p1"))

    result.current.reload()
    await waitFor(() => expect(result.current.project?.id).toBe("p1"))
    expect(result.current.missing).toBe(false)
  })

  it("keeps the project on screen when the engine answers 503", async () => {
    stubFetch([
      () => new Response(JSON.stringify(first)),
      () => new Response("restarting", { status: 503 }),
    ])
    const { result } = renderHook(() => useProject("p1"))
    await waitFor(() => expect(result.current.project?.id).toBe("p1"))

    result.current.reload()
    await waitFor(() => expect(result.current.project?.id).toBe("p1"))
    expect(result.current.missing).toBe(false)
  })
})

describe("a shape sent ahead of its checks", () => {
  const at = (second: number) => `2026-09-01T00:00:${second}.000001+00:00`
  const run = (id: string, second: number, wall: number) => {
    const p = part("bracket", `/glb/p1/bracket.glb?run=${id}`)
    return project("p1", "First", [{ ...p, overrides: { wall }, build: { ...p.build!, id, started_at: at(second) } }])
  }
  const shape = (id: string, second: number, wall: number, over = {}) => ({
    kind: "shape", id, project_id: "p1",
    shape: { part_id: "part-bracket", revision_id: "r1", started_at: at(second), overrides: { wall }, stats: { bbox: [1, 2, 3] }, glb_url: `/glb/p1/bracket.glb?run=${id}`, ...over },
  })
  const shown = (result: { current: ReturnType<typeof useProject> }) => {
    const { overrides, build } = result.current.project!.parts[0]
    return [build!.id, overrides.wall, !!build!.checking]
  }
  const open = async (reads: (() => Response | Promise<Response>)[]) => {
    const fetches = vi.fn()
    let i = 0
    vi.stubGlobal("fetch", async () => {
      fetches()
      return reads[Math.min(i++, reads.length - 1)]()
    })
    const { result } = renderHook(() => useProject("p1"))
    await waitFor(() => expect(result.current.project).not.toBeNull())
    const say = (event: unknown) => act(async () => FakeSocket.instances.at(-1)!.emit(event))
    return { result, fetches, say }
  }

  it("is on the page at once, and nothing is read for it", async () => {
    const { result, fetches, say } = await open([() => new Response(JSON.stringify(run("a", 10, 2)))])
    await say(shape("b", 20, 3))
    expect(shown(result)).toEqual(["b", 3, true])
    expect(fetches).toHaveBeenCalledTimes(1)
    // A printer or hardware saved meanwhile is about the bench, not this build.
    await say({ kind: "workshop", id: "", project_id: null })
    expect(shown(result)).toEqual(["b", 3, true])
  })

  it("keeps its address when the checks arrive", async () => {
    const { result, say } = await open([() => new Response(JSON.stringify(run("a", 10, 2))), () => new Response(JSON.stringify(run("b", 20, 3)))])
    await say(shape("b", 20, 3))
    const url = result.current.project!.parts[0].build!.glb_url
    await say({ kind: "build", id: "b", project_id: "p1" })
    await waitFor(() => expect(shown(result)).toEqual(["b", 3, false]))
    expect(result.current.project!.parts[0].build!.glb_url).toBe(url)
  })

  it("is never replaced by an older drag, however late that one answers", async () => {
    let answer!: (r: Response) => void
    const late = new Promise<Response>((resolve) => { answer = resolve })
    const { result, say } = await open([() => new Response(JSON.stringify(run("a", 10, 2))), () => late])
    await say(shape("b", 20, 3))
    await say({ kind: "build", id: "b", project_id: "p1" }) // its read hangs
    await say(shape("c", 30, 4))
    await act(async () => answer(new Response(JSON.stringify(run("b", 20, 3)))))
    expect(shown(result)).toEqual(["c", 4, true])
    // Nor does a shape that was itself on its way for longer.
    const newer = await open([() => new Response(JSON.stringify(run("c", 30, 4)))])
    await newer.say(shape("b", 20, 3))
    expect(shown(newer.result)).toEqual(["c", 4, false])
  })

  it("stays when somebody's tools change, which are read again only where a size may follow them", async () => {
    const wooden = run("a", 10, 2)
    const { result, fetches, say } = await open([() => new Response(JSON.stringify(wooden))])
    await say({ kind: "tools", id: "tools", project_id: null })
    expect(fetches).toHaveBeenCalledTimes(1)
    wooden.parts[0].build!.stats = { making: { printed: 0, rows: [] } }
    await say({ kind: "part", id: "part-bracket", project_id: "p1" })
    await say(shape("b", 20, 3, { stats: { making: { printed: 0, rows: [] } } }))
    await say({ kind: "tools", id: "tools", project_id: null })
    expect(fetches).toHaveBeenCalledTimes(3)
    expect(shown(result)).toEqual(["b", 3, true])
  })

  it("goes when its build ends without a result, or belongs to another revision", async () => {
    const { result, say } = await open([() => new Response(JSON.stringify(run("a", 10, 2)))])
    await say(shape("b", 20, 3))
    await say({ kind: "shape", id: "b", project_id: "p1", shape: null })
    expect(shown(result)).toEqual(["a", 2, false])
    await say(shape("c", 30, 4, { revision_id: "r0" }))
    expect(shown(result)).toEqual(["a", 2, false])
  })
})

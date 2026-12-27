import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { ViewerIslandProps } from "@nurb/ui"
import PartView from "./PartView"
import type { LiveEvent } from "./live"
import { part, project } from "./fixtures"

const stage = vi.hoisted(() => ({ props: null as ViewerIslandProps | null, listeners: new Set<(event: unknown) => void>() }))
vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: (props: ViewerIslandProps) => {
    stage.props = props
    return <>{props.rulers?.map((ruler) => <div key={ruler.key}>{ruler.node}</div>)}</>
  },
}))
vi.mock("./live", async (importOriginal) => {
  const { useEffect, useRef } = await import("react")
  return {
    ...(await importOriginal<typeof import("./live")>()),
    useLive: (hear: (event: LiveEvent) => void) => {
      const latest = useRef(hear)
      latest.current = hear
      useEffect(() => {
        const listener = (event: unknown) => latest.current(event as LiveEvent)
        stage.listeners.add(listener)
        return () => void stage.listeners.delete(listener)
      }, [])
    },
  }
})

const circuit = {
  devices: [{ called: "clue", piece: "2" }, { called: "soil", piece: "3" }],
  joins: [{ pairs: [["soil.AOUT", "clue.1"]], through: "back" }, { pairs: [["charger.USB", "clue.USB"]] }],
}
const design = (inside = true) => {
  const base = part("thirsty_plant", "/plant.glb")
  return { ...base, id: "a", build: { ...base.build!, stats: { ...base.build!.stats, circuit, ...(inside ? { inside: true } : {}) } } }
}
const view = (one = design()) => <PartView project={{ ...project("p1", "Plant", [one]), folder: false }} partName={null} designer={null} chat={<p>chat</p>} />
const answer = (id: string) => ({
  id, case: ["0"], held: ["2"], beside: [], box: [[0, 0, 0], [1, 1, 1]], from: [0, -1, 0], faces: [], cables: [],
  lines: [{ from: [0, 0, 0], to: [0, 0, 9], says: "9 mm above the CLUE", why: "It needs 30. For the USB plug", short: true }],
})
let asked: string[] = []

beforeEach(() => {
  asked = []
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    if (url.includes("/inside")) {
      asked.push(url)
      return new Response(JSON.stringify(answer(design().build.id)), { headers: { "content-type": "application/json" } })
    }
    return new Response(JSON.stringify({ error: "not here" }), { status: 404, headers: { "content-type": "application/json" } })
  }))
})
afterEach(() => {
  vi.unstubAllGlobals()
  stage.props = null
})
const tell = () => act(async () => stage.listeners.forEach((hear) => hear({ kind: "inside", id: "a", project_id: "p1" })))

it("opens the case when the agent shows it, with the distances, and Done closes it", async () => {
  render(view())
  expect(stage.props?.inside).toBeNull()
  await tell()
  await waitFor(() => expect((stage.props?.inside as { case?: string[] } | null)?.case).toEqual(["0"]))
  expect(screen.getByText("9 mm above the CLUE")).toBeInTheDocument()
  expect(screen.getByText("It needs 30. For the USB plug")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "Done" }))
  expect(stage.props?.inside).toBeNull()
  expect(screen.queryByText("9 mm above the CLUE")).toBeNull()
})

it("closes with Escape too", async () => {
  render(view())
  await tell()
  await waitFor(() => expect(typeof stage.props?.inside).toBe("object"))
  fireEvent.keyDown(window, { key: "Escape" })
  expect(stage.props?.inside).toBeNull()
})

it("opens at a click on a board, and not on a sensor that hangs outside", async () => {
  render(view())
  const click = (piece: number) => act(async () => stage.props?.onSelect?.({ kind: "face", id: "f", count: 1, on: "part", piece, at: [0, 0, 0], normal: [0, 0, 1] } as never, false))
  await click(3)
  expect(asked).toEqual([])
  await click(2)
  await waitFor(() => expect(typeof stage.props?.inside).toBe("object"))
})

it("never asks for a design without electronics", async () => {
  render(view(design(false)))
  await tell()
  expect(asked).toEqual([])
  expect(stage.props?.inside).toBeNull()
})

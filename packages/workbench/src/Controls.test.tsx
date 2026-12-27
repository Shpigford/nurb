import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "./App"
import { part, printer, project, summaries } from "./fixtures"
import type { Part, Project } from "./api"
import { FakeSocket, installSocket } from "./socket-stub"

// The real island needs WebGL; the stage's data attribute is what the tests read.
const heard = vi.hoisted(() => [] as string[])
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({ activeSize, holes, sizes }: import("react").ComponentProps<typeof actual.ViewerIsland>) => (
      <>
        <div data-testid="viewer" data-active={holes?.some((h) => h.param === activeSize) ? activeSize : undefined} />
        {sizes?.map((s) => <div key={s.key} data-px-mm="10" data-dx="1" data-dy="0">{s.node}</div>)}
      </>
    ),
    cue: (name: string) => heard.push(name),
  }
})

interface Call {
  url: string
  method: string
  body: Record<string, unknown> | null
}

let calls: Call[] = []
let state: Project

const base = part("lid", "/glb/p2/lid.glb?run=1")

function withPart(over: Partial<Part>): Project {
  return project("p2", "Second", [{ ...base, ...over }])
}

function withPartIn(p: Project, over: Partial<Part>): Project {
  return { ...p, parts: p.parts.map((part) => ({ ...part, ...over })) }
}

function sent(tail: string) {
  return calls.filter((c) => c.url.endsWith(tail) && c.method === "POST")
}

function install(routes: Record<string, (body: Record<string, unknown> | null) => unknown> = {}) {
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET"
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null
    calls.push({ url, method, body })
    if (url === "/api/projects") return new Response(JSON.stringify({ projects: summaries }))
    if (url === "/api/projects/p2" && method === "GET") return new Response(JSON.stringify(state))
    const handler = routes[`${method} ${url}`]
    if (!handler) return new Response("nothing here", { status: 404 })
    const answer = await handler(body)
    return answer instanceof Response ? answer : new Response(JSON.stringify(answer))
  })
}

beforeEach(() => {
  calls = []
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  heard.length = 0
  state = withPart({})
  installSocket()
  URL.createObjectURL = vi.fn(() => "blob:lid") as never
  URL.revokeObjectURL = vi.fn() as never
  history.replaceState(null, "", "/?project=p2&part=lid")
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** Over to Print, with the printer's row open unless there is no printer yet. */
const toPrint = async (row = true) => {
  await userEvent.click(await screen.findByRole("radio", { name: "Print" }))
  if (row) await userEvent.click(await screen.findByRole("button", { name: / mm$/, expanded: false }))
}
// Each size test renders the whole app and waits out a debounce, a request and a
// rebuild. A loaded CI runner has taken over a second for that chain, so the waits
// below allow five, and the tests get room for two of them.
describe("sizes", { timeout: 15000 }, () => {
  const width = { name: "width", kind: "float" as const, default: 80 }
  const wide = { ...base.build!, stats: { bbox: [80, 40, 10] as [number, number, number] } }
  const saved = { "POST /api/parts/part-lid/size": (body: Record<string, unknown> | null) => ({ revision_id: "r1", change: { name: "width", from: 80, to: body!.value, variant: null } }) }
  /** The width over the button, once the page has settled: its opening effects call off any build that is queued. */
  const field = async () => {
    const box = await screen.findByRole("textbox", { name: "Width in mm" })
    await act(async () => {})
    return box
  }
  const type = (box: HTMLElement, value: number) => {
    fireEvent.focus(box)
    fireEvent.change(box, { target: { value: String(value) } })
    fireEvent.keyDown(box, { key: "Enter" })
    fireEvent.blur(box)
  }

  it("posts the whole value map once, after the debounce", async () => {
    state = withPart({ params: [{ name: "wall", kind: "float", default: 2 }, width], overrides: { wall: 3 }, build: wide })
    install({ ...saved, "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)
    const box = await field()
    vi.useFakeTimers()
    type(box, 81)
    act(() => void vi.advanceTimersByTime(40))
    expect(sent("/params")).toHaveLength(0)
    act(() => void vi.advanceTimersByTime(200))
    vi.useRealTimers()
    await waitFor(() => expect(sent("/params")).toHaveLength(1), { timeout: 5000 })
    expect(sent("/params")[0].body).toEqual({ values: { width: 81, wall: 3 }, attempt: expect.any(String), typed: ["width"] })
  })

  it("keeps just the latest value behind a slow build", async () => {
    state = withPart({ params: [width], build: wide })
    let finish!: () => void
    const slow = new Promise<void>((resolve) => { finish = resolve })
    install({ ...saved, "POST /api/parts/part-lid/size": async (asked: unknown) => {
      const { name, was, value } = asked as { name: string; was: number; value: number }
      if (value !== 81) return { revision_id: "r2", change: { name, from: was, to: value, variant: null } }
      await slow
      return { refused: "Stopped.", why: "stopped" }
    } })
    render(<App />)
    const box = await field()
    for (const value of [81, 82, 83]) {
      type(box, value)
      await waitFor(() => expect(sent("/size")).toHaveLength(1))
    }
    await act(async () => finish())
    await waitFor(() => expect(sent("/size").map((c) => c.body!.value)).toEqual([81, 83]))
    // The save builds it, so the page asks for no build of its own.
    expect(sent("/params")).toEqual([])
    // The work on the value that was left ends, and only that one is named.
    const called = sent("/params/call-off").map((c) => c.body)
    expect(called.length).toBeGreaterThan(0)
    for (const body of called) expect(body).toEqual({ attempt: (sent("/size")[0].body as { attempt: string }).attempt, stop: true })
  })

  it("cues once when a rebuild the user watched comes back passing", async () => {
    state = withPart({ params: [width], build: wide })
    install({ ...saved, "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)
    const box = await field()
    // Opening a part that was already built is not news, so nothing has sounded yet.
    expect(heard).not.toContain("ready")
    vi.useFakeTimers()
    type(box, 81)
    act(() => void vi.advanceTimersByTime(300))
    vi.useRealTimers()
    await waitFor(() => expect(heard.filter((c) => c === "ready")).toHaveLength(1), { timeout: 5000 })
  })

  const dimension = (name: string, value_mm: number, source?: string) => ({ name, value_mm, how: "calipers", ...(source && { source }), provisional: false })
  it.each([
    ["the plan measured", { dimensions: [dimension("width", 25, "measured"), dimension("height", 10, "doctrine")], of: "lid", own: undefined }],
    ["the part says are fixed, and not a sibling's plan", { dimensions: [dimension("height", 10, "standard")], of: "base", own: ["width"] }],
    ["an older engine measured", { dimensions: [dimension("width", 25)], of: "lid", own: undefined }],
  ])("locks the sizes %s, and no rule of thumb", async (_, { dimensions, of, own }) => {
    state = {
      ...withPart({
        params: [{ name: "width", kind: "float", default: 25 }, { name: "height", kind: "float", default: 10 }],
        build: { ...base.build!, stats: { bbox: [25, 60, 10] } },
        ...(own && { set_by_plan: own }),
      }),
      spec: { part_name: of, summary: "A lid", params: [], dimensions, acceptance: [], conventions: { expose_params: true, parameter_style: "keyword" } } as Project["spec"],
    }
    install()
    render(<App />)
    expect(await screen.findByRole("textbox", { name: "Height in mm" })).toBeVisible()
    expect(screen.queryByRole("textbox", { name: "Width in mm" })).toBeNull()
  })

  it("drops a queued rebuild when the view goes away", async () => {
    state = withPart({ params: [width], build: wide })
    install({ ...saved, "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    const view = render(<App />)
    const box = await field()
    vi.useFakeTimers()
    type(box, 81)
    act(() => void vi.advanceTimersByTime(40))
    view.unmount()
    act(() => void vi.advanceTimersByTime(400))
    vi.useRealTimers()
    expect(sent("/params")).toHaveLength(0)
  })

  it("shows the server's sentence when a build is refused", async () => {
    state = withPart({ build: null, params: [] })
    install({ "POST /api/parts/part-lid/params": () => new Response(JSON.stringify({ error: "build lid once before changing it" }), { status: 400 }) })
    render(<App />)
    await userEvent.click(await screen.findByRole("button", { name: "Build Lid" }))
    expect((await screen.findAllByText("build lid once before changing it", {}, { timeout: 5000 })).length).toBeGreaterThan(0)
  })

  it("swaps the stage geometry when the rebuild lands", async () => {
    install()
    render(<App />)
    await waitFor(() =>
      expect(screen.getByTestId("stage")).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=1")
    )

    state = withPart({ build: { ...base.build!, id: "b2", glb_url: "/glb/p2/lid.glb?run=b2" } })
    FakeSocket.instances[0].emit({ kind: "build", id: "b2", project_id: "p2" })
    await waitFor(() =>
      expect(screen.getByTestId("stage")).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b2")
    )
  })
})

describe("first build", () => {
  it("builds a part that has never built, from the stage", async () => {
    state = withPart({ build: null, params: [] })
    install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)

    await userEvent.click(await screen.findByRole("button", { name: "Build Lid" }))
    await waitFor(() => expect(sent("/params")).toHaveLength(1), { timeout: 5000 })
    expect(sent("/params")[0].body).toEqual({ values: {}, attempt: expect.any(String) })
  })
})

const BENCH = {
  printers: [
    { name: "bambu_x1c", label: "Bambu Lab X1 Carbon", brand: "Bambu Lab", bed: [256, 256, 256], default: true },
    { name: "prusa_mk4", label: "Prusa MK4", brand: "Prusa", bed: [250, 210, 220], default: false },
  ],
  catalogue: [
    { name: "bambu_x1c", label: "Bambu Lab X1 Carbon", brand: "Bambu Lab", bed: [256, 256, 256] },
    { name: "prusa_mk4", label: "Prusa MK4", brand: "Prusa", bed: [250, 210, 220] },
    { name: "ender_3", label: "Creality Ender 3", brand: "Creality", bed: [220, 220, 250] },
  ],
  slicers: [{ name: "OrcaSlicer", path: "/Applications/OrcaSlicer.app" }],
  opener: { name: "OrcaSlicer", path: "/Applications/OrcaSlicer.app" },
}

describe("print time", () => {
  it("distinguishes two machines with one profile even after slicing", async () => {
    const model = printer("bambu_x1c", [256, 256, 256])
    state = {
      ...withPart({ build: { ...base.build!, slice: { kind: "slice", profile: model.name, grams: 42 } } }),
      folder: true,
      printer: { ...model, id: "one", label: "Bench" },
    }
    install({
      "GET /api/printers": () => ({
        ...BENCH,
        machines: [
          { ...BENCH.printers[0], id: "one", profile: model.name, name: "Bench" },
          { ...BENCH.printers[0], id: "two", profile: model.name, name: "Garage", default: false },
        ],
      }),
      "POST /api/projects/p2/printer": () => ({ printer: { ...model, id: "two", label: "Garage", nozzle: "0.6", nozzle_override: false } }),
      "POST /api/parts/part-lid/slice": () => ({ kind: "slice", profile: model.name, grams: 37 }),
    })
    render(<App />)
    await toPrint()
    await userEvent.click(await screen.findByRole("button", { name: "Change" }))
    expect(await screen.findByText("Whole project")).toBeInTheDocument()
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Garage" }))
    expect(sent("/printer")[0].body).toEqual({ machine_id: "two" })
    expect((await screen.findAllByText("Garage")).length).toBeGreaterThan(0)
    expect(screen.getByRole("combobox", { name: "Nozzle" })).toHaveDisplayValue("0.6 mm (printer)")
  })

  it("asks which printer, then names one and slices again", async () => {
    state = withPart({
      build: { ...base.build!, slice: { kind: "choose", profiles: ["bambu_x1c", "prusa_mk4"] } },
    })
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/projects/p2/printer": () => ({ printer: printer("prusa_mk4", [250, 210, 220]) }),
    })
    render(<App />)
    await toPrint(false)

    expect(await screen.findByText("Which printer is this part for?")).toBeInTheDocument()
    await userEvent.click(await screen.findByRole("button", { name: "Choose a printer" }))
    await userEvent.click(await screen.findByRole("menuitemradio", { name: /Prusa MK4/ }))

    await waitFor(() => expect(sent("/printer")).toHaveLength(1))
    expect(sent("/printer")[0].body).toEqual({ profile: "prusa_mk4" })
    expect(sent("/api/parts/part-lid/slice")).toHaveLength(1)
  })

  it("offers the catalogue when the bench is empty, and adds the one picked", async () => {
    state = { ...withPart({ build: { ...base.build!, slice: null } }), printer: null, printers: [] }
    install({
      "GET /api/printers": () => ({ ...BENCH, printers: [] }),
      "POST /api/printers": () => BENCH,
      "POST /api/projects/p2/printer": () => ({ printer: printer("prusa_mk4", [250, 210, 220]) }),
      "POST /api/parts/part-lid/slice": () => ({ kind: "slice", profile: "prusa_mk4", grams: 42 }),
    })
    render(<App />)

    await toPrint(false)
    expect(await screen.findByText(/Add your printer/)).toBeInTheDocument()
    await userEvent.click(await screen.findByRole("button", { name: "Add a printer" }))
    await userEvent.click(await screen.findByRole("button", { name: /Prusa MK4/ }))
    await userEvent.click(screen.getByRole("button", { name: "Add printer" }))

    await waitFor(() => expect(sent("/api/printers")).toHaveLength(1))
    expect(sent("/api/printers")[0].body).toEqual({ profile: "prusa_mk4" })
    await waitFor(() => expect(sent("/printer")).toHaveLength(1))
  })

  it("changes the material, keeps the machine, and prices again", async () => {
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/projects/p2/printer": () => ({ printer: { ...printer("prusa_mk4", [250, 210, 220]), material: "petg" } }),
      "POST /api/parts/part-lid/slice": () => ({ kind: "slice", profile: "prusa_mk4", grams: 40, seconds: 4000 }),
    })
    render(<App />)
    await toPrint()

    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Material" }), "PETG")

    await waitFor(() => expect(sent("/printer")).toHaveLength(1))
    expect(sent("/printer")[0].body).toEqual({ material: "petg" })
    await waitFor(() => expect(sent("/api/parts/part-lid/slice")).toHaveLength(1))
    expect(screen.getByRole("combobox", { name: "Material" })).toHaveValue("project:petg")
  })

  it("gives one part of a set its own material, says so, and puts it back", async () => {
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      folder: true,
      printer: { ...printer("prusa_mk4", [250, 210, 220]), material: "petg" },
      printers: ["prusa_mk4"],
    }
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/parts/part-lid/material": (body) => ({ material: body?.material ?? null, build: base.build }),
    })
    render(<App />)
    await toPrint()

    const material = await screen.findByRole("combobox", { name: "Material" })
    expect(material).toHaveValue("project:petg")
    expect(screen.queryByText(/Only this part\./)).not.toBeInTheDocument()
    await userEvent.selectOptions(material, "part:asa")

    await waitFor(() => expect(sent("/api/parts/part-lid/material")).toHaveLength(1))
    expect(sent("/api/parts/part-lid/material")[0].body).toEqual({ material: "asa" })
    expect(sent("/printer")).toHaveLength(0)
    expect(await screen.findByText("Only this part. Project: PETG.")).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: "Material" })).toHaveValue("part:asa")

    await userEvent.click(screen.getByRole("button", { name: "use PETG" }))
    await waitFor(() => expect(sent("/api/parts/part-lid/material")).toHaveLength(2))
    expect(sent("/api/parts/part-lid/material")[1].body).toEqual({ material: null })
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Material" })).toHaveValue("project:petg"))
    expect(screen.queryByText(/Only this part\./)).not.toBeInTheDocument()
  })

  it("offers saved slicer presets only to someone who has them", async () => {
    const mine = { ...printer("prusa_mk4", [250, 210, 220]), processes: ["Strong"] }
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: mine,
      printers: ["prusa_mk4"],
    }
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/projects/p2/printer": () => ({ printer: { ...mine, process: "Strong" } }),
      "POST /api/parts/part-lid/slice": () => ({ kind: "slice", profile: "prusa_mk4", grams: 50, seconds: 5000 }),
    })
    render(<App />)
    await toPrint()

    expect(screen.queryByRole("combobox", { name: "Filament preset" })).toBeNull()
    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Print preset" }), "Strong")

    await waitFor(() => expect(sent("/printer")).toHaveLength(1))
    expect(sent("/printer")[0].body).toEqual({ process: "Strong" })
    await waitFor(() => expect(sent("/api/parts/part-lid/slice")).toHaveLength(1))
  })

  it("draws the print row for a serve too old to send saved presets", async () => {
    // An engine before 1.21 sends a printer without the preset lists (NURB-DESKTOP-F).
    const { processes: _p, filaments: _f, ...old } = printer("prusa_mk4", [250, 210, 220])
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: old,
      printers: ["prusa_mk4"],
    }
    install({ "GET /api/printers": () => BENCH })
    render(<App />)
    await toPrint()

    expect(await screen.findByRole("combobox", { name: "Material" })).toBeInTheDocument()
    expect(screen.queryByRole("combobox", { name: "Print preset" })).toBeNull()
  })

  it("stays open after a choice clears the stored price", async () => {
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    const petg = { ...printer("prusa_mk4", [250, 210, 220]), material: "petg" }
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/projects/p2/printer": () => {
        // What the serve does: a new choice drops the price stored for the old one.
        state = { ...state, ...withPart({ build: { ...base.build!, slice: null } }), printer: petg }
        return { printer: petg }
      },
      "POST /api/parts/part-lid/slice": () => new Promise(() => {}),
    })
    render(<App />)
    await toPrint()

    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Material" }), "PETG")
    await waitFor(() => expect(sent("/printer")).toHaveLength(1))
    const fetched = () => calls.filter((c) => c.method === "GET" && c.url.endsWith("/api/projects/p2")).length
    const before = fetched()
    act(() => FakeSocket.instances[0].emit({ kind: "project", id: "p2", project_id: "p2" }))

    await waitFor(() => expect(fetched()).toBeGreaterThan(before))
    await act(() => new Promise((done) => setTimeout(done, 50)))
    expect(screen.getByRole("button", { name: / mm$/ })).toHaveAttribute("aria-expanded", "true")
  })

  it("prices the rebuilt part once, whichever lands first", async () => {
    const priced = { kind: "slice" as const, profile: "prusa_mk4", grams: 42, seconds: 4320 }
    state = {
      ...withPart({ build: { ...base.build!, slice: priced } }),
      folder: true,
      printer: { ...printer("prusa_mk4", [250, 210, 220]), material: "petg" },
      printers: ["prusa_mk4"],
    }
    const rebuilt = { ...base.build!, id: "run-asa", slice: null }
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/parts/part-lid/material": () => {
        // The change event beats the answer here, the order a slow request takes.
        state = withPartIn(state, { material: "asa", build: rebuilt })
        act(() => FakeSocket.instances[0].emit({ kind: "project", id: "p2", project_id: "p2" }))
        return { material: "asa", build: rebuilt }
      },
      "POST /api/parts/part-lid/slice": () => ({ ...priced, grams: 35 }),
    })
    render(<App />)
    await toPrint()

    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Material" }), "part:asa")

    await waitFor(() => expect(sent("/api/parts/part-lid/slice")).toHaveLength(1))
    expect(await screen.findByText("Only this part. Project: PETG.")).toBeInTheDocument()
    await new Promise((r) => setTimeout(r, 300))
    expect(sent("/api/parts/part-lid/slice")).toHaveLength(1)
  })

  it("prices again when an agent changes the nozzle", async () => {
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    install({
      "GET /api/printers": () => BENCH,
      "POST /api/parts/part-lid/slice": () => ({ kind: "slice", profile: "prusa_mk4", grams: 40, seconds: 3000 }),
    })
    render(<App />)
    await toPrint()
    expect(await screen.findByRole("combobox", { name: "Nozzle" })).toHaveValue("0.4")
    expect(sent("/api/parts/part-lid/slice")).toHaveLength(0)

    state = { ...state, printer: { ...printer("prusa_mk4", [250, 210, 220]), nozzle: "0.6" } }
    act(() => FakeSocket.instances[0].emit({ kind: "project", id: "p2", project_id: "p2" }))

    await waitFor(() => expect(screen.getByRole("combobox", { name: "Nozzle" })).toHaveValue("0.6"))
    await waitFor(() => expect(sent("/api/parts/part-lid/slice")).toHaveLength(1))
  })

  it("shuts the picker on a second press of CHANGE", async () => {
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    install({ "GET /api/printers": () => BENCH })
    render(<App />)
    await toPrint()

    const change = await screen.findByRole("button", { name: "Change" })
    await userEvent.click(change)
    expect(await screen.findByRole("menu", { name: "Print on" })).toBeInTheDocument()

    // The outside-click listener must not eat the press that the trigger toggles on.
    await userEvent.click(change)
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Print on" })).toBeNull())
  })

  it("puts a failure after the add in the row, not in a dialog that has gone", async () => {
    state = { ...withPart({ build: { ...base.build!, slice: null } }), printer: null, printers: [] }
    install({
      "GET /api/printers": () => ({ ...BENCH, printers: [] }),
      "POST /api/printers": () => BENCH,
      "POST /api/projects/p2/printer": () =>
        new Response(JSON.stringify({ error: "prusa_mk4 is not on your bench" }), { status: 400 }),
    })
    render(<App />)

    await toPrint(false)
    await userEvent.click(await screen.findByRole("button", { name: "Add a printer" }))
    await userEvent.click(await screen.findByRole("button", { name: /Prusa MK4/ }))
    await userEvent.click(screen.getByRole("button", { name: "Add printer" }))

    expect(await screen.findByText("prusa_mk4 is not on your bench")).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("keeps the part's own printer out of the empty-bench state", async () => {
    state = {
      ...withPart({ build: { ...base.build!, slice: { kind: "slicer" } } }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    install({ "GET /api/printers": () => ({ ...BENCH, printers: [] }) })
    render(<App />)
    await toPrint(false)

    expect(await screen.findByText(/there is none on this computer/)).toBeInTheDocument()
    expect(screen.queryByText(/Add your printer/)).toBeNull()
  })

  it("leaves a way back to another printer when the slicer refuses this one", async () => {
    state = {
      ...withPart({
        build: {
          ...base.build!,
          slice: { kind: "profile", error: "OrcaSlicer has no profile for prusa_mk4." },
        },
      }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    install({ "GET /api/printers": () => BENCH })
    render(<App />)
    await toPrint()

    expect(await screen.findByText("OrcaSlicer has no profile for prusa_mk4.")).toBeInTheDocument()
    expect((await screen.findAllByText("Prusa MK4")).length).toBeGreaterThan(0)
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument()
  })

  describe("when a build lands while the slicer is still working", () => {
    // One slice per press, each held until the test says what the slicer answered.
    function slicer() {
      const pending: ((answer: unknown) => void)[] = []
      install({
        "GET /api/printers": () => BENCH,
        "POST /api/parts/part-lid/slice": () => new Promise((resolve) => pending.push(resolve)),
      })
      return pending
    }

    const priced = (grams: number, run_id: string) => ({
      kind: "slice",
      profile: "prusa_mk4",
      grams,
      weight: `${grams}g`,
      seconds: 4320,
      spoken: "1h 12m",
      run_id,
    })

    async function secondBuildMidSlice() {
      state = {
        ...withPart({ build: { ...base.build!, slice: null } }),
        printer: printer("prusa_mk4", [250, 210, 220]),
        printers: ["prusa_mk4"],
      }
      const pending = slicer()
      render(<App />)
        await toPrint(false)
      await waitFor(() => expect(pending).toHaveLength(1))

      state = {
        ...state,
        parts: state.parts.map((p) => ({ ...p, build: { ...p.build!, id: "b2", slice: null } })),
      }
      FakeSocket.instances[0].emit({ kind: "build", id: "b2", project_id: "p2" })
      await waitFor(() => expect(calls.filter((c) => c.url === "/api/projects/p2").length).toBeGreaterThan(1))
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0))
      })
      return pending
    }

    it("throws away the old build's numbers and prices the new build", async () => {
      const pending = await secondBuildMidSlice()

      await act(async () => pending[0](priced(42, base.build!.id)))

      await waitFor(() => expect(pending).toHaveLength(2))
      expect(screen.queryByText("42 g")).toBeNull()

      await act(async () => pending[1](priced(99, "b2")))
      expect(await screen.findByText("99 g")).toBeInTheDocument()
    })

    it("does not show a failed slice of the old build as the new build's error", async () => {
      const pending = await secondBuildMidSlice()

      await act(async () => pending[0](new Response(JSON.stringify({ error: "slicer crashed" }), { status: 500 })))

      await waitFor(() => expect(pending).toHaveLength(2))
      expect(screen.queryByText(/slicer crashed/)).toBeNull()
    })
  })

  it("refetches the bench when a printer changes in Settings", async () => {
    state = {
      ...withPart({
        build: { ...base.build!, slice: { kind: "slice", profile: "prusa_mk4", grams: 42, seconds: 4320 } },
      }),
      printer: printer("prusa_mk4", [250, 210, 220]),
      printers: ["prusa_mk4"],
    }
    install({ "GET /api/printers": () => BENCH })
    render(<App />)

    await waitFor(() => expect(calls.filter((c) => c.url === "/api/printers")).toHaveLength(1))
    FakeSocket.instances[0].emit({ kind: "workshop", id: "prusa_mk4", project_id: "" })
    await waitFor(() => expect(calls.filter((c) => c.url === "/api/printers").length).toBeGreaterThan(1))
  })

  it("creates a custom printer with custom build volume from the add dialog", async () => {
    state = { ...withPart({ build: { ...base.build!, slice: null } }), printer: null, printers: [] }
    install({
      "GET /api/printers": () => ({ ...BENCH, printers: [] }),
      "POST /api/printers/custom": () => ({
        ...BENCH,
        profile: "custom_my_270",
        printers: [{ name: "custom_my_270", label: "My 270", brand: "Custom", bed: [270, 270, 270], default: true, custom: true }],
      }),
      "POST /api/projects/p2/printer": () => ({ printer: printer("custom_my_270", [270, 270, 270]) }),
      "POST /api/parts/part-lid/slice": () => ({ kind: "profile", error: "No slicer profile is set for this printer." }),
    })
    render(<App />)

    await toPrint(false)
    await userEvent.click(await screen.findByRole("button", { name: "Add a printer" }))
    await userEvent.click(screen.getByRole("button", { name: "Add a custom printer" }))
    await userEvent.type(screen.getByPlaceholderText(/Custom CoreXY/i), "My 270")
    const x = screen.getByLabelText("Width (X)")
    const y = screen.getByLabelText("Depth (Y)")
    const z = screen.getByLabelText("Height (Z)")
    await userEvent.clear(x)
    await userEvent.type(x, "270")
    await userEvent.clear(y)
    await userEvent.type(y, "270")
    await userEvent.clear(z)
    await userEvent.type(z, "270")
    await userEvent.click(screen.getByRole("button", { name: "Add printer" }))

    await waitFor(() => expect(sent("/api/printers/custom")).toHaveLength(1))
    expect(sent("/api/printers/custom")[0].body).toEqual({ label: "My 270", bed: [270, 270, 270] })
    await waitFor(() => expect(sent("/api/projects/p2/printer")).toHaveLength(1))
    expect(sent("/api/projects/p2/printer")[0].body).toEqual({ profile: "custom_my_270" })
  })
})

describe("download", () => {
  it("downloads the remembered type in one click", async () => {
    install({ "POST /api/parts/part-lid/export": () => new Response("3mf bytes") })
    const clicked: HTMLAnchorElement[] = []
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this)
    })
    render(<App />)
    await toPrint(false)

    await userEvent.click(await screen.findByRole("button", { name: "Download 3MF" }))

    await waitFor(() => expect(clicked).toHaveLength(1))
    expect(clicked[0].download).toBe("lid.3mf")
    expect(sent("/export")[0].body).toEqual({ format: "3mf", values: {} })
    click.mockRestore()
  })

  it("downloads the values the newest build used, after someone else rebuilt the part", async () => {
    state = withPart({ params: [{ name: "wall", kind: "float", default: 2 }], overrides: { wall: 3 } })
    install({ "POST /api/parts/part-lid/export": () => new Response("3mf bytes") })
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    render(<App />)
    expect(await screen.findByText("Wall 3 mm")).toBeVisible()

    // The chat edit removed the parameter and rebuilt at the source defaults.
    state = withPart({ params: [], overrides: {}, build: { ...base.build!, id: "b2" } })
    FakeSocket.instances[0].emit({ kind: "build", id: "b2", project_id: "p2" })
    await waitFor(() => expect(screen.queryByText("Wall 3 mm")).toBeNull())

    await toPrint(false)
    await userEvent.click(await screen.findByRole("button", { name: "Download 3MF" }))
    await waitFor(() => expect(sent("/export")).toHaveLength(1))
    expect(sent("/export")[0].body).toEqual({ format: "3mf", values: {} })
    click.mockRestore()
  })

  it("tells the shell the export started and landed, under one id", async () => {
    install({ "POST /api/parts/part-lid/export": () => new Response("3mf bytes") })
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    const said: { id: string; title: string; detail?: string; tone: string }[] = []
    const listen = (event: Event) => said.push((event as CustomEvent<(typeof said)[number]>).detail)
    window.addEventListener("nurb:activity", listen)
    render(<App />)
    await toPrint(false)

    await userEvent.click(await screen.findByRole("button", { name: "Download 3MF" }))
    await waitFor(() => expect(said).toHaveLength(2))
    window.removeEventListener("nurb:activity", listen)
    click.mockRestore()

    expect(said.map((a) => a.tone)).toEqual(["working", "done"])
    expect(said[0].title).toBe("Downloading lid.3mf")
    expect(said[1]).toMatchObject({ id: said[0].id, detail: "Saved" })
  })
})

describe("rail rows", () => {
  it("says a failure at the top of the print card and keeps a warning out of the person's view", async () => {
    state = withPart({
      build: {
        ...base.build!,
        passed: false,
        findings: [
          { rule: "overhang", severity: "warn", message: "chamfer to 45° for support-free" },
          { rule: "requirement", severity: "fail", message: "You asked for a 25 mm seat. It measures 24.6 mm." },
        ],
      },
    })
    install()
    render(<App />)

    await userEvent.click(await screen.findByRole("button", { name: "1 problem to fix" }))
    expect(screen.getByText("You asked for a 25 mm seat. It measures 24.6 mm.")).toBeInTheDocument()
    expect(screen.queryByText("chamfer to 45° for support-free")).toBeNull()
    expect(screen.queryByRole("button", { name: /CHECKS/ })).toBeNull()
  })

  it("says nothing about a build with only warnings, and shows a seeded price in Print", async () => {
    state = withPart({
      build: {
        ...base.build!,
        findings: [{ rule: "orientation", severity: "warn", message: "prints with less support on its side" }],
        slice: { kind: "slice", seconds: 4320, grams: 42, run_id: "b1" },
      },
    })
    install()
    render(<App />)

    await toPrint(false)
    expect(screen.getByText("1 h 12 min")).toBeInTheDocument()
    expect(screen.getByText("42 g")).toBeInTheDocument()
    expect(screen.queryByText("Fix before printing")).toBeNull()
    expect(screen.queryByText(/less support/)).toBeNull()
  })
})

it("lights the holes a size makes while it is typed in", async () => {
  const hole = { axis: 2 as const, depth: 4, center: [0, 0, 0] as [number, number, number] }
  state = withPart({
    params: [
      { name: "width", kind: "float", default: 80 },
      { name: "pilot", kind: "float", default: 4 },
      { name: "bore", kind: "float", default: 8 },
    ],
    build: { ...base.build!, stats: { bbox: [80, 40, 10], hole_controls: [{ ...hole, param: "pilot", diameter: 4 }, { ...hole, param: "bore", diameter: 8 }] } },
  })
  install()
  render(<App />)
  const viewer = await screen.findByTestId("viewer")
  await userEvent.click(screen.getByRole("textbox", { name: "Width in mm" }))
  await userEvent.tab()
  expect(viewer).toHaveAttribute("data-active", "pilot")
  await userEvent.tab()
  expect(screen.getByRole("textbox", { name: "Bore in mm" })).toHaveFocus()
  expect(viewer).toHaveAttribute("data-active", "bore")
  await userEvent.keyboard("{Escape}")
  expect(viewer).not.toHaveAttribute("data-active")
  expect(sent("/params")).toHaveLength(0)
})

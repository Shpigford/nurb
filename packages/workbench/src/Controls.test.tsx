import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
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
    ViewerIsland: ({ activeSize, onFeature, holes, sizes }: import("react").ComponentProps<typeof actual.ViewerIsland>) => (
      <>
        <div data-testid="viewer" data-active={activeSize} onClick={() => onFeature?.(holes?.[0] ?? null)} />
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
  vi.stubGlobal("localStorage", { getItem: (key: string) => (["nurb.part-settings-open", "nurb.sizes-open"].includes(key) ? "true" : null), setItem: () => {} })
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

// Typing a size counts once it is committed, which leaving the box does.
const typed = (field: HTMLElement, value: string) => {
  fireEvent.change(field, { target: { value } })
  fireEvent.blur(field)
}
// A box drags sideways, four pixels a step. jsdom has no PointerEvent, so a MouseEvent carries the place.
/** Over to Print, with the printer's row open unless there is no printer yet. */
const toPrint = async (row = true) => {
  await userEvent.click(await screen.findByRole("radio", { name: "Print" }))
  if (row) await userEvent.click(await screen.findByRole("button", { name: / mm$/, expanded: false }))
}
const slideTo = (field: HTMLElement, type: "pointerdown" | "pointermove" | "pointerup", steps = 0) =>
  fireEvent(field, new MouseEvent(type, { bubbles: true, clientX: 100 + steps * 4 }))

// Each size test renders the whole app and waits out a debounce, a request and a
// rebuild. A loaded CI runner has taken over a second for that chain, so the waits
// below allow five, and the tests get room for two of them.
describe("sizes", { timeout: 15000 }, () => {
  it("posts the whole value map once, after the debounce", async () => {
    state = withPart({
      params: [
        { name: "wall", kind: "float", default: 2 },
        { name: "ribs", kind: "int", default: 4 },
      ],
      overrides: { ribs: 6 },
    })
    install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)

    // The panel opens on the declared defaults and takes the run's overrides a
    // moment later; a drag before that would be measuring the wrong start.
    await waitFor(() => expect(within(screen.getByRole("group", { name: "Part sizes" })).getByLabelText("ribs value")).toHaveValue("6"), { timeout: 5000 })
    const wall = screen.getByLabelText("Wall")
    vi.useFakeTimers()
    typed(wall, "3")
    act(() => void vi.advanceTimersByTime(40))
    expect(sent("/params")).toHaveLength(0)

    act(() => void vi.advanceTimersByTime(200))
    vi.useRealTimers()
    await waitFor(() => expect(sent("/params")).toHaveLength(1), { timeout: 5000 })
    expect(sent("/params")[0].body).toEqual({ values: { ribs: 6, wall: 3 }, expected_revision_id: "r1", attempt: expect.any(String) })
  })

  it("builds nothing while a size is held, and nothing at all when it goes back", async () => {
    state = withPart({ params: [{ name: "wall", kind: "float", default: 2 }] })
    install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)
    const wall = await screen.findByLabelText("Wall")
    await act(async () => {})
    vi.useFakeTimers()
    slideTo(wall, "pointerdown")
    slideTo(wall, "pointermove", 3)
    act(() => void vi.advanceTimersByTime(3000))
    expect(sent("/params")).toHaveLength(0)
    expect(screen.getByText("Wall 2.3")).toBeInTheDocument()
    expect(screen.getByText("Let go to see the new shape")).toBeInTheDocument()
    slideTo(wall, "pointermove", 0)
    fireEvent.pointerUp(document.body) // let go outside the panel
    act(() => void vi.advanceTimersByTime(3000))
    expect(sent("/params")).toHaveLength(0)
    expect(screen.queryByText(/^Wall \d/)).toBeNull()
  })

  it("flushes on release and keeps just the latest drag behind a slow build", async () => {
    state = withPart({ params: [{ name: "wall", kind: "float", default: 2 }] })
    let finish!: () => void
    const slow = new Promise<void>((resolve) => { finish = resolve })
    install({ "POST /api/parts/part-lid/params": async () => {
      await slow
      return { build: base.build }
    } })
    render(<App />)
    const wall = await screen.findByLabelText("Wall")
    await act(async () => {})
    vi.useFakeTimers()
    for (let press = 0; press < 3; press++) {
      slideTo(wall, "pointerdown")
      slideTo(wall, "pointermove", 1)
      slideTo(wall, "pointerup", 1)
      expect(sent("/params")).toHaveLength(1)
      act(() => void vi.advanceTimersByTime(300))
    }
    await act(async () => finish())
    expect(sent("/params").map((c) => c.body)).toEqual([
      { values: { wall: 2.1 }, expected_revision_id: "r1", attempt: expect.any(String) },
      { values: { wall: 2.3 }, expected_revision_id: "r1", attempt: expect.any(String) },
    ])
    // Nobody waits for the checks of the size that was left, and only that one is named.
    const called = sent("/params/call-off").map((c) => c.body)
    expect(called.length).toBeGreaterThan(0)
    for (const body of called) expect(body).toEqual({ attempt: (sent("/params")[0].body as { attempt: string }).attempt })
  })

  it("builds nothing when a number field is clicked and left unchanged", async () => {
    // Issue #304: the rebuild also started a slice and turned the view.
    state = withPart({ params: [{ name: "wall", kind: "float", default: 2 }], overrides: { wall: 3 } })
    install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)

    await waitFor(() => expect(screen.getByLabelText("wall value")).toHaveValue("3"), { timeout: 5000 })
    const field = screen.getByLabelText("wall value")
    vi.useFakeTimers()
    fireEvent.focus(field)
    fireEvent.blur(field)
    act(() => void vi.advanceTimersByTime(1000))
    vi.useRealTimers()
    expect(sent("/params")).toHaveLength(0)
  })

  it("cues once when a rebuild the user watched comes back passing", async () => {
    state = withPart({ params: [{ name: "wall", kind: "float", default: 2 }] })
    install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    render(<App />)

    await waitFor(() => expect(screen.getByLabelText("Wall")).toBeInTheDocument())
    // The slider shows in the render the part arrives in, and that render's effects,
    // which reset the panel for a newly opened part, can still be pending on a slow
    // runner. Run them now, or they cancel the drag below and nothing ever builds.
    await act(async () => {})
    // Opening a part that was already built is not news, so nothing has sounded yet.
    expect(heard).not.toContain("ready")

    vi.useFakeTimers()
    typed(screen.getByLabelText("Wall"), "3")
    act(() => void vi.advanceTimersByTime(300))
    vi.useRealTimers()
    // One cue per build, not one per frame of the drag.
    await waitFor(() => expect(heard.filter((c) => c === "ready")).toHaveLength(1), { timeout: 5000 })
  })

  it("locks a measured dimension the spec pinned, and leaves a rule of thumb as a slider", async () => {
    state = {
      ...withPart({
        params: [
          { name: "wall", kind: "float", default: 2 },
          { name: "rail_width", kind: "float", default: 25.16 },
        ],
      }),
      spec: {
        part_name: "lid",
        summary: "A lid",
        params: [],
        dimensions: [
          { name: "rail_width", value_mm: 25.16, how: "calipers", source: "measured", provisional: false },
          { name: "wall", value_mm: 2, how: "rule of thumb", source: "doctrine", provisional: false },
        ],
        acceptance: [],
        conventions: { expose_params: true, parameter_style: "keyword" },
      },
    }
    install()
    render(<App />)

    await screen.findByLabelText("Wall")
    expect(screen.getByText("Set by the plan")).toBeInTheDocument()
    expect(screen.getByText("25.16 mm")).toBeInTheDocument()
    expect(screen.queryByLabelText("Rail width")).toBeNull()
  })

  it("uses the part's own locks instead of the latest sibling plan", async () => {
    state = {
      ...withPart({
        params: [
          { name: "height", kind: "float", default: 10 },
          { name: "width", kind: "float", default: 25 },
        ],
        set_by_plan: ["width"],
      }),
      spec: {
        part_name: "base",
        summary: "A base",
        params: [],
        dimensions: [{ name: "height", value_mm: 10, how: "standard", source: "standard", provisional: false }],
        acceptance: [],
        conventions: { expose_params: true, parameter_style: "keyword" },
      },
    }
    install()
    render(<App />)
    await screen.findByLabelText("Height")
    expect(screen.queryByLabelText("Width")).toBeNull()
    expect(screen.getByText("Set by the plan")).toBeInTheDocument()
  })

  it("keeps legacy measurements locked on an older engine", async () => {
    state = {
      ...withPart({ params: [{ name: "rail_width", kind: "float", default: 25.16 }] }),
      spec: {
        part_name: "lid",
        summary: "A lid",
        params: [],
        dimensions: [{ name: "rail_width", value_mm: 25.16, how: "calipers", provisional: false }],
        acceptance: [],
        conventions: { expose_params: true, parameter_style: "keyword" },
      },
    }
    install()
    render(<App />)
    await screen.findByText("Set by the plan")
    expect(screen.queryByLabelText("Rail width")).toBeNull()
  })

  it("drops a queued rebuild when the view goes away", async () => {
    install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }) })
    const view = render(<App />)

    const wall = await screen.findByLabelText("Wall")
    // The panel is on the page before its opening effect has run, and that effect
    // calls off any drag already queued. Let it run first.
    await act(async () => {})
    vi.useFakeTimers()
    typed(wall, "3")
    act(() => void vi.advanceTimersByTime(40))
    view.unmount()
    act(() => void vi.advanceTimersByTime(400))
    vi.useRealTimers()

    expect(sent("/params")).toHaveLength(0)
  })

  it("shows the server's sentence when a rebuild is refused, and keeps the sliders", async () => {
    install({
      "POST /api/parts/part-lid/params": () =>
        new Response(JSON.stringify({ error: "build lid once before changing its parameters" }), {
          status: 400,
        }),
    })
    render(<App />)

    const wall = await screen.findByLabelText("Wall")
    // The panel is on the page before its opening effect has run, and that effect
    // calls off any drag already queued. Let it run first.
    await act(async () => {})
    vi.useFakeTimers()
    typed(wall, "3")
    act(() => void vi.advanceTimersByTime(300))
    vi.useRealTimers()

    // The refusal renders after the response body is read; a loaded CI runner has
    // missed the default one-second window for both the request and the sentence.
    await waitFor(() => expect(sent("/params")).toHaveLength(1), { timeout: 5000 })
    expect(
      await screen.findByText("build lid once before changing its parameters", {}, { timeout: 5000 })
    ).toBeInTheDocument()
    expect(screen.getByLabelText("Wall")).toBeInTheDocument()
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

describe("apply", () => {
  it("keeps the failed size and announces the tested alternative instead of confirming a save", async () => {
    state = withPart({ overrides: { wall: 3 } })
    const error = "Not saved. The slot disappears. Try wall 2.7."
    install({
      "POST /api/parts/part-lid/checked/apply": () => new Response(JSON.stringify({ error }), { status: 409 }),
    })
    render(<App />)
    const save = await screen.findByRole("button", { name: "Save as default" })
    save.focus()
    await userEvent.keyboard("{Enter}")
    expect(await screen.findByText(error)).toHaveAttribute("role", "status")
    expect(screen.getByLabelText("wall value")).toHaveValue("3")
    expect(await screen.findByRole("button", { name: "Try again" })).toHaveFocus()
    state = withPart({ build: { ...base.build!, id: "b2" } })
    act(() => FakeSocket.instances[0].emit({ kind: "build", id: "b2", project_id: "p2" }))
    await waitFor(() => expect(screen.queryByText(error)).toBeNull())
  })

  it("keeps focus while saving and clears a canceled preview's error on a fast retry", async () => {
    const error = "The holes leave no wall."
    let finish!: () => void
    const saving = new Promise<void>((resolve) => { finish = resolve })
    install({
      "POST /api/parts/part-lid/params": () => ({ build: { ...base.build, status: "error", error } }),
      "POST /api/parts/part-lid/checked/apply": async () => {
        await saving
        return { revision: 4, written: ["wall"], skipped: [], build: base.build }
      },
    })
    render(<App />)
    const wall = await screen.findByLabelText("Wall")
    await act(async () => {})
    typed(wall, "3")
    expect(await screen.findByText(error)).toBeInTheDocument()

    // Save the correction before its debounced preview can replace the first error.
    const save = screen.getByRole("button", { name: "Save as default" })
    typed(wall, "4")
    save.focus()
    fireEvent.click(save)
    await waitFor(() => expect(sent("/apply")).toHaveLength(1))
    expect(save).toBeEnabled()
    expect(save).toHaveFocus()
    expect(save).toHaveAttribute("aria-disabled", "true")
    await userEvent.keyboard("{Enter}")
    expect(sent("/apply")).toHaveLength(1)
    finish()
    expect(await screen.findByText("Saved as rev 4. wall 2 → 4")).toHaveFocus()
    expect(screen.queryByText(error)).toBeNull()
    expect(sent("/params")).toHaveLength(1)
  })

  it("sends only what moved and names the revision it saved", async () => {
    state = withPart({ overrides: { wall: 3 } })
    install({
      "POST /api/parts/part-lid/checked/apply": () => ({
        revision_id: "r2",
        revision: 4,
        written: ["wall"],
        skipped: [],
        build: base.build,
      }),
    })
    render(<App />)

    await userEvent.click(await screen.findByRole("button", { name: "Save as default" }))
    await waitFor(() => expect(sent("/apply")).toHaveLength(1))
    expect(sent("/apply")[0].body).toEqual({ values: { wall: 3 }, expected_revision_id: "r1" })
    expect(await screen.findByText("Saved as rev 4. wall 2 → 3")).toBeInTheDocument()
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
    await waitFor(() => expect(screen.getByLabelText("wall value")).toHaveValue("3"))

    // The chat edit removed the parameter and rebuilt at the source defaults.
    state = withPart({ params: [], overrides: {}, build: { ...base.build!, id: "b2" } })
    FakeSocket.instances[0].emit({ kind: "build", id: "b2", project_id: "p2" })
    await waitFor(() => expect(screen.queryByLabelText("wall value")).not.toBeInTheDocument())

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

it("reveals the grouped control and links it to the current holes without a build", async () => {
  const hole = { param: "hole_diameter", axis: 2 as const, diameter: 8, depth: 4 }
  state = withPart({
    params: [
      { name: "pilot", kind: "float", default: 4, main: true },
      { name: "hole_diameter", kind: "float", default: 8, group: "Mounting" },
    ],
    build: { ...base.build!, stats: { hole_controls: [
      { ...hole, center: [-10, 0, 0] }, { ...hole, center: [10, 0, 0] }, { ...hole, param: "pilot", center: [0, 0, 0], diameter: 4 },
    ] } },
  })
  install()
  render(<App />)
  const viewer = await screen.findByTestId("viewer")
  fireEvent.click(viewer)
  const field = await screen.findByLabelText("hole_diameter value")
  expect(field).toHaveFocus()
  expect(field).toHaveAccessibleDescription("Sizes 2 through holes. mm")
  expect(viewer).toHaveAttribute("data-active", "hole_diameter")
  const pilot = screen.getByRole("textbox", { name: "Pilot in mm" }).parentElement!
  fireEvent.pointerOver(pilot)
  expect(viewer).toHaveAttribute("data-active", "pilot")
  fireEvent.pointerOut(pilot)
  expect(viewer).toHaveAttribute("data-active", "hole_diameter")
  act(() => field.focus())
  expect(viewer).toHaveAttribute("data-active", "hole_diameter")
  act(() => field.blur())
  expect(viewer).not.toHaveAttribute("data-active")
  fireEvent.pointerOver(field)
  expect(viewer).toHaveAttribute("data-active", "hole_diameter")
  fireEvent.pointerOut(field)
  expect(viewer).not.toHaveAttribute("data-active")
  expect(sent("/params")).toHaveLength(0)
})

it("shows size tags only while the sizes are open, and never from a click on the model", async () => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  state = withPart({
    params: [{ name: "width", kind: "float", default: 80 }, { name: "bore", kind: "float", default: 6 }],
    build: { ...base.build!, stats: { bbox: [80, 40, 10], hole_controls: [
      { param: "bore", editable: true, center: [0, 0, 0], axis: 2, diameter: 6, depth: 4 },
    ] } },
  })
  install()
  render(<App />)
  const viewer = await screen.findByTestId("viewer")
  const tags = () => screen.queryAllByLabelText(/^[a-z].* in mm$/).map((tag) => tag.getAttribute("aria-label"))
  fireEvent.click(viewer)
  expect(tags()).toEqual([])
  await userEvent.click(screen.getByRole("button", { name: "Part settings" }))
  expect(tags()).toEqual(["width in mm"])
  // A click on the hole leads to its number box, and leaves the tags as they were.
  fireEvent.click(viewer)
  expect(screen.getByLabelText("bore value")).toHaveFocus()
  expect(tags()).toEqual(["width in mm"])
  await userEvent.click(screen.getByRole("button", { name: /View/ }))
  await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Size handles" }))
  expect(tags()).toEqual([])
  await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Size handles" }))
  await userEvent.click(screen.getByRole("button", { name: "Part settings" }))
  expect(tags()).toEqual([])
})

it("previews a picked bore by keyboard and sends only the checked default on save", async () => {
  state = withPart({
    params: [{ name: "bore", kind: "float", default: 6 }],
    build: { ...base.build!, stats: { hole_controls: [
      { param: "bore", editable: true, center: [0, 0, 0], axis: 2, diameter: 6, depth: 4 },
    ] } },
  })
  install({ "POST /api/parts/part-lid/params": () => ({ build: base.build }),
    "POST /api/parts/part-lid/checked/apply": () => ({ written: ["bore"], skipped: [], revision: 2, build: base.build }) })
  render(<App />)
  fireEvent.click(await screen.findByTestId("viewer"))
  const field = screen.getByLabelText("bore value")
  act(() => field.focus())
  fireEvent.keyDown(field, { key: "ArrowUp" })
  expect(field).toHaveFocus()
  fireEvent.change(field, { target: { value: "8" } })
  fireEvent.keyDown(field, { key: "Enter" })
  await waitFor(() => expect(sent("/params")).toHaveLength(1))
  expect(sent("/params")[0].body).toEqual({ values: { bore: 8 }, expected_revision_id: "r1", attempt: expect.any(String) })
  expect(sent("/apply")).toHaveLength(0)
  fireEvent.click(screen.getByRole("button", { name: "Save as default" }))
  await waitFor(() => expect(sent("/apply")).toHaveLength(1))
  expect(sent("/apply")[0].body).toEqual({ values: { bore: 8 }, expected_revision_id: "r1" })
  expect(await screen.findByText("Saved as rev 2. bore 6 → 8")).toBeInTheDocument()
})

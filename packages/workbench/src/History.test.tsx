import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "./App"
import PartView from "./PartView"
import { part, project, summaries } from "./fixtures"
import type { Part, Project, RevisionEntry, RevisionView } from "./api"
import { FakeSocket, installSocket } from "./socket-stub"

const heard = vi.hoisted(() => [] as string[])
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return { ...actual, ViewerIsland: () => <div data-testid="viewer" />, cue: (name: string) => heard.push(name) }
})

interface Call {
  url: string
  method: string
  body: Record<string, unknown> | null
}

let calls: Call[] = []
let state: Project

const base = part("lid", "/glb/p2/lid.glb?run=b1")

function withPart(over: Partial<Part>): Project {
  return project("p2", "Second", [{ ...base, ...over }])
}

const rows: RevisionEntry[] = [
  { id: "r1", revision: 3, created_at: "2026-09-01T00:00:00Z", note: null, current: true, status: "ok", prompt: null, message: null, group: "r1", thumbnail_url: null },
  { id: "r0", revision: 2, created_at: "2026-08-31T00:00:00Z", note: null, current: false, status: "unbuilt", prompt: null, message: null, group: "r0", thumbnail_url: null },
  { id: "rA", revision: 1, created_at: "2026-08-30T00:00:00Z", note: "Applied wall from the sliders", current: false, status: "ok", prompt: null, message: null, group: "rA", thumbnail_url: null },
]

const rev1: RevisionView = {
  id: "rA",
  revision: 1,
  created_at: "2026-08-30T00:00:00Z",
  note: "Applied wall from the sliders",
  current: false,
  status: "ok",
  error: null,
  source: "",
  build: {
    id: "old-run",
    status: "ok",
    passed: true,
    started_at: "2026-08-30T00:00:00Z",
    finished_at: "2026-08-30T00:00:02Z",
    error: null,
    findings: [],
    stats: { bbox: [10, 10, 10] },
    slice: null,
    glb_url: "/glb/p2/lid.glb?run=old-run",
    render_url: "/render/p2/lid.png?run=old-run",
    thumbnail_url: "/thumbnail/p2/lid.png?run=old-run",
    shown_revision: 1,
    stale: false,
  },
  params: [{ name: "wall", kind: "float", value: 1.5, default: 1.5 }],
}

const rev2: RevisionView = { ...rev1, id: "r0", revision: 2, note: null, status: "unbuilt", build: null, params: [] }

function install(routes: Record<string, (body: Record<string, unknown> | null) => unknown> = {}) {
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET"
    const body = typeof init?.body === "string" ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null
    calls.push({ url, method, body })
    if (url === "/api/projects") return new Response(JSON.stringify({ projects: summaries }))
    if (url === "/api/projects/p2" && method === "GET") return new Response(JSON.stringify(state))
    const handler = routes[`${method} ${url}`]
    if (!handler) return new Response("nothing here", { status: 404 })
    const answer = await handler(body)
    return answer instanceof Response ? answer : new Response(JSON.stringify(answer))
  })
}

const history = {
  "GET /api/parts/part-lid/revisions": () => ({ revisions: rows }),
  "GET /api/parts/part-lid/revisions/rA": () => rev1,
  "GET /api/parts/part-lid/revisions/r0": () => rev2,
}

const stage = () => screen.getByTestId("stage")
const banner = () => screen.getByRole("status", { name: "Earlier revision on stage" })

async function openRevision(name: RegExp) {
  await userEvent.click(await screen.findByRole("button", { name: /history/i }))
  const panel = await screen.findByRole("dialog", { name: "Part history" })
  await userEvent.click(await within(panel).findByRole("button", { name }))
}

beforeEach(() => {
  calls = []
  heard.length = 0
  state = withPart({})
  installSocket()
  window.history.replaceState(null, "", "/?project=p2&part=lid")
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("history", { timeout: 15000 }, () => {
  it("folds the edits made for one message into one row, opened at its newest build", async () => {
    const asked = "add a lip at the front"
    const grouped: RevisionEntry[] = [
      { ...rows[1], revision: 3, prompt: asked, message: 7, group: "rA" },
      { ...rows[2], revision: 2, note: null, prompt: asked, group: "rA", current: false },
      { ...rows[2], id: "rB", revision: 1, prompt: asked, group: "rA" },
    ]
    install({ ...history, "GET /api/parts/part-lid/revisions": () => ({ revisions: grouped }) })
    render(<App />)
    await userEvent.click(await screen.findByRole("button", { name: /history/i }))
    const panel = await screen.findByRole("dialog", { name: "Part history" })
    expect(await within(panel).findByText(asked)).toBeInTheDocument()
    expect(within(panel).getByText(/3 edits/)).toBeInTheDocument()
    // The same number the chat shows beside that message.
    expect(within(panel).getByText(/Message 7/)).toBeInTheDocument()
    expect(within(panel).queryByText("Rev 1")).not.toBeInTheDocument()

    await userEvent.click(within(panel).getByRole("button", { name: "Show each of the 3 edits" }))
    expect(within(panel).getByText("Never built")).toBeInTheDocument()
    expect(within(panel).getByText("Rev 1")).toBeInTheDocument()

    // The row itself opens rev 2, the newest edit that built, not rev 3 which never did.
    await userEvent.click(within(panel).getByRole("button", { name: new RegExp(asked) }))
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run"))
    expect(calls.some((c) => c.url.endsWith("/revisions/rA"))).toBe(true)
  })

  it("names a row by what changed, with the revision under it", async () => {
    const named: RevisionEntry[] = [
      { ...rows[0], id: "r5", revision: 5, prompt: "make the wall thicker", message: 4, group: "r4", change: "Wall 3 to 4", group_change: "Added a hole" },
      { ...rows[1], id: "r4", revision: 4, prompt: "make the wall thicker", message: 4, group: "r4", change: "Added a hole", group_change: "Added a hole" },
      { ...rows[2], id: "r3", revision: 3, change: "Wall 2.4 to 3", group_change: "Wall 2.4 to 3" },
    ]
    install({ ...history, "GET /api/parts/part-lid/revisions": () => ({ revisions: named }) })
    render(<App />)
    await userEvent.click(await screen.findByRole("button", { name: /history/i }))
    const panel = await screen.findByRole("dialog", { name: "Part history" })
    expect(await within(panel).findByText("Wall 2.4 to 3")).toBeInTheDocument()
    expect(within(panel).getByText("Rev 3")).toBeInTheDocument()
    expect(within(panel).queryByText(/from the sliders/)).toBeNull()
    expect(within(panel).getByText("Added a hole")).toBeInTheDocument()
    expect(within(panel).queryByText("make the wall thicker")).toBeNull()
    expect(within(panel).getByText("Rev 5 · 2 edits · Message 4")).toBeInTheDocument()
  })

  it("puts an earlier revision's own geometry on stage, read-only, and comes back", async () => {
    install(history)
    render(<App />)
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1"))

    await openRevision(/Rev 1/)
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run"))
    expect(banner()).toHaveTextContent(/Viewing rev 1/)
    expect(banner()).toHaveTextContent("Applied wall from the sliders")
    expect(within(banner()).queryByRole("button", { name: /Compare/ })).toBeNull()
    // The values it was built at, and nothing to change, label or download.
    expect(screen.queryByText("1.5")).toBeNull()
    await userEvent.click(within(banner()).getByRole("button", { name: "Sizes" }))
    expect(within(banner()).getByText("1.5")).toBeVisible()
    expect(screen.queryByRole("button", { name: "Label" })).not.toBeInTheDocument()

    await userEvent.click(within(banner()).getByRole("button", { name: "Back to rev 3" }))
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1"))
    // Looking builds nothing and writes nothing.
    const posts = () => calls.filter((c) => c.method === "POST" && !c.url.endsWith("/slice"))
    expect(posts()).toHaveLength(0)
    // Coming back is not a reason to price the part again.
    expect(calls.filter((c) => c.url.endsWith("/slice"))).toHaveLength(1)
  })

  it("goes back to Print when the look at an old revision began there", async () => {
    install(history)
    render(<App />)
    await userEvent.click(await screen.findByRole("radio", { name: "Print" }))
    await openRevision(/Rev 1/)
    await waitFor(() => expect(banner()).toHaveTextContent(/Viewing rev 1/))
    // An old revision has no bed of its own.
    expect(screen.queryByRole("radio", { name: "Print" })).toBeNull()
    await userEvent.click(within(banner()).getByRole("button", { name: "Back to rev 3" }))
    expect(await screen.findByRole("complementary", { name: "Print" })).toBeInTheDocument()
  })

  it("restores as a new revision, naming the one it saw as current", async () => {
    install({
      ...history,
      "POST /api/parts/part-lid/revisions/rA/restore": () => ({ revision_id: "r4", revision: 4, build: base.build }),
    })
    render(<App />)
    await openRevision(/Rev 1/)
    await userEvent.click(within(await screen.findByRole("status", { name: "Earlier revision on stage" })).getByRole("button", { name: "Restore rev 1" }))
    await waitFor(() => expect(screen.queryByRole("status", { name: "Earlier revision on stage" })).not.toBeInTheDocument())
    const [restore] = calls.filter((c) => c.url.endsWith("/restore"))
    expect(restore.body).toEqual({ expected_revision_id: "r1" })
    expect(await screen.findByText("Restored rev 1 as rev 4.")).toBeInTheDocument()
  })

  it("says why a refused restore was refused and stays on the old revision", async () => {
    install({
      ...history,
      "POST /api/parts/part-lid/revisions/rA/restore": () =>
        new Response(JSON.stringify({ error: "lid changed while you were looking." }), { status: 409 }),
    })
    render(<App />)
    await openRevision(/Rev 1/)
    await userEvent.click(within(await screen.findByRole("status", { name: "Earlier revision on stage" })).getByRole("button", { name: "Restore rev 1" }))
    expect(await screen.findByText("lid changed while you were looking.")).toBeInTheDocument()
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run")
  })

  it("explains why a revision that never built cannot be compared", async () => {
    install({ ...history, "GET /api/parts/part-lid/revisions/r0": () => ({ ...rev2, can_compare: false }) })
    render(<App />)
    await openRevision(/Rev 2/)
    expect(await screen.findByText("Rev 2 was never built")).toBeInTheDocument()
    expect(stage()).toHaveAttribute("data-glb-url", "")
    expect(screen.getByRole("button", { name: "Compare with rev 3" })).toBeDisabled()
    expect(banner()).toHaveTextContent("This revision has no saved shape to compare.")
  })

  it("compares saved shapes, cancels without writing, then reapplies only one offered size", async () => {
    install({
      ...history,
      "GET /api/parts/part-lid/revisions/rA": () => ({ ...rev1, can_compare: true }),
      "GET /api/parts/part-lid/revisions/rA/compare/r1": () => ({
        before: { values: { height: 4, diameter: 6 }, holes: [] },
        after: { values: { height: 7, diameter: 8 }, holes: [] },
        added: { mm3: 12 }, removed: { mm3: 35.8 }, restorable: { diameter: 6 }, comparison_key: "pair",
      }),
      "POST /api/parts/part-lid/revisions/rA/reapply": () => ({ revision: 4 }),
    })
    render(<App />)
    async function compare() {
      await openRevision(/Rev 1/)
      await userEvent.click(await screen.findByRole("button", { name: "Compare with rev 3" }))
      await screen.findByText("36 mm³")
    }
    await compare()
    expect(screen.getByRole("button", { name: "Comparing rev 1" })).toBeInTheDocument()
    expect(screen.getByRole("complementary", { name: "Compare revisions" })).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1")
    await compare()
    await userEvent.tab()
    expect(screen.getByRole("combobox", { name: /Compare rev 1 with/ })).toHaveFocus()
    expect(screen.getByText("Only in rev 1").parentElement).toHaveTextContent("36 mm³")
    expect(screen.getByText("Only in rev 3").parentElement).toHaveTextContent("12 mm³")
    expect(screen.getByText("Restore 6 mm")).toAppearBefore(screen.getByText("height"))
    expect(screen.getByText("height")).toAppearBefore(screen.getByText("Approximate material change"))
    expect(screen.queryByRole("option", { name: "Rev 2" })).toBeNull()
    expect(screen.getByRole("button", { name: "Changes" })).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(screen.getByRole("button", { name: "rev 3" }))
    expect(screen.getByRole("button", { name: "Changes" })).toHaveAttribute("aria-pressed", "false")
    await userEvent.keyboard("{Escape}")
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1")
    expect(calls.filter((c) => c.method === "POST" && !c.url.endsWith("/slice"))).toHaveLength(0)
    await compare()
    await userEvent.click(screen.getByRole("button", { name: /Restore 6 mm/ }))
    expect(calls.find((c) => c.url.endsWith("/reapply"))?.body).toEqual({
      parameter: "diameter", comparison_key: "pair", expected_revision_id: "r1",
    })
    expect(await screen.findByText("Restored diameter from rev 1 as rev 4.")).toBeInTheDocument()
  })

  it("keeps the current revision distinct when comparing two earlier shapes", async () => {
    const before = { values: { offset: 0 }, holes: [{ center: [0, 0, 0], diameter: 6 }] }
    const after = { values: { offset: 8 }, holes: [{ center: [0, 8, 0], diameter: 6 }] }
    install({
      ...history,
      "GET /api/parts/part-lid/revisions": () => ({ revisions: [rows[0], { ...rows[1], status: "ok" }, rows[2]] }),
      "GET /api/parts/part-lid/revisions/rA": () => ({ ...rev1, can_compare: true }),
      "GET /api/parts/part-lid/revisions/rA/compare/r1": () => ({ before, after: before, restorable: {} }),
      "GET /api/parts/part-lid/revisions/rA/compare/r0": () => ({ before, after, restorable: {} }),
      "POST /api/parts/part-lid/revisions/rA/restore": () => ({ revision: 4 }),
    })
    render(<App />)
    await openRevision(/Rev 1/)
    await userEvent.click(await screen.findByRole("button", { name: "Compare with rev 3" }))
    await userEvent.selectOptions(await screen.findByRole("combobox", { name: /Compare rev 1 with/ }), "r0")
    expect(await screen.findByText("Hole center Y")).toBeInTheDocument()
    expect(screen.getAllByText(/Hole center/)).toHaveLength(1)
    expect(screen.getByText("0 → 8 mm")).toBeInTheDocument()
    expect(screen.getByText(/Compare with the current revision/)).toBeInTheDocument()
    expect(screen.getByText(/Restoring creates a new revision/)).toHaveTextContent("rev 3 stays in History")
    expect(screen.getByRole("button", { name: "Back to rev 3" })).toBeEnabled()
    await userEvent.click(screen.getByRole("button", { name: "Restore all of rev 1" }))
    expect(calls.find((c) => c.url.endsWith("/rA/restore"))?.body).toEqual({ expected_revision_id: "r1" })
  })

  it("leaves the old revision when a new one lands", async () => {
    install(history)
    render(<App />)
    await openRevision(/Rev 1/)
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run"))
    state = withPart({
      revision_id: "r5",
      revision: 5,
      build: { ...base.build!, id: "b5", glb_url: "/glb/p2/lid.glb?run=b5" },
    })
    act(() => FakeSocket.instances[0].emit({ kind: "part", id: "part-lid", project_id: "p2" }))
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b5"))
    expect(screen.queryByRole("status", { name: "Earlier revision on stage" })).not.toBeInTheDocument()
  })

  it("leaves a revision that never built with Escape, though it has no stage tools", async () => {
    install(history)
    render(<App />)
    await openRevision(/Rev 2/)
    await screen.findByText("Rev 2 was never built")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1"))
  })

  it("closes a section cut on an earlier revision before Escape leaves it", async () => {
    install(history)
    render(<App />)
    await openRevision(/Rev 1/)
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run"))
    await userEvent.keyboard("s")
    expect(screen.getByRole("group", { name: "Section" })).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("group", { name: "Section" })).not.toBeInTheDocument()
    expect(banner()).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1"))
  })

  it("stops measuring an old revision with Escape before leaving it", async () => {
    install(history)
    render(<App />)
    await openRevision(/Rev 1/)
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run"))
    await userEvent.keyboard("m")
    expect(await screen.findByText("Click a hole, an edge or a face")).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    expect(await screen.findByRole("button", { name: "Measure" })).toBeInTheDocument()
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=old-run")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1"))
  })

  it("keeps the old revision up until the restore's build answers", async () => {
    let answer: (value: unknown) => void = () => {}
    install({
      ...history,
      "POST /api/parts/part-lid/revisions/rA/restore": () => new Promise((resolve) => (answer = resolve)),
    })
    render(<App />)
    await openRevision(/Rev 1/)
    await userEvent.click(within(await screen.findByRole("status", { name: "Earlier revision on stage" })).getByRole("button", { name: "Restore rev 1" }))
    // The revision commits and the page hears about it before the build is done.
    state = withPart({ revision_id: "r4", revision: 4 })
    act(() => FakeSocket.instances[0].emit({ kind: "part", id: "part-lid", project_id: "p2" }))
    await waitFor(() => expect(banner()).toHaveTextContent("Restoring"))
    state = withPart({ revision_id: "r4", revision: 4, build: { ...base.build!, id: "b4", glb_url: "/glb/p2/lid.glb?run=b4" } })
    act(() => answer({ revision_id: "r4", revision: 4, build: state.parts[0].build }))
    act(() => FakeSocket.instances[0].emit({ kind: "build", id: "b4", project_id: "p2" }))
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b4"))
    expect(screen.queryByRole("status", { name: "Earlier revision on stage" })).not.toBeInTheDocument()
  })

  it("plays nothing for a restore that was refused", async () => {
    install({
      ...history,
      "POST /api/parts/part-lid/revisions/rA/restore": () =>
        new Response(JSON.stringify({ error: "lid changed while you were looking." }), { status: 409 }),
    })
    render(<App />)
    await openRevision(/Rev 1/)
    await userEvent.click(within(await screen.findByRole("status", { name: "Earlier revision on stage" })).getByRole("button", { name: "Restore rev 1" }))
    await screen.findByText("lid changed while you were looking.")
    expect(heard).not.toContain("ready")
  })

  it("drops a restore's answer that arrives after another part is on stage", async () => {
    let answer: (value: unknown) => void = () => {}
    const cap = { ...part("cap", "/glb/p2/cap.glb?run=c1"), overrides: { wall: 3 } }
    state = project("p2", "Second", [base, cap])
    install({
      ...history,
      "POST /api/parts/part-lid/revisions/rA/restore": () => new Promise((resolve) => (answer = resolve)),
    })
    render(<App />)
    await openRevision(/Rev 1/)
    await userEvent.click(within(await screen.findByRole("status", { name: "Earlier revision on stage" })).getByRole("button", { name: "Restore rev 1" }))
    await userEvent.click(screen.getByRole("button", { name: "Cap" }))
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/cap.glb?run=c1"))
    act(() => answer({ revision_id: "r4", revision: 4, build: base.build }))
    await act(async () => {})
    // Nothing about lid's restore lands on cap: its values stay its own.
    expect(screen.queryByText("Restored rev 1 as rev 4.")).not.toBeInTheDocument()
    expect(screen.getByText("Wall 3 mm")).toBeVisible()
  })

  it("shows a version of the program with its code, and restores only that", async () => {
    const code: RevisionEntry = { id: "c1", revision: 1, created_at: "2026-08-29T00:00:00Z", note: null, change: "Code: waters for 2 seconds", current: false, status: "ok", prompt: null, message: null, group: "c1", thumbnail_url: null, program: "thirsty" }
    const newest = { ...code, id: "c2", revision: 2, created_at: "2026-09-02T00:00:00Z", change: "Code: waters for 1 second", current: true, group: "c2" }
    const { params: _params, can_compare: _compare, ...rest } = rev1
    install({
      ...history,
      "GET /api/parts/part-lid/revisions": () => ({ revisions: [newest, ...rows, code] }),
      "GET /api/parts/part-lid/revisions/c1": () => ({ ...rest, params: [], id: "c1", change: code.change, program: "thirsty", source: "PULSE = 2.0", build: base.build }),
      "POST /api/parts/part-lid/revisions/c1/restore": () => ({ revision_id: "r1", revision: 3, build: base.build, program: "thirsty" }),
    })
    render(<App />)
    await userEvent.click(await screen.findByRole("button", { name: /history/i }))
    const panel = await screen.findByRole("dialog", { name: "Part history" })
    await within(panel).findByText("Code: waters for 1 second")
    // The design's own newest version is the one on the stage, not the program's.
    expect(within(panel).getAllByRole("button", { current: true })).toHaveLength(1)
    await userEvent.click(within(panel).getByText("Code: waters for 2 seconds"))
    await waitFor(() => expect(banner()).toHaveTextContent(/Viewing earlier code/))
    // The stage keeps the design as it is.
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=b1")
    expect(within(banner()).queryByRole("button", { name: /Compare/ })).toBeNull()
    await userEvent.click(within(banner()).getByRole("button", { name: "Show code" }))
    expect(within(banner()).getByText("PULSE = 2.0")).toBeInTheDocument()
    await userEvent.click(within(banner()).getByRole("button", { name: "Restore this code" }))
    expect(await screen.findByText("Restored the earlier code. The design stays as it is.")).toBeInTheDocument()
  })
})

const download = {
  id: "old", printer_name: "Workshop", machine: ["A1", "pla", "0.4"], revision: 1,
  created_at: rows[2].created_at, format: "stl", overrides: { width: 20 }, changed: true,
}

it("keeps a comparison across menu changes and clears it when the evidence changes", async () => {
  state = withPart({ can_compare_print: true })
  install({
    ...history,
    "GET /api/parts/part-lid/prints": () => ({ downloads: [download, { ...download, id: "new" }] }),
    "POST /api/parts/part-lid/prints": () => ({ download, message: "0.4 mm extra material across X.",
      result: { feature: "X", measured_mm: 20.4, design_mm: 20, material: "extra", difference_mm: 0.4, correction_mm: -0.4 } }),
  })
  render(<App />)
  await userEvent.click(await screen.findByRole("button", { name: /history/i }))
  await userEvent.click(await screen.findByText("Compare a print"))
  expect(await screen.findByText(/changed since this download/)).toBeInTheDocument()
  expect(screen.getByText(/Workshop · PLA/)).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText("Full outside X in mm"), "20.4")
  await userEvent.click(screen.getByRole("button", { name: /compare$/i }))
  expect(await screen.findByText(/extra material/)).toBeInTheDocument()
  expect(calls.find((c) => c.method === "POST" && c.url.endsWith("/prints"))?.body).toEqual({
    export_id: "old", axis: "X", measured_mm: 20.4,
  })
  await userEvent.keyboard("{Escape}")
  expect(screen.queryByText(/extra material/)).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: /history/i }))
  expect(await screen.findByText(/extra material/)).toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText("Printed download"), "new")
  expect(screen.queryByText(/extra material/)).not.toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText("Printed download"), "old")
  expect(screen.getByRole("spinbutton")).toHaveValue(20.4)
  expect(screen.getByText(/extra material/)).toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText("Print evidence"), "photo")
  expect(screen.queryByText(/extra material/)).not.toBeInTheDocument()
  expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument()
})

it("keeps failed scans out of chat, drafts a fit test for a measured difference and resets on rebuild", async () => {
  const ask = vi.fn()
  const show = vi.fn()
  const view = (id: string) => (
    <PartView project={withPart({ can_compare_print: true, build: { ...base.build!, id } })}
      partName="lid" onPointAt={ask} chat={<div>Chat</div>} chatHidden onChatHiddenChange={show} />
  )
  const scan = vi.fn()
    .mockReturnValueOnce({ download, unseen: true, message: "Check the file." })
    .mockReturnValueOnce({
      download, message: "0.4 mm missing material across hole diameter.",
      evidence: { coverage: { wall: 1 } },
      differences: [{ feature: "hole diameter", measured_mm: 8.4, design_mm: 8, material: "missing", difference_mm: 0.4, correction_mm: -0.4 }],
    })
  install({
    ...history,
    "GET /api/parts/part-lid/prints": () => ({ downloads: [download] }),
    "POST /api/parts/part-lid/prints?export_id=old": scan,
  })
  const { rerender } = render(view("first"))
  await userEvent.click(screen.getByRole("button", { name: /history/i }))
  await userEvent.click(screen.getByText("Compare a print"))
  await userEvent.selectOptions(await screen.findByLabelText("Print evidence"), "scan")
  const file = screen.getByRole("dialog").querySelector<HTMLInputElement>('input[type=file]')!
  await userEvent.upload(file, new File(["junk"], "bad.stl"))
  await userEvent.click(screen.getByRole("button", { name: /compare$/i }))
  expect(await screen.findByRole("alert")).toHaveTextContent("Check the file.")
  expect(screen.queryByText("Draft fit test request")).not.toBeInTheDocument()
  await userEvent.upload(file, new File(["mesh"], "scan.stl"))
  await userEvent.click(screen.getByRole("button", { name: /compare$/i }))
  expect(await screen.findByText(/Scan measured/)).toHaveTextContent("Scan measured 8.4 mm. The download was 8 mm.")
  expect(screen.queryByText(/100%/)).not.toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  await userEvent.click(screen.getByText("Draft fit test request"))
  expect(ask).toHaveBeenCalledWith(expect.stringMatching(/small fit test.*export old.*hole diameter/))
  expect(show).toHaveBeenCalledWith(false)
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  rerender(view("next"))
  await userEvent.click(screen.getByRole("button", { name: /history/i }))
  await userEvent.click(screen.getByText("Compare a print"))
  expect(await screen.findByLabelText("Print evidence")).toHaveValue("X")
  expect(screen.queryByText(/Scan measured/)).not.toBeInTheDocument()
})

it("pairs a local photo with the download immediately and only sends a digest", async () => {
  const release = vi.fn()
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = () => "blob:local"
    static revokeObjectURL = release
  })
  vi.stubGlobal("crypto", { subtle: { digest: async () => new Uint8Array(32).buffer } })
  state = withPart({ can_compare_print: true })
  install({
    ...history,
    "GET /api/parts/part-lid/prints": () => ({ downloads: [download] }),
    "POST /api/parts/part-lid/prints": () => ({ download, reference_png: "preview" }),
  })
  render(<App />)
  await userEvent.click(await screen.findByRole("button", { name: /history/i }))
  await userEvent.click(screen.getByText("Compare a print"))
  await userEvent.selectOptions(await screen.findByLabelText("Print evidence"), "photo")
  expect(screen.getByText(/photo stays on this device/)).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: /compare$/i })).not.toBeInTheDocument()
  const photo = new File(["image"], "plate.jpg", { type: "image/jpeg" })
  photo.arrayBuffer = async () => new ArrayBuffer(5)
  await userEvent.upload(screen.getByRole("dialog").querySelector<HTMLInputElement>('input[type=file]')!, photo)
  expect(await screen.findByAltText("Downloaded design")).toHaveAttribute("src", "data:image/png;base64,preview")
  expect(screen.getByAltText("Your print")).toHaveAttribute("src", "blob:local")
  expect(calls.find((c) => c.method === "POST" && c.url.endsWith("/prints"))?.body).toEqual({
    export_id: "old", photo_sha256: "00".repeat(32),
  })
  await userEvent.keyboard("{Escape}")
  expect(release).toHaveBeenCalledWith("blob:local")
})

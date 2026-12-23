import { useState } from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import PartView from "./PartView"
import ProjectNav from "./ProjectNav"
import type { PlateLayout } from "./api"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({ glbUrl, bed }: { glbUrl: string; bed?: [number, number] | null }) => (
      <div data-testid="viewer" data-glb={glbUrl} data-bed={bed ? bed.join("x") : ""} />
    ),
  }
})

// jsdom has no top layer; the delete confirmation needs showModal to open.
HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.open = true
}

const bin = { ...part("bin", "/glb/bin.glb"), id: "part-bin" }
const lid = { ...part("lid", "/glb/lid.glb"), id: "part-lid" }
const shelf = project("p1", "Shelf", [bin, lid])

const item = (name: string, count = 1) => ({ key: `part-${name}`, part_id: `part-${name}`, name, count, on: true, pieces: 1, too_big: false, error: null, variant: null, variants: [] })

// Six bins on a bed that holds four: one plate, two of them past its edge.
const overflowing: PlateLayout = {
  bed: [100, 100],
  arranger: null,
  settings: { parts: {}, split: false },
  split: false,
  needed: 2,
  items: [item("bin", 6), { ...item("lid"), on: false }],
  plates: [
    {
      pieces: [...Array(4).fill({ name: "bin", on: true }), { name: "bin", on: false }, { name: "bin", on: false }],
      glb_url: "/api/projects/p1/plate/0.glb?v=1",
    },
  ],
}
const split: PlateLayout = {
  ...overflowing,
  split: true,
  plates: [
    { pieces: Array(4).fill({ name: "bin", on: true }), glb_url: "/api/projects/p1/plate/0.glb?v=2" },
    { pieces: Array(2).fill({ name: "bin", on: true }), glb_url: "/api/projects/p1/plate/1.glb?v=2" },
  ],
}

let posted: Record<string, unknown>[] = []

beforeEach(() => {
  posted = []
  const values = new Map<string, string>()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url === "/api/projects/p1/plate" && init?.method === "POST") {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>
      posted.push(body)
      return new Response(JSON.stringify(body.split ? split : overflowing))
    }
    if (url === "/api/projects/p1/plate") return new Response(JSON.stringify(overflowing))
    return new Response("{}", { status: 404 })
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("a folder", () => {
  it("opens the host library from the logo on Overview and individual parts", () => {
    const onHome = vi.fn()
    const { rerender } = render(<PartView project={shelf} partName={null} header={{ onHome }} />)
    fireEvent.click(screen.getByRole("button", { name: "nurb" }))
    expect(onHome).toHaveBeenCalledOnce()

    rerender(<PartView project={shelf} partName="lid" header={{ onHome }} />)
    fireEvent.click(screen.getByRole("button", { name: "nurb" }))
    expect(onHome).toHaveBeenCalledTimes(2)
  })

  it("always shows project chat without changing a hidden part conversation", () => {
    const onChatHiddenChange = vi.fn()
    const view = (partName: string | null) => (
      <PartView project={shelf} partName={partName} chat={<div>Transcript</div>} chatHidden onChatHiddenChange={onChatHiddenChange} onPointAt={vi.fn()} />
    )
    const { rerender } = render(view(null))
    expect(screen.getByText("Transcript")).toBeVisible()
    expect(screen.queryByRole("button", { name: "Project chat" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Ask for an assembly" }))
    expect(onChatHiddenChange).not.toHaveBeenCalled()

    rerender(view("lid"))
    expect(screen.getByText("Transcript")).not.toBeVisible()
    rerender(view(null))
    expect(screen.getByText("Transcript")).toBeVisible()
  })

  it("offers to move parts directly from Overview", async () => {
    const move = vi.fn()
    render(<PartView project={shelf} partName={null} onMovePart={move} />)
    fireEvent.click(screen.getByRole("button", { name: "More for Lid" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move to another project" }))
    expect(move).toHaveBeenCalledWith(lid)
  })

  it("offers New part directly on the overview when the host can start one", () => {
    const onNewPart = vi.fn()
    const { rerender } = render(<PartView project={shelf} partName={null} onNewPart={onNewPart} />)
    fireEvent.click(screen.getByRole("button", { name: "New part" }))
    expect(onNewPart).toHaveBeenCalledOnce()

    rerender(<PartView project={shelf} partName={null} />)
    expect(screen.queryByRole("button", { name: "New part" })).toBeNull()
  })

  it("sorts its overview by name, and a card's menu asks before deleting that part", async () => {
    const built = (p: typeof bin, at: string) => ({ ...p, build: { ...p.build!, finished_at: at } })
    const sorted = project("p1", "Shelf", [built(bin, "2026-01-01"), built(lid, "2026-02-01")])
    render(<PartView project={sorted} partName={null} onSelectPart={() => {}} />)
    const order = () => screen.getAllByRole("button", { name: /^Open / }).map((b) => b.getAttribute("aria-label"))
    expect(order()).toEqual(["Open Lid", "Open Bin"])
    fireEvent.click(screen.getByRole("button", { name: "Sort parts" }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Name" }))
    expect(order()).toEqual(["Open Bin", "Open Lid"])
    fireEvent.click(screen.getByRole("button", { name: "More for Lid" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Delete part" }))
    expect(screen.getByRole("dialog", { name: "Delete Lid?" })).toBeInTheDocument()
  })

  it("opens on its overview, and a card opens that part", () => {
    const onSelectPart = vi.fn()
    render(<PartView project={shelf} partName={null} onSelectPart={onSelectPart} />)
    expect(screen.queryByTestId("viewer")).toBeNull()
    expect(screen.getByRole("heading", { name: "Shelf" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Open Lid" }))
    expect(onSelectPart).toHaveBeenCalledWith("lid")
  })

  it("offers to show its parts put together, and writes the request in the chat", () => {
    const onPointAt = vi.fn()
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} onPointAt={onPointAt} />)
    fireEvent.click(screen.getByRole("button", { name: "Ask for an assembly" }))
    expect(onPointAt).toHaveBeenCalledWith(expect.stringContaining("the 2 parts of Shelf put together"))
  })

  it("stops offering once the project has an assembly, or has one part to show", () => {
    const together = { ...part("shelf_set", "/glb/set.glb"), id: "part-set", uses: ["bin", "lid"] }
    const assembled = project("p1", "Shelf", [together, { ...bin, assembly: "shelf_set" }, { ...lid, assembly: "shelf_set" }])
    const { rerender } = render(<PartView project={assembled} partName={null} onSelectPart={() => {}} onPointAt={() => {}} />)
    expect(screen.queryByText("See them put together")).toBeNull()
    const withTest = project("p1", "Shelf", [bin, { ...part("bin_fit_test", "/glb/t.glb"), id: "part-t" }])
    rerender(<PartView project={withTest} partName={null} onSelectPart={() => {}} onPointAt={() => {}} />)
    expect(screen.queryByText("See them put together")).toBeNull()
  })

  it("moves about the project from the header's menu", async () => {
    const onSelectPart = vi.fn()
    render(<PartView project={shelf} partName="bin" onSelectPart={onSelectPart} />)
    fireEvent.click(screen.getByRole("button", { name: "Everything in Shelf" }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Lid" }))
    expect(onSelectPart).toHaveBeenLastCalledWith("lid")
  })

  it("finds a part inside an assembly from the overview and the menu", async () => {
    const onSelectPart = vi.fn()
    const drawer = { ...part("drawer", "/glb/d.glb"), id: "part-drawer", uses: ["handle"] }
    const handle = { ...part("handle", "/glb/h.glb"), id: "part-handle", assembly: "drawer" }
    const wall = project("p1", "Wall", [bin, drawer, handle])
    render(<PartView project={wall} partName={null} onSelectPart={onSelectPart} />)
    expect(screen.getByRole("button", { name: "Open Drawer" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Open Handle" })).toBeNull()
    fireEvent.click(screen.getByRole("radio", { name: "All parts · 3" }))
    fireEvent.click(screen.getByRole("button", { name: "Open Handle" }))
    expect(onSelectPart).toHaveBeenLastCalledWith("handle")
    expect(screen.getByText("In Drawer")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Everything in Wall" }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Handle" }))
    expect(onSelectPart).toHaveBeenLastCalledWith("handle")
  })

  it("renames the part from the header's menu", async () => {
    const onRename = vi.fn()
    render(<ProjectNav project="Shelf" parts={shelf.parts} view={{ kind: "part", name: "bin" }} onView={() => {}} onRename={onRename} />)
    fireEvent.click(screen.getByRole("button", { name: "Everything in Shelf" }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Rename part…" }))
    const field = await screen.findByRole("textbox", { name: "Rename Bin" })
    fireEvent.change(field, { target: { value: "Tray" } })
    fireEvent.keyDown(field, { key: "Enter" })
    expect(onRename).toHaveBeenCalledWith("Tray")
  })

  it("deletes the part on screen from the header's menu, and says which assembly it leaves", async () => {
    const drawer = { ...part("drawer", "/glb/d.glb"), id: "part-drawer", uses: ["handle"] }
    const handle = { ...part("handle", "/glb/h.glb"), id: "part-handle", assembly: "drawer" }
    const wall = project("p1", "Wall", [bin, drawer, handle])
    render(<PartView project={wall} partName="handle" onSelectPart={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: "Everything in Wall" }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Delete part…" }))
    const dialog = screen.getByRole("dialog", { name: "Delete Handle?" })
    expect(dialog).toHaveTextContent("Drawer uses this part and will stop building without it.")
  })

  it("offers no Delete where nothing is on screen to delete", async () => {
    render(<ProjectNav project="Shelf" parts={shelf.parts} view={{ kind: "overview" }} onView={() => {}} onDelete={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: "Everything in Shelf" }))
    await screen.findByRole("menuitemradio", { name: "Overview" })
    expect(screen.queryByRole("menuitemradio", { name: "Delete part…" })).toBeNull()
  })

  it("names the project in the header, and the name goes back to it", () => {
    const onSelectPart = vi.fn()
    render(<PartView project={shelf} partName="bin" onSelectPart={onSelectPart} />)
    fireEvent.click(screen.getByRole("button", { name: "Shelf" }))
    expect(onSelectPart).toHaveBeenCalledWith(null)
  })

  it("a part on its own still opens on the part", () => {
    render(<PartView project={{ ...shelf, folder: false, parts: [bin] }} partName={null} onSelectPart={() => {}} />)
    expect(screen.getByTestId("viewer")).toHaveAttribute("data-glb", expect.stringContaining("/glb/bin.glb"))
    expect(screen.queryByRole("navigation", { name: "Parts in Shelf" })).toBeNull()
  })

  it("archives a part from the overview card menu and reveals archived parts in a disclosure", async () => {
    const calls: Array<{ url: string; body: unknown }> = []
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.endsWith("/archive") && init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as { archived: boolean }
        calls.push({ url, body })
        return new Response(JSON.stringify({ id: "part-lid", project_id: "p1", archived: body.archived }))
      }
      return new Response("{}", { status: 404 })
    })
    const { rerender } = render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: "More for Lid" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))
    await waitFor(() => expect(calls).toEqual([{ url: "/api/parts/part-lid/archive", body: { archived: true } }]))

    const withArchived = project("p1", "Shelf", [bin, { ...lid, archived: true }])
    rerender(<PartView project={withArchived} partName={null} onSelectPart={() => {}} />)
    expect(screen.getByText("1 part")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Open Bin" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Open Lid" })).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Archived · 1" }))
    expect(screen.getByRole("button", { name: "Open Lid" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "More for Lid" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Unarchive" }))
    await waitFor(() => expect(calls.at(-1)).toEqual({ url: "/api/parts/part-lid/archive", body: { archived: false } }))
  })

  it("archives from the project header menu, returns to overview, and offers unarchive on an archived part stage", async () => {
    const calls: Array<{ url: string; body: unknown }> = []
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.endsWith("/archive") && init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as { archived: boolean }
        calls.push({ url, body })
        return new Response(JSON.stringify({ id: "part-lid", project_id: "p1", archived: body.archived }))
      }
      return new Response("{}", { status: 404 })
    })
    const onSelectPart = vi.fn()
    const { rerender } = render(<PartView project={shelf} partName="lid" onSelectPart={onSelectPart} />)
    fireEvent.click(screen.getByRole("button", { name: "Everything in Shelf" }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Archive part" }))
    await waitFor(() => expect(calls).toEqual([{ url: "/api/parts/part-lid/archive", body: { archived: true } }]))
    await waitFor(() => expect(onSelectPart).toHaveBeenCalledWith(null))

    const withArchived = project("p1", "Shelf", [bin, { ...lid, archived: true }])
    rerender(<PartView project={withArchived} partName="lid" onSelectPart={onSelectPart} />)
    expect(screen.getByRole("status", { name: "Archived part" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Unarchive" }))
    await waitFor(() => expect(calls.at(-1)).toEqual({ url: "/api/parts/part-lid/archive", body: { archived: false } }))
  })

  it("warns when deleting an archived part that an active assembly still uses, and renders a static heading when all parts are archived", async () => {
    const drawer = { ...part("drawer", "/glb/d.glb"), id: "part-drawer", uses: ["handle"] }
    const handle = { ...part("handle", "/glb/h.glb"), id: "part-handle", archived: true }
    const wall = project("p1", "Wall", [drawer, handle])
    const { rerender } = render(<PartView project={wall} partName={null} onSelectPart={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: "Archived · 1" }))
    fireEvent.click(screen.getByRole("button", { name: "More for Handle" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Delete part" }))
    const dialog = screen.getByRole("dialog", { name: "Delete Handle?" })
    expect(dialog).toHaveTextContent("Drawer uses this part and will stop building without it.")

    const allArchived = project("p1", "Wall", [{ ...drawer, archived: true }, handle])
    rerender(<PartView project={allArchived} partName={null} onSelectPart={() => {}} />)
    expect(screen.getByRole("heading", { name: "Archived · 2" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Archived · 2" })).toBeNull()
  })
})

// The print plate is one pick in the header's menu.
async function openPlate() {
  fireEvent.click(screen.getByRole("button", { name: "Everything in Shelf" }))
  fireEvent.click(await screen.findByRole("menuitemradio", { name: /Print plate/ }))
}

describe("the print plate", () => {
  it("sends each printer its own plate zero and moves a row without changing its count", async () => {
    const layout: PlateLayout = {
      ...overflowing, bed: null, project_machine_id: "big",
      printers: [{ id: "big", name: "Studio" }, { id: "small", name: "Mini" }],
      items: [{ ...item("bin", 2), machine_id: "big" }, { ...item("lid"), machine_id: "small" }],
      settings: { parts: { "part-lid": { machine_id: "small" } }, split: false },
      plates: [
        { machine_id: "big", index: 0, bed: [256, 256], pieces: [{ name: "bin", on: true }], glb_url: "/big" },
        { machine_id: "small", index: 0, bed: [180, 180], pieces: [{ name: "lid", on: true }], glb_url: "/small" },
      ],
    }
    const saved = vi.fn()
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (init?.method === "POST") posted.push(JSON.parse(String(init.body)))
      if (url.endsWith("/export")) return new Response("file")
      return new Response(JSON.stringify(layout))
    })
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} onSaveFile={saved} />)
    await openPlate()
    const picker = await screen.findByRole("combobox", { name: "Printer for Lid" })
    expect(picker).toHaveValue("small")
    expect(screen.getByText("No estimate for this printer")).toBeInTheDocument()
    expect(screen.getAllByTestId("viewer").map((v) => v.dataset.bed)).toEqual(["256x256", "180x180"])
    fireEvent.click(screen.getByRole("button", { name: "Download 2 plates" }))
    await waitFor(() => expect(posted).toEqual([{ plate: 0, machine_id: "big" }, { plate: 0, machine_id: "small" }]))
    await waitFor(() => expect(saved).toHaveBeenCalledTimes(2))
    fireEvent.change(picker, { target: { value: "" } })
    await waitFor(() => expect(posted.at(-1)).toEqual({ parts: { "part-lid": { machine_id: null } } }))
  })

  it("names a fitting printer for an oversize part and hides the picker with one machine", async () => {
    const layout: PlateLayout = {
      ...overflowing, project_machine_id: "mini",
      printers: [{ id: "mini", name: "Mini" }],
      items: [{ ...item("lid"), too_big: true, machine_id: "mini" }],
      plates: [],
    }
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify(layout)))
    const { rerender } = render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    await screen.findByText("Bigger than the bed, so it cannot go on")
    expect(screen.queryByRole("combobox", { name: "Printer for Lid" })).toBeNull()
    layout.project_machine_id = ""
    layout.settings = { parts: { "part-lid": { machine_id: "mini" } }, split: false }
    rerender(<PartView project={{ ...shelf, parts: [bin, { ...lid, revision: 5 }] }} partName={null} onSelectPart={() => {}} />)
    await screen.findByText(/Use project printer/)
    expect(screen.getByText("Bigger than the bed, so it cannot go on")).toBeInTheDocument()
    layout.printers?.push({ id: "big", name: "Studio" })
    layout.items[0].fits = ["Studio"]
    rerender(<PartView project={{ ...shelf, parts: [bin, { ...lid, revision: 4 }] }} partName={null} onSelectPart={() => {}} />)
    expect(await screen.findByRole("combobox", { name: "Printer for Lid" })).toHaveAccessibleDescription("Too big for this printer. Fits Studio.")
  })

  it("fills with one part in that part's own Print view, the pieces of an assembly included", async () => {
    const set = { ...part("shelf_set", "/glb/set.glb"), id: "part-set", uses: ["bin"] }
    const assembled = project("p1", "Shelf", [set, { ...bin, assembly: "shelf_set" }, lid, { ...part("bin_fit_test", "/glb/t.glb"), id: "part-t" }])
    const Page = () => {
      const [on, setOn] = useState<string | null>(null)
      return <PartView project={assembled} partName={on} onSelectPart={setOn} />
    }
    render(<Page />)
    await openPlate()
    fireEvent.click(await screen.findByRole("button", { name: "Fill a plate with one part" }))
    expect(screen.getAllByRole("menuitem").map((row) => row.textContent)).toEqual(["Shelf set", "Bin", "Lid"])
    fireEvent.click(screen.getByRole("menuitem", { name: "Bin" }))
    expect(await screen.findByLabelText("Copies of Bin")).toBeInTheDocument()
    expect(screen.getByRole("complementary", { name: "Print" })).toBeInTheDocument()
  })

  it("puts Print on every part, in place of the design's own cards, and keeps it from part to part", async () => {
    const { rerender } = render(<PartView project={shelf} partName="lid" onSelectPart={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: "Print this part" }))
    expect(await screen.findByLabelText("Copies of Lid")).toHaveValue("1")
    expect(screen.queryByRole("button", { name: "Part settings" })).toBeNull()
    rerender(<PartView project={shelf} partName="bin" onSelectPart={() => {}} />)
    expect(await screen.findByLabelText("Copies of Bin")).toHaveValue("1")
    fireEvent.click(screen.getByRole("radio", { name: "Design" }))
    expect(screen.getByRole("button", { name: "Part settings" })).toBeVisible()
    // What moved to Print is nowhere else.
    for (const name of [/Download/, /Instructions/, /Print several copies/, /^Slice/, /^Hardware/]) expect(screen.queryByRole("button", { name })).toBeNull()
  })

  it("says what hangs off and holds the export until the set is split or trimmed", async () => {
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    expect(await screen.findByText("2 pieces sit")).toBeInTheDocument()
    expect(screen.getByTestId("viewer")).toHaveAttribute("data-bed", "100x100")
    expect(screen.getByRole("button", { name: "Download 3MF" })).toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Split onto 2 plates" }))
    await waitFor(() => expect(posted).toEqual([{ split: true }]))
    expect(await screen.findByRole("tab", { name: "Plate 2" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Download 2 plates" })).toBeEnabled()
    fireEvent.click(screen.getByRole("tab", { name: "Plate 2" }))
    expect(screen.getByTestId("viewer")).toHaveAttribute("data-glb", expect.stringContaining("/plate/1.glb"))
  })

  it("keeps what fits by counting the pieces still on the plate", async () => {
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    fireEvent.click(await screen.findByRole("button", { name: "Keep what fits" }))
    await waitFor(() => expect(posted).toEqual([{ parts: { "part-bin": { count: 4 } } }]))
  })

  it("puts a part on at another variant, and takes that row off again", async () => {
    const sizes: PlateLayout = {
      ...overflowing,
      items: [
        { ...item("bin", 1), variants: ["Small", "Large"] },
        { ...item("bin", 2), key: "part-bin/Small", variant: "Small", variants: ["Small", "Large"] },
        item("lid"),
      ],
    }
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url === "/api/projects/p1/plate" && init?.method === "POST") posted.push(JSON.parse(String(init.body)))
      return new Response(JSON.stringify(sizes))
    })
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    expect(await screen.findByRole("button", { name: "One more Bin, Small" })).toBeInTheDocument()
    // Only the variant not on yet is offered, under the part's last row.
    fireEvent.click(screen.getByRole("button", { name: "Add Bin at another variant" }))
    expect(screen.queryByRole("menuitem", { name: "Small" })).toBeNull()
    fireEvent.click(await screen.findByRole("menuitem", { name: "Large" }))
    await waitFor(() => expect(posted).toEqual([{ parts: { "part-bin/Large": {} } }]))
    // The defaults row has no remove; a variant's row does.
    expect(screen.queryByRole("button", { name: "Take Bin off the plate" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Take Bin, Small off the plate" }))
    await waitFor(() => expect(posted[1]).toEqual({ parts: { "part-bin/Small": null } }))
  })

  it("lays the plate out again when its settings change elsewhere, as the agent's do", async () => {
    let reads = 0
    vi.stubGlobal("fetch", async (url: string) => {
      if (url === "/api/projects/p1/plate") reads += 1
      return new Response(JSON.stringify(overflowing))
    })
    const { rerender } = render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    await waitFor(() => expect(reads).toBe(1))
    const agentSet = { ...shelf, plate: { parts: { "part-bin": { count: 6 } }, split: false } }
    rerender(<PartView project={agentSet} partName={null} onSelectPart={() => {}} />)
    await waitFor(() => expect(reads).toBe(2))
  })

  it.each(["/Applications/BambuStudio.app", "C:\\Program Files\\Bambu Studio\\bambu-studio.exe"])("hands the whole set to the installed slicer at %s", async (path) => {
    const asked: string[] = []
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.startsWith("/api/printers")) {
        return new Response(JSON.stringify({ printers: [], catalogue: [], slicers: [], opener: { name: "BambuStudio", path } }))
      }
      if (url === "/api/projects/p1/plate/export") {
        asked.push(String(init?.body))
        return new Response("3mf", { headers: { "Content-Disposition": 'attachment; filename="shelf.3mf"', "X-Nurb-Print-Settings": "6 parts, arranged onto 2 plates" } })
      }
      return new Response(JSON.stringify({ ...overflowing, arranger: "BambuStudio" }))
    })
    const opened = vi.fn(async () => {})
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} onOpenInSlicer={opened} />)
    await openPlate()
    const open = await screen.findByRole("button", { name: "Open in Bambu Studio" })
    // Export still waits for a choice; the slicer does not.
    expect(screen.getByRole("button", { name: "Download 3MF" })).toBeDisabled()
    expect(screen.getByText(/up to 2 plates/)).toBeInTheDocument()
    fireEvent.click(open)
    await waitFor(() => expect(opened).toHaveBeenCalledWith("shelf.3mf", expect.anything(), "BambuStudio"))
    expect(asked).toEqual([JSON.stringify({ plate: "all" })])
  })

  it("opens the plate on screen in the slicer once the set is split", async () => {
    const asked: string[] = []
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.startsWith("/api/printers")) {
        return new Response(JSON.stringify({ printers: [], catalogue: [], slicers: [], opener: { name: "BambuStudio", path: "/Applications/BambuStudio.app" } }))
      }
      if (url === "/api/projects/p1/plate/export") {
        asked.push(String(init?.body))
        return new Response("3mf", { headers: { "Content-Disposition": 'attachment; filename="shelf_plate_2.3mf"' } })
      }
      return new Response(JSON.stringify({ ...split, arranger: "BambuStudio" }))
    })
    const opened = vi.fn(async () => {})
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} onOpenInSlicer={opened} />)
    await openPlate()
    fireEvent.click(await screen.findByRole("tab", { name: "Plate 2" }))
    expect(screen.queryByText(/arranges the whole set/)).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Open plate 2 in Bambu Studio" }))
    await waitFor(() => expect(opened).toHaveBeenCalledWith("shelf_plate_2.3mf", expect.anything(), "BambuStudio"))
    expect(asked).toEqual([JSON.stringify({ plate: 1 })])
  })

  it("opens a printer's own plate in the slicer once the set is split", async () => {
    const layout: PlateLayout = {
      ...split, bed: null, project_machine_id: "big",
      printers: [{ id: "big", name: "Studio" }, { id: "small", name: "Mini" }],
      plates: [
        { machine_id: "big", index: 0, arranger: "BambuStudio", pieces: [{ name: "bin", on: true }], glb_url: "/big/0" },
        { machine_id: "big", index: 1, arranger: "BambuStudio", pieces: [{ name: "bin", on: true }], glb_url: "/big/1" },
        { machine_id: "small", index: 0, arranger: "BambuStudio", pieces: [{ name: "lid", on: true }], glb_url: "/small/0" },
      ],
    }
    const asked: string[] = []
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.startsWith("/api/printers")) {
        return new Response(JSON.stringify({ printers: [], catalogue: [], slicers: [], opener: { name: "BambuStudio", path: "/Applications/BambuStudio.app" } }))
      }
      if (url === "/api/projects/p1/plate/export") {
        asked.push(String(init?.body))
        return new Response("3mf", { headers: { "Content-Disposition": 'attachment; filename="shelf_studio_2.3mf"' } })
      }
      return new Response(JSON.stringify(layout))
    })
    const opened = vi.fn(async () => {})
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} onOpenInSlicer={opened} />)
    await openPlate()
    fireEvent.click(await screen.findByRole("tab", { name: "Plate 2" }))
    fireEvent.click(screen.getByRole("button", { name: "Open plate 2 in Bambu Studio" }))
    await waitFor(() => expect(opened).toHaveBeenCalledWith("shelf_studio_2.3mf", expect.anything(), "BambuStudio"))
    expect(asked).toEqual([JSON.stringify({ plate: 1, machine_id: "big" })])
  })

  it("does not lay its own change out twice when the project echoes it back", async () => {
    let reads = 0
    let sets = 0
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url === "/api/projects/p1/plate") (init?.method === "POST" ? sets++ : reads++)
      // A save answers with the layout of the settings it saved.
      const saved = init?.method === "POST" ? { parts: { "part-bin": { count: 7 } }, split: false } : overflowing.settings
      return new Response(JSON.stringify({ ...overflowing, settings: saved }))
    })
    const { rerender } = render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    await waitFor(() => expect(reads).toBe(1))
    fireEvent.click(await screen.findByRole("button", { name: "One more Bin" }))
    await waitFor(() => expect(sets).toBe(1))
    const echoed = { ...shelf, plate: { parts: { "part-bin": { count: 7 } }, split: false } }
    rerender(<PartView project={echoed} partName={null} onSelectPart={() => {}} />)
    await new Promise((r) => setTimeout(r, 50))
    expect(reads).toBe(1)
  })

  it("changes a count and leaves a part off from its row", async () => {
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    await openPlate()
    fireEvent.click(await screen.findByRole("button", { name: "One more Bin" }))
    await waitFor(() => expect(posted).toEqual([{ parts: { "part-bin": { count: 7 } } }]))
    fireEvent.click(screen.getByRole("checkbox", { name: /Lid/ }))
    await waitFor(() => expect(posted.at(-1)).toEqual({ parts: { "part-lid": { on: true } } }))
  })
})

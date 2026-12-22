import { useEffect, useState } from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ChatPanel, type Finding, type Section, type Measurement, type Selected, type ViewerAnchor } from "@nurb/ui"
import PartView, { conversationHidden } from "./PartView"
import { part, project } from "./fixtures"

const wall = (at: [number, number, number]) => ({ kind: "face" as const, at, normal: [0, 0, 1] as [number, number, number], piece: -1, slack: 0, on: "part" as const })

// The viewer reports what it was handed, so a test can read what is drawn on the part.
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return {
    ...actual,
    ViewerIsland: ({
      onPick,
      anchors,
      findings,
      highlight,
      floorGrid,
      scenery,
      hardware,
      section,
      measuring,
      measurement,
      onMeasure,
      onSelect,
    }: {
      onPick?: ((spot: unknown) => void) | null
      anchors?: ViewerAnchor[]
      findings?: Finding[]
      highlight?: number | null
      floorGrid?: boolean
      scenery?: boolean
      hardware?: boolean
      section?: Section | null
      measuring?: boolean
      measurement?: Measurement | null
      onMeasure?: (measurement: Measurement | null) => void
      onSelect?: (feature: Selected | null) => void
    }) => (
      <div
        data-testid="viewer"
        data-grid={String(floorGrid)}
        data-scenery={String(scenery)}
        data-hardware={String(hardware)}
        data-anchors={anchors?.length ?? 0}
        data-findings={findings?.length ?? 0}
        data-highlight={highlight ?? ""}
        data-section={section ? `${section.axis}:${section.t}` : ""}
        data-measure={!measurement ? 0 : measurement.second ? 2 : 1}
        data-measuring={String(measuring)}
      >
        <button onClick={() => onMeasure?.({ first: wall([1, 2, 3]) })}>Measure a face</button>
        <button onClick={() => onMeasure?.({ first: wall([1, 2, 3]), second: wall([4, 6, 3]), spots: 5, gap: { mm: 3, from: [1, 2, 3], to: [4, 2, 3], about: false } })}>Measure to another</button>
        <button onClick={() => onSelect?.({ ...wall([0, 0, 5]), id: "top", count: 1 })}>Click a feature</button>
        <button onClick={() => onSelect?.(null)}>Click nothing</button>
        <button onClick={() => onPick?.({ point: [1, 2, 3], normal: [0, 0, 1], on: "part" })}>Pick a spot</button>
        <button onClick={() => onPick?.({ point: [4, 6, 3], normal: [1, 0, 0], on: "part" })}>Pick second spot</button>
        <button onClick={() => onPick?.({ point: [4, 5, 6], normal: [1, 0, 0], on: "object" })}>Pick the object</button>
        {anchors?.map((a) => (
          <div key={a.key}>{a.node}</div>
        ))}
      </div>
    ),
  }
})

const findings: Finding[] = [
  { rule: "overhang", severity: "warn", message: "Overhang", where: [0, 0, 0] },
  { rule: "wall", severity: "fail", message: "Thin wall", where: [1, 0, 0] },
]
const bracketPart = {
  ...part("bracket", "/glb/p1/bracket.glb"),
  labels: [{ name: "hook", point: [0, 0, 5] as [number, number, number], normal: [0, 0, 1] as [number, number, number], facing: "top" }],
}
bracketPart.build = { ...bracketPart.build!, findings, passed: false }
const bracket = project("p1", "Bracket", [bracketPart], [])

// The menu stays open after a pick, so only open it when it is closed.
function toggle(name: string) {
  if (!screen.queryByRole("menu")) fireEvent.click(screen.getByRole("button", { name: "View" }))
  fireEvent.click(screen.getByRole("menuitemcheckbox", { name }))
}

function item(name: string) {
  if (!screen.queryByRole("menu")) fireEvent.click(screen.getByRole("button", { name: "View" }))
  return screen.getByRole("menuitemcheckbox", { name })
}

const chat = <ChatPanel strip={{ label: "Chat" }} composer={null}><p>Conversation text</p></ChatPanel>
const fold = () => fireEvent.click(screen.getByRole("button", { name: /^Fold the chat/ }))
const viewer = () => screen.getByTestId("viewer")

beforeEach(() => {
  const values = new Map<string, string>()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("the View menu", () => {
  it("folds and restores the conversation without unmounting it", () => {
    const stopped = vi.fn()
    function Conversation() {
      useEffect(() => stopped, [])
      return <ChatPanel strip={{ label: "Chat" }} composer={<input aria-label="Draft" defaultValue="" />}>{null}</ChatPanel>
    }
    render(<PartView project={bracket} partName="bracket" chat={<Conversation />} />)
    const draft = screen.getByRole("textbox", { name: "Draft" })
    fireEvent.change(draft, { target: { value: "Make the arm shorter" } })

    fireEvent.click(screen.getByRole("button", { name: /^Fold the chat/ }))
    expect(draft).not.toBeVisible()
    expect(stopped).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Chat" }))
    expect(screen.getByRole("textbox", { name: "Draft" })).toBe(draft)
    expect(draft).toBeVisible()
    expect(draft).toHaveValue("Make the arm shorter")
  })

  it("shows the floor grid by default and remembers hiding it", () => {
    const view = render(<PartView project={bracket} partName="bracket" />)
    expect(viewer()).toHaveAttribute("data-grid", "true")
    toggle("Floor grid")
    expect(viewer()).toHaveAttribute("data-grid", "false")
    view.unmount()
    render(<PartView project={bracket} partName="bracket" />)
    expect(viewer()).toHaveAttribute("data-grid", "false")
    expect(item("Floor grid")).toHaveAttribute("aria-checked", "false")
  })

  it("hides spot labels and problem markers on the part, and never marks a warning", () => {
    render(<PartView project={bracket} partName="bracket" />)
    expect(viewer()).toHaveAttribute("data-anchors", "1")
    expect(viewer()).toHaveAttribute("data-findings", "1")

    toggle("Spot labels")
    toggle("Problem markers")
    expect(viewer()).toHaveAttribute("data-anchors", "0")
    expect(viewer()).toHaveAttribute("data-findings", "0")

    toggle("Spot labels")
    toggle("Problem markers")
    expect(viewer()).toHaveAttribute("data-anchors", "1")
    expect(viewer()).toHaveAttribute("data-findings", "1")
  })

  it("hides the objects a part is shown with", () => {
    render(<PartView project={bracket} partName="bracket" />)
    expect(viewer()).toHaveAttribute("data-scenery", "true")
    toggle("Stand-in objects")
    expect(viewer()).toHaveAttribute("data-scenery", "false")
    toggle("Stand-in objects")
    expect(viewer()).toHaveAttribute("data-scenery", "true")
  })

  it("hides the screws and inserts a part placed", () => {
    render(<PartView project={bracket} partName="bracket" />)
    expect(viewer()).toHaveAttribute("data-hardware", "true")
    toggle("Hardware")
    expect(viewer()).toHaveAttribute("data-hardware", "false")
    toggle("Hardware")
    expect(viewer()).toHaveAttribute("data-hardware", "true")
  })

  it("shows labels again when the person starts labelling a spot", () => {
    render(<PartView project={bracket} partName="bracket" />)
    toggle("Spot labels")
    fireEvent.keyDown(document, { key: "Escape" })
    fireEvent.click(screen.getByRole("button", { name: "Label" }))
    expect(viewer()).toHaveAttribute("data-anchors", "1")
  })

  it("remembers each choice when the workspace is reopened", () => {
    const view = () => <PartView project={bracket} partName="bracket" chat={chat} />
    const first = render(view())
    fold()
    // Folded until somebody opens it.
    fireEvent.click(screen.getByRole("button", { name: /sizes?$|^More$/, expanded: false }))
    toggle("Problem markers")
    first.unmount()

    render(view())
    expect(screen.getByText("Conversation text")).not.toBeVisible()
    expect(screen.getByRole("button", { name: /sizes?$|^More$/, expanded: true })).toBeVisible()
    expect(viewer()).toHaveAttribute("data-findings", "0")
    expect(viewer()).toHaveAttribute("data-anchors", "1")
  })

  it("still toggles when storage is unavailable", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("Storage blocked")
      },
      setItem: () => {
        throw new Error("Storage blocked")
      },
    })
    render(<PartView project={bracket} partName="bracket" chat={chat} />)
    fold()
    expect(screen.getByText("Conversation text")).not.toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Chat" }))
    expect(screen.getByText("Conversation text")).toBeVisible()
  })

  it("lets the host reveal a prepared prompt and remembers it is open", () => {
    localStorage.setItem("nurb.conversation-hidden", "true")
    function Host() {
      const [hidden, setHidden] = useState(conversationHidden)
      return (
        <>
          <button onClick={() => setHidden(false)}>Ask the agent</button>
          <PartView
            project={bracket}
            partName="bracket"
            chatHidden={hidden}
            onChatHiddenChange={setHidden}
            chat={<p>Prepared prompt</p>}
          />
        </>
      )
    }
    render(<Host />)
    expect(screen.getByText("Prepared prompt")).not.toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Ask the agent" }))
    expect(screen.getByText("Prepared prompt")).toBeVisible()
    expect(localStorage.getItem("nurb.conversation-hidden")).toBe("false")
  })

  it("reveals the conversation when a picked spot is sent to the composer", () => {
    localStorage.setItem("nurb.conversation-hidden", "true")
    const onPointAt = vi.fn()
    render(<PartView project={bracket} partName="bracket" chat={chat} onPointAt={onPointAt} />)
    fireEvent.click(screen.getByRole("button", { name: "Point" }))
    fireEvent.click(screen.getByRole("button", { name: "Pick a spot" }))
    expect(onPointAt).toHaveBeenCalledOnce()
    expect(screen.getByText("Conversation text")).toBeVisible()
  })

  it("names a tap on the object shown beside the part as a spot on the object", () => {
    const onPointAt = vi.fn()
    render(<PartView project={bracket} partName="bracket" chat={chat} onPointAt={onPointAt} />)
    fireEvent.click(screen.getByRole("button", { name: "Point" }))
    fireEvent.click(screen.getByRole("button", { name: "Pick the object" }))
    expect(onPointAt).toHaveBeenCalledWith("This spot on the object: 4, 5, 6 mm, on a side face pointing +X.")
  })

  it("offers no chat to fold or open when there is none", () => {
    render(<PartView project={bracket} partName="bracket" />)
    expect(screen.queryByRole("button", { name: /chat/i })).not.toBeInTheDocument()
  })

  it("says how many replies came in while the chat was folded", () => {
    const view = (replies: number) => <PartView project={bracket} partName="bracket" chat={chat} chatReplies={replies} />
    const { rerender } = render(view(3))
    fold()
    expect(screen.getByRole("button", { name: "Chat" })).toBeVisible()
    rerender(view(4))
    fireEvent.click(screen.getByRole("button", { name: "Chat 1 new" }))
    fold()
    expect(screen.getByRole("button", { name: "Chat" })).toBeVisible()
  })

  it("moves a problem to the print card while the sizes are folded, and back with Show", () => {
    render(<PartView project={bracket} partName="bracket" />)
    expect(screen.getByText("1 problem to fix")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Show" }))
    expect(screen.queryByText("1 problem to fix")).toBeNull()
    expect(screen.getByRole("region", { name: "Settings" })).toContainElement(screen.getByText("Fix before printing"))
    expect(viewer()).toHaveAttribute("data-highlight", "0")
  })

  it("opens, adjusts and ends the section cut from the bar", () => {
    render(<PartView project={bracket} partName="bracket" />)
    expect(viewer()).toHaveAttribute("data-section", "")
    fireEvent.click(screen.getByRole("button", { name: "Section" }))
    expect(viewer()).toHaveAttribute("data-section", "z:0.5")
    expect(screen.queryByRole("button", { name: "Pull apart" })).toBeNull()

    fireEvent.click(screen.getByRole("radio", { name: "X" }))
    expect(viewer()).toHaveAttribute("data-section", "x:0.5")
    fireEvent.change(screen.getByRole("slider", { name: "Section position" }), { target: { value: "0.25" } })
    expect(viewer()).toHaveAttribute("data-section", "x:0.25")

    fireEvent.click(screen.getByRole("button", { name: "Done" }))
    expect(viewer()).toHaveAttribute("data-section", "")
    expect(screen.getByRole("button", { name: "Measure" })).toBeInTheDocument()
  })
})

describe("the stage keys", () => {
  const press = (key: string, init: KeyboardEventInit = {}) => fireEvent.keyDown(window, { key, ...init })

  it("starts and stops labelling with L and Escape", () => {
    render(<PartView project={bracket} partName="bracket" />)
    press("l")
    expect(screen.getByText("Click a spot to name it")).toBeInTheDocument()
    press("Escape")
    expect(screen.getByRole("button", { name: "Label" })).toBeInTheDocument()
  })

  it("runs one tool at a time, so labelling ends the cut", () => {
    render(<PartView project={bracket} partName="bracket" />)
    press("s")
    press("l")
    expect(viewer()).toHaveAttribute("data-section", "")
    expect(screen.getByText("Click a spot to name it")).toBeInTheDocument()
    press("Escape")
    expect(screen.getByRole("button", { name: "Measure" })).toBeInTheDocument()
  })

  it("toggles the section cut with S and closes it with Escape", () => {
    render(<PartView project={bracket} partName="bracket" />)
    press("s")
    expect(viewer()).toHaveAttribute("data-section", "z:0.5")
    press("Escape")
    expect(viewer()).toHaveAttribute("data-section", "")
    press("s")
    expect(viewer()).toHaveAttribute("data-section", "z:0.5")
    press("s")
    expect(viewer()).toHaveAttribute("data-section", "")
  })

  it("takes keys when the hit test lands on a control in the click-through tool row", () => {
    render(<PartView project={bracket} partName="bracket" />)
    const row = screen.getByRole("button", { name: "Label" }).parentElement!.parentElement!
    row.style.pointerEvents = "none"
    const button = row.children[1]
    // Real layout: the row's empty middle falls through to the canvas, the button is hit.
    const canvas = document.createElement("canvas")
    document.body.append(canvas)
    vi.spyOn(row, "getBoundingClientRect").mockReturnValue(new DOMRect(16, 700, 1000, 36))
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue(new DOMRect(900, 700, 100, 36))
    const at = vi.fn((x: number) => (x >= 900 && x <= 1000 ? button : canvas))
    Object.defineProperty(document, "elementFromPoint", { value: at, configurable: true })
    try {
      press("l")
      expect(screen.getByText("Click a spot to name it")).toBeInTheDocument()
      // Something laid over the controls still takes the keys away.
      at.mockImplementation(() => canvas)
      press("Escape")
      expect(screen.getByText("Click a spot to name it")).toBeInTheDocument()
    } finally {
      delete (document as { elementFromPoint?: unknown }).elementFromPoint
      canvas.remove()
    }
  })

  it("measures between two faces, sends the readout to chat, and clears with Escape", () => {
    const onPointAt = vi.fn()
    render(<PartView project={bracket} partName="bracket" chat={chat} onPointAt={onPointAt} />)
    press("m")
    expect(screen.getByText("Click a hole, an edge or a face")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Measure a face" }))
    expect(screen.getByRole("status", { name: "Measurement readout" })).toHaveTextContent("Flat face")
    expect(screen.getByText("Click another to get the gap")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Measure to another" }))
    expect(screen.getByRole("status", { name: "Measurement readout" })).toHaveTextContent("Gap 3 mm")
    fireEvent.click(screen.getByRole("button", { name: "Ask" }))
    expect(onPointAt).toHaveBeenCalledWith(expect.stringContaining("Measured gap 3 mm between the flat face at (1, 2, 3)"))

    press("Escape")
    expect(viewer()).toHaveAttribute("data-measure", "0")
    expect(screen.queryByRole("status", { name: "Measurement readout" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Measure" })).toBeInTheDocument()
  })

  it("measures over an open section cut, which stays open", () => {
    render(<PartView project={bracket} partName="bracket" />)
    press("s")
    const cut = viewer().getAttribute("data-section")
    press("m")
    expect(viewer()).toHaveAttribute("data-measuring", "true")
    expect(viewer()).toHaveAttribute("data-section", cut!)
    expect(screen.getByRole("button", { name: "Measure" })).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(screen.getByRole("button", { name: "Measure" }))
    expect(viewer()).toHaveAttribute("data-measuring", "false")
    expect(viewer()).toHaveAttribute("data-section", cut!)
  })

  it("hands a clicked feature to the chat, lets go of it with Escape, and shows no size control", () => {
    const onPickFeature = vi.fn()
    render(<PartView project={bracket} partName="bracket" onPickFeature={onPickFeature} />)
    fireEvent.click(screen.getByRole("button", { name: "Click a feature" }))
    expect(onPickFeature).toHaveBeenLastCalledWith("This feature on the part: flat face, pointing up, at 0, 0, 5 mm.")
    expect(viewer()).toHaveAttribute("data-anchors", "1") // the part's own label, and nothing new
    press("Escape")
    expect(onPickFeature).toHaveBeenLastCalledWith(null)
  })

  it("points at the part with P when the host can take the question", () => {
    render(<PartView project={bracket} partName="bracket" onPointAt={() => {}} />)
    press("p")
    expect(screen.getByText("Click a spot on the part")).toBeInTheDocument()
    press("p")
    expect(screen.getByRole("button", { name: "Point" })).toBeInTheDocument()
  })

  it("hides the conversation with Cmd+Backslash", () => {
    render(<PartView project={bracket} partName="bracket" chat={chat} />)
    press("\\", { metaKey: true })
    expect(screen.getByText("Conversation text")).not.toBeVisible()
    press("\\", { ctrlKey: true })
    expect(screen.getByText("Conversation text")).toBeVisible()
  })

  it("leaves keys typed in a field, with a modifier, or on a hidden stage alone", () => {
    const { container } = render(
      <div>
        <input aria-label="Draft" />
        <PartView project={bracket} partName="bracket" />
      </div>,
    )
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Draft" }), { key: "l" })
    press("l", { metaKey: true })
    expect(screen.getByRole("button", { name: "Label" })).toBeInTheDocument()

    container.firstElementChild!.setAttribute("hidden", "")
    press("l")
    expect(screen.getByRole("button", { name: "Label", hidden: true })).toBeInTheDocument()
  })
})

describe("a new part's stage", () => {
  const draft = project("p2", "New part", [{ ...part("draft", "/glb/p2/draft.glb"), source: null, build: null }], [])
  const hint = /Attach a 3D scan of it, or the STEP file from its maker, with \+ in the chat/

  it("says a scan of the object can be attached in the chat", () => {
    render(<PartView project={draft} partName="draft" onPointAt={vi.fn()} />)
    expect(screen.getByText(hint)).toBeVisible()
  })

  it("says it on a fresh tab that has no part yet", () => {
    render(<PartView project={{ ...project("p3", "New part", [], []), folder: false }} partName={null} onPointAt={vi.fn()} />)
    expect(screen.getByText(hint)).toBeVisible()
  })

  it("says nothing where there is no chat to attach to", () => {
    render(<PartView project={draft} partName="draft" />)
    expect(screen.queryByText(hint)).not.toBeInTheDocument()
  })
})

describe("assembly instructions", () => {
  const kit = project("p3", "Kit", [{ ...part("kit", "/glb/p3/kit.glb"), uses: ["base", "peg"] }, { ...part("base", "/glb/p3/base.glb"), assembly: "kit" }], [])

  it("draws them from the strip, from any of its parts, and saves the PDF", async () => {
    let finish: (r: Response) => void = () => {}
    const fetchMock = vi.fn((url: string) =>
      url.endsWith("/instructions")
        ? new Promise<Response>((resolve) => (finish = resolve))
        : Promise.resolve(new Response("{}", { status: 404 }))
    )
    vi.stubGlobal("fetch", fetchMock)
    const onSaveFile = vi.fn(async () => "Downloads")
    render(<PartView project={kit} partName="base" onSelectPart={() => {}} onSaveFile={onSaveFile} />)
    const button = screen.getByRole("button", { name: /Instructions/ })
    fireEvent.click(button)
    expect(await screen.findByText("Drawing pages…")).toBeVisible()
    expect(button).toBeDisabled()
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith(`/api/parts/${kit.parts[0].id}/instructions`))).toBe(true)
    finish(new Response("%PDF", { headers: { "Content-Disposition": 'attachment; filename="Kit instructions.pdf"' } }))
    // The body is whichever Blob fetch's Response makes, which is Node's on CI, not jsdom's.
    await waitFor(() => expect(onSaveFile).toHaveBeenCalledWith("Kit instructions.pdf", expect.objectContaining({ size: 4 })))
    await waitFor(() => expect(button).not.toBeDisabled())
    vi.unstubAllGlobals()
  })

  it("offers them on a part by itself only when it takes putting together", () => {
    const screw = { kind: "screw" as const, size: "M3", length: 8, name: "M3 x 8 mm screw", count: 4 }
    const one = (stats: object) => {
      const made = part("case", "/glb/p4/case.glb")
      return project("p4", "Case", [{ ...made, build: { ...made.build!, stats: { ...made.build!.stats, ...stats } } }], [])
    }
    const { rerender } = render(<PartView project={one({})} partName="case" />)
    expect(screen.queryByRole("button", { name: /Instructions/i })).not.toBeInTheDocument()
    rerender(<PartView project={one({ hardware: [screw] })} partName="case" />)
    expect(screen.getByRole("button", { name: /Instructions/i })).toBeVisible()
    rerender(<PartView project={one({ pieces: 3, joint: "dovetail" })} partName="case" />)
    expect(screen.getByRole("button", { name: /Instructions/i })).toBeVisible()
  })
})

import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "./App"
import PartView from "./PartView"
import { messages, part, project, summaries } from "./fixtures"
import { FakeSocket, installSocket } from "./socket-stub"

// The real island needs WebGL; the stage's data attribute is what the tests read.
vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return { ...actual, ViewerIsland: () => <div data-testid="viewer" /> }
})

// jsdom has no native dialog top layer.
HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.open = true
}

let glb = "/glb/p2/lid.glb?run=1"
let listed = summaries

function stubFetch() {
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === "/api/projects") return new Response(JSON.stringify({ projects: listed }))
    if (url === "/api/projects/p2") {
      const history = [
        ...messages.map((message) => ({ ...message, part: "lid" })),
        { id: "old", role: "user" as const, content: "Original mount", created_at: "" },
        { id: "project", project_chat: true, role: "user" as const, content: "Change all mounts", created_at: "" },
      ]
      return new Response(JSON.stringify(project("p2", "Second", [part("body", "/glb/p2/body.glb?run=1"), part("lid", glb)], history)))
    }
    return new Response("{}", { status: 404 })
  })
}

beforeEach(() => {
  glb = "/glb/p2/lid.glb?run=1"
  listed = summaries
  installSocket()
  stubFetch()
  history.replaceState(null, "", "/?project=p2&part=lid")
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("workbench", () => {
  it("selects the project and part named in the query string", async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByLabelText("Project")).toHaveValue("p2"))
    // The project's parts live behind All parts, the open one checked.
    fireEvent.click(await screen.findByRole("button", { name: /^All parts in Second/ }))
    expect(await screen.findByRole("menuitemradio", { name: "Lid" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("menuitemradio", { name: "Body" })).toHaveAttribute("aria-checked", "false")
    expect(screen.getByTestId("stage")).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=1")
  })

  it("keeps the renamed part on stage while the host and the project disagree on its name", async () => {
    const lid = part("lid", "/glb/p2/lid.glb?run=1")
    const before = project("p2", "Second", [part("body", "/glb/p2/body.glb?run=1"), lid], messages)
    const stage = () => screen.getByTestId("stage")
    const { rerender } = render(<PartView project={before} partName="lid" />)
    await waitFor(() => expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=1"))

    // The host has moved its selection; the refetched project has not landed.
    rerender(<PartView project={before} partName="cap" />)
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=1")

    const after = { ...before, parts: [before.parts[0], { ...lid, name: "cap", build: lid.build }] }
    rerender(<PartView project={after} partName="cap" />)
    expect(stage()).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=1")
  })

  it("marks a replacement part even when the menu count stays the same", async () => {
    const body = part("body", "/body.glb")
    const before = project("p2", "Second", [body, part("lid", "/lid.glb")], messages)
    const select = () => {}
    const { rerender } = render(<PartView project={before} partName="body" onSelectPart={select} />)
    rerender(<PartView project={{ ...before, parts: [body] }} partName="body" onSelectPart={select} />)
    rerender(<PartView project={{ ...before, parts: [body, part("cap", "/cap.glb")] }} partName="body" onSelectPart={select} />)
    expect(screen.getByLabelText("A part was added")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /^All parts in Second/ }))
    await screen.findByRole("menuitemradio", { name: "Cap" })
    expect(screen.queryByLabelText("A part was added")).toBeNull()
  })

  it("says the part is opening while a running build holds the project's read", async () => {
    vi.stubGlobal("fetch", (url: string) =>
      url === "/api/projects"
        ? Promise.resolve(new Response(JSON.stringify({ projects: listed })))
        : new Promise<Response>(() => {})
    )
    render(<App />)
    expect(await screen.findAllByText("Opening part")).not.toHaveLength(0)
    expect(screen.queryByText("No part yet")).not.toBeInTheDocument()
  })

  it("refetches on a build event and hands the viewer the new url", async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByTestId("stage")).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=1"))

    glb = "/glb/p2/lid.glb?run=2"
    FakeSocket.instances[0].emit({ kind: "build", id: "b2", project_id: "p2" })
    await waitFor(() => expect(screen.getByTestId("stage")).toHaveAttribute("data-glb-url", "/glb/p2/lid.glb?run=2"))
  })

  it("shows what was said and the plan, not the tool calls or a first measurement", async () => {
    render(<App />)
    expect(await screen.findByText("Built the bracket.")).toBeInTheDocument()
    expect(screen.getByText("A bracket")).toBeInTheDocument()
    // The plan lists sizes; a size first written down is not news in the transcript.
    expect(screen.queryByText("Measurement recorded")).toBeNull()
    expect(screen.queryByText("Change all mounts")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /^All parts in Second/ }))
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Overview" }))
    expect(await screen.findByText("Change all mounts")).toBeInTheDocument()
    expect(screen.queryByText("Original mount")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Earlier chats" }))
    expect(await screen.findByText("Original mount")).toBeVisible()
    expect(screen.getByRole("dialog", { name: "Earlier chats" })).toBeVisible()
    expect(screen.queryByText("Built the bracket.")).toBeNull()
  })

  // A delete names a project the list already holds, which is the whole point of it.
  it("drops a deleted project from the picker", async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByLabelText("Project")).toHaveValue("p2"))
    expect(screen.getByRole("option", { name: "First" })).toBeInTheDocument()

    listed = summaries.filter((p) => p.id !== "p1")
    FakeSocket.instances[0].emit({ kind: "project", id: "p1", project_id: "p1" })
    await waitFor(() => expect(screen.queryByRole("option", { name: "First" })).toBeNull())
  })

  it("opens a project picked under Switch to on its Overview, and an address without a part on the whole thing", async () => {
    const lamp = project("p1", "First", [part("shade", "/shade.glb"), { ...part("lamp", "/lamp.glb"), uses: ["shade"] }])
    const answer = globalThis.fetch
    vi.stubGlobal("fetch", async (url: string) => (url === "/api/projects/p1" ? Response.json(lamp) : answer(url)))
    const { unmount } = render(<App />)
    await screen.findByTestId("stage")
    fireEvent.change(await screen.findByLabelText("Project"), { target: { value: "p1" } })
    expect(await screen.findByRole("heading", { name: "Make this project" })).toBeVisible()
    await waitFor(() => expect(location.search).toBe("?project=p1")) // it follows what is on the page
    unmount()

    render(<App />)
    await waitFor(() => expect(screen.getByTestId("stage")).toHaveAttribute("data-glb-url", "/lamp.glb"))
  })

  it("keeps the selection in the url", async () => {
    render(<App />)
    await screen.findByTestId("stage")
    await waitFor(() => expect(location.search).toBe("?project=p2&part=lid"))
  })
})

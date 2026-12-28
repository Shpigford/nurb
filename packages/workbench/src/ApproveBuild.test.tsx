import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import PartView from "./PartView"
import { part, project } from "./fixtures"

vi.mock("@nurb/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@nurb/ui")>()
  return { ...actual, ViewerIsland: () => <div data-testid="viewer" /> }
})

const unbuilt = { ...part("bracket", "/glb/b.glb"), id: "part-b", build: null }
let calls: string[] = []

beforeEach(() => {
  calls = []
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} })
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? "GET"} ${url}`)
    if (url === "/api/projects/p1/approve") return new Response(JSON.stringify({ ok: true }))
    return new Response("{}", { status: 404 })
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("someone else's part", () => {
  it("asks before the first build, then approves and builds it", async () => {
    render(<PartView project={{ ...project("p1", "Bracket", [unbuilt]), needs_approval: true }} partName="bracket" />)
    expect(screen.getByText(/Someone else made it\. Building it runs their code on your computer/)).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Build Bracket" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Trust and build" }))
    await waitFor(() => expect(calls).toContain("POST /api/parts/part-b/params"))
    expect(calls.indexOf("POST /api/projects/p1/approve")).toBeLessThan(calls.indexOf("POST /api/parts/part-b/params"))
  })

  it("says what the code can reach on this computer, and no more", () => {
    const { rerender } = render(<PartView project={{ ...project("p1", "Bracket", [unbuilt]), needs_approval: true, walled: true }} partName="bracket" />)
    expect(screen.getByText(/keeps it away from your files and the internet/)).toBeInTheDocument()
    rerender(<PartView project={{ ...project("p1", "Bracket", [unbuilt]), needs_approval: true, walled: false }} partName="bracket" />)
    expect(screen.getByText(/the same access to your files/)).toBeInTheDocument()
    expect(screen.queryByText(/keeps it away/)).toBeNull()
  })

  it("asks beside a part that is there already, once nothing keeps its code in any more", async () => {
    const there = project("p1", "Bracket", [{ ...part("bracket", "/glb/b.glb"), id: "part-b" }])
    const { rerender } = render(<PartView project={{ ...there, needs_approval: true, walled: false }} partName="bracket" />)
    expect(screen.getByRole("region", { name: "Made by someone else" })).toHaveTextContent(/the same access to your files/)
    fireEvent.click(screen.getByRole("button", { name: "Trust and build" }))
    await waitFor(() => expect(calls).toContain("POST /api/projects/p1/approve"))
    rerender(<PartView project={{ ...there, needs_approval: false, walled: false }} partName="bracket" />)
    expect(screen.queryByRole("region", { name: "Made by someone else" })).toBeNull()
  })

  it("asks on a folder's overview too", () => {
    const shelf = { ...project("p1", "Shelf", [unbuilt, { ...unbuilt, id: "part-c", name: "clip" }]), folder: true, needs_approval: true }
    render(<PartView project={shelf} partName={null} onSelectPart={() => {}} />)
    expect(screen.getByText(/Building the parts in Shelf runs code/)).toBeInTheDocument()
  })

  it("builds at once what the person said yes to as they added it, and asks when the link held something else", async () => {
    const { unmount } = render(<PartView trusted project={project("p1", "Bracket", [unbuilt])} partName="bracket" />)
    await waitFor(() => expect(calls).toContain("POST /api/parts/part-b/params"))
    unmount()
    calls = []
    render(<PartView trusted project={{ ...project("p1", "Bracket", [unbuilt]), needs_approval: true }} partName="bracket" />)
    expect(screen.getByRole("button", { name: "Trust and build" })).toBeInTheDocument()
    expect(calls).not.toContain("POST /api/parts/part-b/params")
  })

  it("does not ask about the person's own part", () => {
    render(<PartView project={project("p1", "Bracket", [unbuilt])} partName="bracket" />)
    expect(screen.queryByRole("button", { name: "Trust and build" })).toBeNull()
    expect(screen.getByRole("button", { name: "Build Bracket" })).toBeInTheDocument()
  })
})

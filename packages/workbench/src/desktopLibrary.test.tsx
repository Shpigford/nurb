import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { ComponentType } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { part, project } from "./fixtures"
import { installSocket } from "./socket-stub"

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: () => <div data-testid="viewer" />,
}))

// By a glob, so this package's type check stays out of the desktop's files.
const load = import.meta.glob<{ default: ComponentType }>("../../../desktop/src/App.tsx")["../../../desktop/src/App.tsx"]

const winder = project("p1", "Winder", [part("frame", "/frame.glb"), part("crank", "/crank.glb"), { ...part("winder", "/winder.glb"), uses: ["frame", "crank"] }])
const { parts, messages: _, ...summary } = winder

// What the app asks its shell for before it shows the library.
const SHELL: Record<string, unknown> = {
  provision_status: true,
  serve_info: { url: "http://engine", port: 1, pid: 1, token: "" },
  agent_statuses: [{ id: "codex", label: "ChatGPT", installed: true, usesGeminiKey: false, loggedIn: true, account: null, detail: null, note: "", install: null }],
  turn_list: [],
  take_open_links: [],
  take_v1_folders: [],
  project_dir: "/scratch",
}

// Left in place after the test, because the app still takes its listeners off while it goes.
Object.assign(window, {
  __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener() {} },
  __TAURI_INTERNALS__: {
    metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
    transformCallback: () => 1,
    unregisterCallback() {},
    invoke: async (command: string) => SHELL[command] ?? null,
  },
})

beforeEach(() => {
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value), removeItem: (key: string) => void kept.delete(key) })
  installSocket()
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal("fetch", async (asked: string | Request) => {
    const path = new URL(asked instanceof Request ? asked.url : asked, "http://engine").pathname
    if (path === "/api/projects") return Response.json({ projects: [{ ...summary, parts: 3, last_built: null }] })
    if (path === "/api/projects/p1") return Response.json(winder)
    if (path === "/api/parts") return Response.json({ parts: parts.map((one) => ({ ...one, project_id: "p1", project_name: "Winder", folder: true })) })
    return new Response("{}", { status: 404 })
  })
})

afterEach(() => vi.unstubAllGlobals())

it("opens a project from the Library on its Overview, whatever its tab was on", async () => {
  const { default: App } = await load()
  const { container } = render(<App />)
  const places = await screen.findByRole("navigation", { name: "Places" })
  const on = (name: string) => within(container.querySelector<HTMLElement>(`[data-screen="${name}"]`)!)
  // Every shape the stage had, also one that was there for a moment only.
  const staged = new Set<string>()
  new MutationObserver(() => staged.add(container.querySelector<HTMLElement>("[data-glb-url]")?.dataset.glbUrl ?? "")).observe(container, { subtree: true, childList: true, attributes: true })
  const openCard = async () => {
    fireEvent.click(await on("library").findByRole("button", { name: /^Winder/ }))
    expect(await on("workspace").findByRole("heading", { name: "Make this project" })).toBeVisible()
  }
  const toLibrary = () => fireEvent.click(within(places).getByRole("button", { name: "Library" }))

  await openCard()
  expect([...staged].filter(Boolean)).toEqual([])

  fireEvent.click(on("workspace").getByRole("button", { name: "Open Crank" }))
  await waitFor(() => expect(on("workspace").getByTestId("stage")).toHaveAttribute("data-glb-url", "/crank.glb"))
  toLibrary()
  await openCard()

  fireEvent.click(on("workspace").getByRole("button", { name: "Print plate" }))
  await waitFor(() => expect(on("workspace").queryByRole("heading", { name: "Make this project" })).toBeNull())
  toLibrary()
  await openCard()
  expect([...staged].filter(Boolean)).toEqual(["/crank.glb"])
})

it("walks the systems with the arrows, and takes an old error away when the next try works", async () => {
  const shelf = (id: string, system: boolean) => ({ ...summary, id, name: id, parts: 2, last_built: null, system: system ? { parts: 2 } : undefined })
  let refuses = true
  const answer = fetch
  vi.stubGlobal("fetch", async (asked: string | Request, init?: RequestInit) => {
    const path = new URL(asked instanceof Request ? asked.url : asked, "http://engine").pathname
    if (init?.method === "PATCH") return refuses ? Response.json({ error: "That name is taken." }, { status: 409 }) : Response.json({})
    if (path === "/api/projects") return Response.json({ projects: [shelf("Bins", true), shelf("Rails", true), shelf("Winder", false)] })
    return answer(asked, init)
  })
  const { default: App } = await load()
  render(<App />)
  const systems = within(await screen.findByRole("tree", { name: "Systems" }))
  const row = (name: string) => systems.getByText(name).closest<HTMLElement>("[data-row]")!
  row("Bins").focus()
  fireEvent.keyDown(row("Bins"), { key: "ArrowDown" })
  expect(row("Rails")).toHaveFocus()
  fireEvent.keyDown(row("Rails"), { key: "ArrowUp" })
  expect(row("Bins")).toHaveFocus()

  const rename = async (to: string) => {
    fireEvent.contextMenu(row("Bins"))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Rename" }))
    const field = systems.getByRole("textbox", { name: "Rename Bins" })
    fireEvent.change(field, { target: { value: to } })
    fireEvent.keyDown(field, { key: "Enter" })
  }
  await rename("Rails")
  expect(await screen.findByText("That name is taken.")).toBeVisible()
  refuses = false
  await rename("Boxes")
  await waitFor(() => expect(screen.queryByText("That name is taken.")).toBeNull())
})

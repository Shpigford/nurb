import { afterEach, describe, expect, it, vi } from "vitest"
import {
  absolute,
  applyParams,
  saveVariant,
  configure,
  createProject,
  deleteProject,
  fetchProjects,
  importFile,
  importFolder,
} from "./api"

interface Call {
  url: string
  method: string
  body: unknown
}

function stubFetch(answer: unknown = {}): Call[] {
  const calls: Call[] = []
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    calls.push({
      url,
      method: init?.method ?? "GET",
      body: init?.body ? JSON.parse(String(init.body)) : null,
    })
    return new Response(JSON.stringify(answer))
  })
  return calls
}

afterEach(() => {
  configure({ base: "" })
  vi.unstubAllGlobals()
})

describe("api", () => {
  it("never falls back to an unchecked write on an older host", async () => {
    const fetch = vi.fn(async () => new Response("Not Found", { status: 404 }))
    vi.stubGlobal("fetch", fetch)
    await expect(applyParams("p1", { width: 18 })).rejects.toThrow("Update nurb")
    await expect(saveVariant("p1", "Short", { width: 18 })).rejects.toThrow("Update nurb")
    expect(fetch.mock.calls.map((args) => args.at(0))).toEqual([
      "/api/parts/p1/checked/apply",
      "/api/parts/p1/checked/variants",
    ])
    fetch.mockImplementationOnce(async () => new Response(JSON.stringify({ error: "no such part" }), { status: 404 }))
    await expect(applyParams("p1", { width: 18 })).rejects.toThrow("no such part")
  })

  it("stays on the same origin until it is pointed somewhere", async () => {
    const calls = stubFetch({ projects: [] })
    await fetchProjects()
    expect(calls[0].url).toBe("/api/projects")
    expect(absolute("/glb/p1/lid.glb?run=1")).toBe("/glb/p1/lid.glb?run=1")
  })

  it("prefixes every request and every asset url with the configured base", async () => {
    configure({ base: "http://127.0.0.1:7391" })
    const calls = stubFetch({ projects: [] })
    await fetchProjects()
    expect(calls[0].url).toBe("http://127.0.0.1:7391/api/projects")
    expect(absolute("/glb/p1/lid.glb?run=1")).toBe("http://127.0.0.1:7391/glb/p1/lid.glb?run=1")
    expect(absolute("blob:nothing")).toBe("blob:nothing")
  })

  it("posts a project and an import, and deletes by id", async () => {
    const calls = stubFetch({ id: "p1", name: "First" })
    await createProject()
    await createProject("Second", true)
    await importFolder("/Users/someone/parts")
    await importFile("/Users/someone/bracket.step")
    await deleteProject("p 1")
    expect(calls).toEqual([
      { url: "/api/projects", method: "POST", body: { folder: false } },
      { url: "/api/projects", method: "POST", body: { name: "Second", folder: true } },
      { url: "/api/import", method: "POST", body: { path: "/Users/someone/parts" } },
      { url: "/api/import/file", method: "POST", body: { path: "/Users/someone/bracket.step" } },
      { url: "/api/projects/p%201", method: "DELETE", body: null },
    ])
  })

  it("passes the server's sentence through a refusal", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: "That folder has no parts." }), { status: 400 }))
    await expect(importFolder("/tmp/empty")).rejects.toThrow("That folder has no parts.")
  })
})

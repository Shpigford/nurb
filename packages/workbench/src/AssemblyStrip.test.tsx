import { afterEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import AssemblyStrip, { assemblyOf, partTree } from "./AssemblyStrip"
import { part } from "./fixtures"

afterEach(cleanup)

const holder = { ...part("holder", "/g/h"), uses: ["arm", "roller"] }
const arm = { ...part("arm", "/g/a"), assembly: "holder" }
const roller = { ...part("roller", "/g/r"), assembly: "holder" }
const loose = part("loose", "/g/l")
const parts = [arm, holder, loose, roller]

describe("AssemblyStrip", () => {
  it("is the assembly and its parts, from either end", () => {
    expect(assemblyOf(holder, parts).map((p) => p.name)).toEqual(["holder", "arm", "roller"])
    expect(assemblyOf(roller, parts).map((p) => p.name)).toEqual(["holder", "arm", "roller"])
    expect(assemblyOf(loose, parts)).toEqual([])
    // A part inside a nested assembly gets the strip of the assembly that places it.
    const top = { ...part("top", "/g/t"), uses: ["sub"] }
    const sub = { ...part("sub", "/g/s"), uses: ["leaf"], assembly: "top" }
    const leaf = { ...part("leaf", "/g/f"), assembly: "top" }
    expect(assemblyOf(leaf, [top, sub, leaf]).map((p) => p.name)).toEqual(["sub", "leaf"])
  })

  it("outlines every part under the assembly that places it, each once", () => {
    const top = { ...part("top", "/g/t"), uses: ["sub", "shared"] }
    const sub = { ...part("sub", "/g/s"), uses: ["leaf", "shared"], assembly: "top" }
    const leaf = { ...part("leaf", "/g/f"), assembly: "top" }
    const shared = { ...part("shared", "/g/x"), assembly: "top" }
    const tree = partTree([leaf, loose, shared, sub, top])
    expect(tree.map(({ part, depth, parent }) => [part.name, depth, parent?.name ?? null])).toEqual([
      ["loose", 0, null],
      ["top", 0, null],
      ["sub", 1, "top"],
      ["leaf", 2, "sub"],
      ["shared", 2, "sub"],
    ])
  })

  it("nests a part two assemblies place under the one the engine gave it to", () => {
    const a = { ...part("a", "/g/a"), uses: ["y"] }
    const y = { ...part("y", "/g/y"), uses: ["x"], assembly: "a" }
    const b = { ...part("b", "/g/b"), uses: ["x"] }
    const x = { ...part("x", "/g/x"), assembly: "b" }
    expect(partTree([a, b, x, y]).map(({ part, parent }) => [part.name, parent?.name ?? null])).toEqual([
      ["a", null],
      ["y", "a"],
      ["b", null],
      ["x", "b"],
    ])
  })

  it("moves between the assembly and a part", () => {
    const seen: string[] = []
    render(<AssemblyStrip group={assemblyOf(arm, parts)} selected={arm} onSelect={(n) => seen.push(n)} />)
    expect(screen.getByText("Assembly · 2 parts")).toBeTruthy()
    expect(screen.getByRole("button", { name: /Arm/ }).getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(screen.getByRole("button", { name: /Holder/ }))
    expect(seen).toEqual(["holder"])
  })

  it("draws nothing for a plain part", () => {
    const { container } = render(<AssemblyStrip group={[]} selected={loose} onSelect={() => {}} />)
    expect(container.innerHTML).toBe("")
  })
})

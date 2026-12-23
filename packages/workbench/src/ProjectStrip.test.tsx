import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import ProjectStrip, { type FolderView, type StripActions } from "./ProjectStrip"
import { aloneIn, besideProject, partTree, placeOf } from "./partTree"
import type { Part } from "./api"
import { part } from "./fixtures"

HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.open = true
}

afterEach(cleanup)

const holder = { ...part("holder", "/g/h"), uses: ["arm", "roller"] }
const arm = { ...part("arm", "/g/a"), assembly: "holder" }
const roller = { ...part("roller", "/g/r"), assembly: "holder" }
const loose = part("loose", "/g/l")
const parts = [arm, holder, loose, roller]

const top = { ...part("top", "/g/t"), uses: ["sub", "bolt"] }
const sub = { ...part("sub", "/g/s"), uses: ["leaf", "twig"], assembly: "top" }
const leaf = { ...part("leaf", "/g/f"), assembly: "top" }
const twig = { ...part("twig", "/g/w"), assembly: "top" }
const bolt = { ...part("bolt", "/g/b"), assembly: "top" }
const nested = [top, sub, leaf, twig, bolt]

const names = (list: Part[]) => list.map((p) => p.name)
const place = (of: Part | null, all: Part[]) => {
  const { path, beside } = placeOf(of, partTree(all))
  return [names(path), names(beside)]
}

function acts(over: Partial<StripActions> = {}) {
  return { current: { view: vi.fn(), rename: vi.fn(), archive: vi.fn(), remove: vi.fn(), seen: vi.fn(), ...over } }
}
const at = (name: string): FolderView => ({ kind: "part", name })
const tiles = () => Array.from(screen.getByRole("toolbar").querySelectorAll("[data-tile]")).map((t) => t.textContent)
const tile = (name: string) => screen.getByRole("button", { name })

describe("where a part sits", () => {
  it("is the assembly and its pieces, from either end", () => {
    expect(place(holder, parts)).toEqual([["holder"], ["arm", "roller"]])
    expect(place(roller, parts)).toEqual([["holder"], ["arm", "roller"]])
  })

  it("is the whole way down for a piece of an assembly inside an assembly", () => {
    expect(place(leaf, nested)).toEqual([["top", "sub"], ["leaf", "twig"]])
    expect(place(sub, nested)).toEqual([["top", "sub"], ["leaf", "twig"]])
    expect(place(bolt, nested)).toEqual([["top"], ["sub", "bolt"]])
  })

  it("is the top level for a plain part, and for the project's own views", () => {
    expect(place(loose, parts)).toEqual([[], ["holder", "loose"]])
    expect(place(null, parts)).toEqual([[], ["holder", "loose"]])
  })

  it("ends for assemblies that place each other", () => {
    const a = { ...part("a", "/g/a"), uses: ["b"], assembly: "b" }
    const b = { ...part("b", "/g/b"), uses: ["a", "a"], assembly: "a" }
    expect(() => place(b, [a, b])).not.toThrow()
  })

  it("knows a part that is alone in its project, whatever is archived beside it", () => {
    expect(aloneIn([loose, { ...arm, archived: true }], "loose")).toBe(true)
    expect(aloneIn([loose, arm], "loose")).toBe(false)
    // The archived one is open, and the active one is somewhere to go.
    expect(aloneIn([loose, { ...arm, archived: true }], "arm")).toBe(false)
  })

  it("does not say one name twice when the project is called after its part", () => {
    expect(besideProject(loose, "Bench")).toBe("Loose")
    expect(besideProject({ name: "desk_hook" }, "Desk Hook")).toBeNull()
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

})

describe("ProjectStrip", () => {
  it("leads down to the open piece, and each step of the way goes back up", () => {
    const actions = acts()
    render(<ProjectStrip project="Bench" parts={nested} view={at("leaf")} actions={actions} />)
    expect(tiles()).toEqual(["Top", "Sub", "Leaf", "Twig"])
    expect(tile("Leaf")).toHaveAttribute("aria-current", "page")
    fireEvent.click(tile("Sub"))
    expect(actions.current.view).toHaveBeenLastCalledWith(at("sub"))
    fireEvent.click(tile("Top"))
    expect(actions.current.view).toHaveBeenLastCalledWith(at("top"))
  })

  it("puts the print plate before parts that are separate, and says what it came to while it is open", () => {
    const actions = acts()
    const plate = { text: "Does not fit", warn: true }
    const { rerender } = render(<ProjectStrip project="Bench" parts={parts} view={at("loose")} plate={plate} actions={actions} />)
    expect(tiles()).toEqual(["Print plate", "Holder", "Loose"])
    fireEvent.click(tile("Print plate"))
    expect(actions.current.view).toHaveBeenLastCalledWith({ kind: "plate" })
    rerender(<ProjectStrip project="Bench" parts={parts} view={{ kind: "plate" }} plate={plate} actions={actions} />)
    expect(screen.getByRole("button", { name: /Print plate/ })).toHaveTextContent("Does not fit")
    expect(screen.getByRole("button", { name: /Print plate/ })).toHaveAttribute("aria-current", "page")
  })

  it("holds everything in the project behind All parts, with New part always in reach", async () => {
    const newPart = vi.fn()
    const many = Array.from({ length: 12 }, (_, i) => part(`peg_${i + 1}`, `/g/${i}`))
    const actions = acts({ newPart })
    render(<ProjectStrip project="Bench" parts={many} view={at("peg_3")} added actions={actions} />)
    expect(screen.getByLabelText("A part was added")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /^All parts in Bench/ }))
    expect(actions.current.seen).toHaveBeenCalled()
    expect(await screen.findByRole("menuitemradio", { name: "Peg 3" })).toHaveAttribute("aria-checked", "true")
    const find = screen.getByRole("textbox", { name: "Find a part" })
    fireEvent.change(find, { target: { value: "peg 12" } })
    expect(screen.getAllByRole("menuitemradio")).toHaveLength(1)
    expect(screen.getByRole("menuitem", { name: "New part" })).toBeInTheDocument()
    fireEvent.keyDown(find, { key: "Enter" })
    expect(actions.current.view).toHaveBeenLastCalledWith(at("peg_12"))
    fireEvent.click(screen.getByRole("button", { name: /^All parts in Bench/ }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "New part" }))
    expect(newPart).toHaveBeenCalledOnce()
  })

  it("keeps what can be done to the open part on its own tile", async () => {
    const move = vi.fn()
    const actions = acts({ move })
    render(<ProjectStrip project="Bench" parts={parts} view={at("arm")} actions={actions} />)
    const pick = async (name: string) => {
      fireEvent.click(screen.getByRole("button", { name: "More for Arm" }))
      fireEvent.click(await screen.findByRole("menuitem", { name }))
    }
    await pick("Move to another project…")
    expect(move).toHaveBeenCalledWith(arm)
    await pick("Archive")
    expect(actions.current.archive).toHaveBeenCalledWith(arm, true)
    await pick("Rename…")
    const field = await screen.findByRole("textbox", { name: "Rename Arm" })
    fireEvent.change(field, { target: { value: "Boom" } })
    fireEvent.keyDown(field, { key: "Enter" })
    expect(actions.current.rename).toHaveBeenCalledWith(arm, "Boom")
    await pick("Delete…")
    expect(screen.getByRole("dialog", { name: "Delete Arm?" })).toHaveTextContent("Holder uses this part and will stop building without it.")
  })

  it("shows an archived part by itself, and offers to bring it back", async () => {
    const actions = acts()
    const old = { ...loose, archived: true }
    render(<ProjectStrip project="Bench" parts={[arm, holder, roller, old]} view={at("loose")} actions={actions} />)
    expect(tiles()).toEqual(["LooseArchived"])
    expect(screen.getByRole("button", { name: /^All parts/ })).toHaveTextContent("All parts3")
    fireEvent.click(screen.getByRole("button", { name: "More for Loose" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Unarchive" }))
    expect(actions.current.archive).toHaveBeenCalledWith(old, false)
  })

  it("is one stop for Tab, walks with the arrows, and keeps the keyboard's place on the part it opens", async () => {
    function Host() {
      const [view, setView] = useState<FolderView>(at("top"))
      const [actions] = useState(() => acts({ view: setView }))
      return <ProjectStrip project="Bench" parts={nested} view={view} actions={actions} />
    }
    render(<Host />)
    expect(screen.getByRole("toolbar").querySelectorAll("[data-tile][tabindex='0']")).toHaveLength(1)
    tile("Top").focus()
    fireEvent.keyDown(tile("Top"), { key: "ArrowRight" })
    expect(tile("Sub")).toHaveFocus()
    fireEvent.keyDown(tile("Sub"), { key: "End" })
    expect(tile("Bolt")).toHaveFocus()
    fireEvent.keyDown(tile("Bolt"), { key: "Home" })
    fireEvent.keyDown(tile("Top"), { key: "ArrowRight" })
    // Opened, it moves from the pieces to the path, and it is a new button there.
    fireEvent.click(tile("Sub"))
    await waitFor(() => expect(tile("Sub")).toHaveFocus())
    expect(tiles()).toEqual(["Top", "Sub", "Leaf", "Twig"])
  })
})

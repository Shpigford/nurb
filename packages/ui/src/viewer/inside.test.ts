import { expect, it } from "vitest"
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, type MeshStandardMaterial, PerspectiveCamera, Plane, Vector3 } from "three"
import { closeCase, insideGroup, openCase, placeRulers, type InsideLook } from "./inside"
import { buildPartGroup, lightPiece, palette } from "./scene"

const node = (name: string, extra: object = {}) => {
  const mesh = new Mesh(new BoxGeometry(10, 10, 10), new MeshBasicMaterial())
  mesh.name = name
  Object.assign(mesh.userData, extra)
  return mesh
}
const look: InsideLook = {
  id: "r1",
  case: ["0"],
  held: ["1"],
  beside: ["The plug"],
  box: [[-5, -5, -5], [5, 5, 5]],
  from: [0, -1, 0],
  faces: [{ called: "clue", piece: "1", matrix: [1, 0, 0, 0, 0, 0, -1, 0, 0, -1, 0, 0, -5, -5, 5, 1], picture: [0, 0, 10, 10], picture_url: "/f.png", board: [[0, 0], [10, 0], [10, 10], [0, 10]], blocks: [] }],
  cables: [{ color: "#e0382b", edge: "#000000", r: 0.75, points: [[0, 0, 0], [0, 5, 0], [0, 20, 0]] }],
}
const scene = () =>
  buildPartGroup(
    new Group().add(
      node("part@face@0"),
      node("color-111111-1@@1"),
      node("part@lid@2"),
      node("context@@3", { look: { color: "#5fa35a" }, placed: [{ name: "Your plant" }] }),
      node("context@@4", { look: { color: "#15181c" }, placed: [{ name: "The plug" }] })
    ),
    new Plane(new Vector3(0, 0, 1), 1e6),
    palette
  )
const material = (group: Group, i: number) => (group.children[i] as Mesh).material as MeshStandardMaterial

it("leaves the see-through case and what is in it, and puts everything back", () => {
  const part = scene()
  const before = part.children.map((_, i) => [material(part, i).opacity, material(part, i).transparent, material(part, i).clippingPlanes?.length])
  openCase(part, look, 0.5)
  openCase(part, look, 1)
  expect(part.children.map((mesh) => mesh.visible)).toEqual([true, true, false, false, true])
  expect(material(part, 0).opacity).toBeCloseTo(0.15)
  expect(material(part, 1).opacity).toBe(1)
  // Its own shape is cut off once, behind the painted face.
  expect(material(part, 1).clippingPlanes).toHaveLength(2)
  closeCase(part)
  expect(part.children.every((mesh) => mesh.visible)).toBe(true)
  expect(part.children.map((_, i) => [material(part, i).opacity, material(part, i).transparent, material(part, i).clippingPlanes?.length])).toEqual(before)
})

it("hangs a face and a tube for each cable", () => {
  const group = insideGroup(look, (path) => path, () => {})
  expect(group.children).toHaveLength(2)
})

it("never lays the words of two distances over each other", () => {
  const camera = new PerspectiveCamera(40, 1.5)
  camera.position.set(0, -60, 0)
  camera.up.set(0, 0, 1)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const svg = () => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g")
    g.innerHTML = "<line/><circle/><circle/>"
    return g as SVGGElement
  }
  const word = () => {
    const el = document.createElement("div")
    Object.defineProperties(el, { offsetWidth: { value: 160 }, offsetHeight: { value: 50 } })
    return el
  }
  const [lines, words] = [[svg(), svg(), svg()], [word(), word(), word()]]
  const ruler = (key: string, z: number) => ({ key, from: [3, 0, z] as [number, number, number], to: [3, 0, z + 4] as [number, number, number], node: null })
  placeRulers([ruler("a", 0), ruler("b", 1), ruler("c", 2)], new Group(), camera, [900, 600], { left: 0, top: 0, width: 900, height: 600 }, look.box, lines, words)
  const tops = words.map((el) => Number(/, (-?\d+)px/.exec(el.style.transform)![1])).sort((a, b) => a - b)
  expect(tops[1] - tops[0]).toBeGreaterThanOrEqual(50)
  expect(tops[2] - tops[1]).toBeGreaterThanOrEqual(50)
})

it("tells the case from the board when a smaller assembly draws both in one mesh", () => {
  const both = node("part@box@2", { placed: [{ piece: "2.0", faces: 6 }, { piece: "2.1", faces: 6 }] })
  const part = buildPartGroup(new Group().add(both), new Plane(new Vector3(0, 0, 1), 1e6), palette)
  const mesh = part.children[0] as Mesh
  mesh.geometry.clearGroups() // a build's own has none
  const own = mesh.material
  openCase(part, { ...look, case: ["2.0"], held: ["2.1"], faces: [] }, 1)
  const [walls, board] = mesh.material as unknown as MeshStandardMaterial[]
  expect(walls.opacity).toBeCloseTo(0.15)
  expect(board.opacity).toBe(1)
  expect(mesh.geometry.groups.map(({ start, count }) => [start, count])).toEqual([[0, 18], [18, 18]])
  closeCase(part)
  expect(mesh.material).toBe(own)
  expect(mesh.geometry.groups).toEqual([])
})

it("lights a piece while the case is open, and leaves no light behind when it closes", () => {
  // Pieces of one color can share a mesh, and an open case gives each of them a material of its own.
  const part = buildPartGroup(
    new Group().add(node("part@face@0", { placed: [{ piece: "0", faces: 6 }, { piece: "1", faces: 6 }] })),
    new Plane(new Vector3(0, 0, 1), 1e6),
    palette
  )
  const lit = () => ([] as MeshStandardMaterial[]).concat((part.children[0] as Mesh).material as MeshStandardMaterial).map((one) => one.emissive.getHex() !== 0)
  lightPiece(part, "face")
  openCase(part, look, 1)
  lightPiece(part, "face")
  expect(lit()).toEqual([true, true])
  lightPiece(part, null)
  expect(lit()).toEqual([false, false])
  closeCase(part)
  expect(lit()).toEqual([false])
})

import { BoxGeometry, Box3, Group, Mesh, MeshStandardMaterial, Plane, Raycaster, Vector3 } from "three"
import { expect, it } from "vitest"
import { buildPartGroup, explodePieces, lightPiece, palette, pieceCount, pieceUnder } from "./scene"

// The chore chart in miniature: a board on the bed, a token on it, a peg through the token.
function chart() {
  const source = new Group()
  const add = (name: string, size: [number, number, number], z: number) => {
    const mesh = new Mesh(new BoxGeometry(...size).translate(0, 0, z))
    mesh.name = name
    source.add(mesh)
  }
  add("part@board@0", [100, 60, 4], 0)
  add("color-ff0000-1@token@1", [24, 24, 3], 3.5)
  add("part@peg@2", [6, 6, 14], 9)
  add("text@peg@2", [2, 2, 1], 16.5)
  return buildPartGroup(source, new Plane(new Vector3(0, 0, -1), 1e6), palette)
}

const named = (group: Group, part: string) => group.children.filter((c) => c.userData.piece?.part === part) as Mesh[]
const bottom = (mesh: Mesh) => new Box3().setFromObject(mesh).min.z

it("reads each piece's paint and part from its node name", () => {
  const group = chart()
  expect(group.children.map((c) => c.name)).toEqual(["part", "color-ff0000-1", "part", "text"])
  expect(pieceCount(group)).toBe(3)
  // The lettering on the peg is the peg.
  expect(named(group, "peg")).toHaveLength(2)
})

it("counts no pieces in a part, or in an assembly built before pieces had names", () => {
  const source = new Group()
  source.add(Object.assign(new Mesh(new BoxGeometry(10, 10, 10)), { name: "fixed" }))
  expect(pieceCount(buildPartGroup(source, new Plane(), palette))).toBe(0)
})

it("pulls what stacks apart upward, keeps the lowest piece on the bed, and puts it all back", () => {
  const group = chart()
  explodePieces(group, 1, [0, 0, 1])
  const [board] = named(group, "board")
  const [token] = named(group, "token")
  const [peg, lettering] = named(group, "peg")
  expect(bottom(board)).toBeCloseTo(-2)
  expect(bottom(token)).toBeGreaterThan(2 + 3)
  expect(bottom(peg)).toBeGreaterThan(new Box3().setFromObject(token).max.z + 3)
  // A piece moves whole, lettering and all.
  expect(lettering.position.toArray()).toEqual(peg.position.toArray())

  explodePieces(group, 0, [0, 0, 1])
  for (const mesh of group.children) expect(mesh.position.length()).toBe(0)
})

// Pieces from boxes: [node name, size, center].
function set(pieces: [string, [number, number, number], [number, number, number]][]) {
  const source = new Group()
  for (const [name, size, at] of pieces) {
    const mesh = new Mesh(new BoxGeometry(...size).translate(...at))
    mesh.name = name
    source.add(mesh)
  }
  return buildPartGroup(source, new Plane(new Vector3(0, 0, -1), 1e6), palette)
}
const extent = (mesh: Mesh) => new Box3().setFromObject(mesh)

it("lifts a drawer clear out of the box it sits in", () => {
  // The drawer's middle is the box's middle, so only stacking order can tell them apart.
  const group = set([
    ["part@box@0", [60, 40, 30], [0, 0, 15]],
    ["part@drawer@1", [50, 36, 26], [0, 0, 15]],
  ])
  explodePieces(group, 1, [0, 0, 1])
  const [box, drawer] = group.children as Mesh[]
  expect(extent(box).min.z).toBeCloseTo(0)
  expect(extent(drawer).min.z).toBeGreaterThan(extent(box).max.z)
})

it("moves a shelf up out of the way of what lifts under it", () => {
  const group = set([
    ["part@base@0", [80, 40, 4], [0, 0, 2]],
    ["part@bin@1", [30, 30, 10], [0, 0, 9]],
    ["part@shelf@2", [80, 40, 4], [0, 0, 22]],
  ])
  explodePieces(group, 1, [0, 0, 1])
  const [base, bin, shelf] = group.children as Mesh[]
  expect(extent(bin).min.z).toBeGreaterThan(extent(base).max.z)
  expect(extent(shelf).min.z).toBeGreaterThan(extent(bin).max.z)
})

it("leaves pieces side by side at their height, spread a little apart", () => {
  const group = set([
    ["part@left@0", [20, 20, 10], [-10, 0, 5]],
    ["part@right@1", [20, 20, 10], [10, 0, 5]],
  ])
  explodePieces(group, 1, [0, 0, 1])
  const [left, right] = group.children as Mesh[]
  expect(left.position.z).toBe(0)
  expect(right.position.z).toBe(0)
  expect(extent(right).min.x - extent(left).max.x).toBeGreaterThan(0)
})

it("names the part under a ray, and lights every piece of it", () => {
  const group = chart()
  const ray = new Raycaster(new Vector3(0, 0, 100), new Vector3(0, 0, -1))
  expect(pieceUnder(group, ray, new Plane(), false)).toBe("peg")
  const beside = new Raycaster(new Vector3(40, 0, 100), new Vector3(0, 0, -1))
  expect(pieceUnder(group, beside, new Plane(), false)).toBe("board")

  lightPiece(group, "peg")
  const lit = (mesh: Mesh) => (mesh.material as MeshStandardMaterial).emissive.getHex() !== 0
  expect(named(group, "peg").every(lit)).toBe(true)
  expect(named(group, "board").some(lit)).toBe(false)
  lightPiece(group, null)
  expect(group.children.some((c) => lit(c as Mesh))).toBe(false)
})

it("has no part under a ray over a piece nothing placed", () => {
  const source = new Group()
  source.add(Object.assign(new Mesh(new BoxGeometry(10, 10, 10)), { name: "part@@0" }))
  const group = buildPartGroup(source, new Plane(new Vector3(0, 0, -1), 1e6), palette)
  expect(pieceUnder(group, new Raycaster(new Vector3(0, 0, 100), new Vector3(0, 0, -1)), new Plane(), false)).toBeNull()
})

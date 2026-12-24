import { BoxGeometry, Box3, Color, Group, Mesh, MeshStandardMaterial, Plane, Raycaster, Vector3 } from "three"
import { expect, it } from "vitest"
import { handlePath, pose, type MotionTrack } from "./assemblyMotion"
import { BODIES, bodyColor, edgeOf, buildPartGroup, explodePieces, lightPiece, seeThrough, palette, hidePieces, piecesOf, pieceUnder, plateGroup } from "./scene"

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

// The chore chart in miniature: a board on the bed, a token on it, a peg through the token.
const chart = () =>
  set([
    ["part@board@0", [100, 60, 4], [0, 0, 0]],
    ["color-ff0000-1@token@1", [24, 24, 3], [0, 0, 3.5]],
    ["part@peg@2", [6, 6, 14], [0, 0, 9]],
    ["text@peg@2", [2, 2, 1], [0, 0, 16.5]],
  ])

const named = (group: Group, part: string) => group.children.filter((c) => c.userData.piece?.part === part) as Mesh[]
const extent = (mesh: Mesh) => new Box3().setFromObject(mesh)

it("reads each piece's paint and part from its node name", () => {
  const group = chart()
  expect(group.children.map((c) => c.name)).toEqual(["part", "color-ff0000-1", "part", "text"])
  expect(piecesOf(group)).toEqual([{ part: "board", index: 0 }, { part: "token", index: 1 }, { part: "peg", index: 2 }])
  // The lettering on the peg is the peg.
  expect(named(group, "peg")).toHaveLength(2)
})

it("counts no pieces in a part, or in an assembly built before pieces had names", () => {
  const source = new Group()
  source.add(Object.assign(new Mesh(new BoxGeometry(10, 10, 10)), { name: "fixed" }))
  expect(piecesOf(buildPartGroup(source, new Plane(), palette))).toEqual([])
})

it("pulls what stacks apart upward, keeps the lowest piece on the bed, and puts it all back", () => {
  const group = chart()
  explodePieces(group, 1, [0, 0, 1])
  const [board] = named(group, "board")
  const [token] = named(group, "token")
  const [peg, lettering] = named(group, "peg")
  expect(extent(board).min.z).toBeCloseTo(-2)
  expect(extent(token).min.z).toBeGreaterThan(2 + 3)
  expect(extent(peg).min.z).toBeGreaterThan(extent(token).max.z + 3)
  // A piece moves whole, lettering and all.
  expect(lettering.position.toArray()).toEqual(peg.position.toArray())

  explodePieces(group, 0, [0, 0, 1])
  for (const mesh of group.children) expect(mesh.position.length()).toBe(0)
})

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
  expect(pieceUnder(group, ray, new Plane(), false)).toEqual({ part: "peg", index: 2 })
  const beside = new Raycaster(new Vector3(40, 0, 100), new Vector3(0, 0, -1))
  expect(pieceUnder(group, beside, new Plane(), false)).toEqual({ part: "board", index: 0 })

  lightPiece(group, "peg")
  const lit = (mesh: Mesh) => (mesh.material as MeshStandardMaterial).emissive.getHex() !== 0
  expect(named(group, "peg").every(lit)).toBe(true)
  expect(named(group, "board").some(lit)).toBe(false)
  lightPiece(group, null)
  expect(group.children.some((c) => lit(c as Mesh))).toBe(false)
})

it("finds what is behind a hidden piece, and draws it again when nothing is hidden", () => {
  const group = chart()
  const ray = new Raycaster(new Vector3(0, 0, 100), new Vector3(0, 0, -1))
  hidePieces(group, [2])
  expect(named(group, "peg").some((mesh) => mesh.visible)).toBe(false)
  expect(pieceUnder(group, ray, new Plane(), false)).toEqual({ part: "token", index: 1 })
  hidePieces(group, [])
  expect(pieceUnder(group, ray, new Plane(), false)).toEqual({ part: "peg", index: 2 })
})

it("has no part under a ray over a piece nothing placed", () => {
  const group = set([["part@@0", [10, 10, 10], [0, 0, 0]]])
  expect(pieceUnder(group, new Raycaster(new Vector3(0, 0, 100), new Vector3(0, 0, -1)), new Plane(), false)).toBeNull()
})

it("draws a plate of copies where each one was laid, sharing one mesh and one outline", () => {
  const source = new Group()
  const geometry = new BoxGeometry(10, 4, 2)
  for (const [i, x] of [-40, 30].entries()) {
    const copy = new Mesh(geometry)
    // The loader numbers a name it has already seen and keeps the real one here.
    copy.name = i ? "part_1" : "part"
    copy.userData.name = "part"
    copy.position.set(x, 20, 0)
    copy.rotation.z = i ? Math.PI / 2 : 0
    source.add(copy)
  }
  const group = buildPartGroup(source, new Plane(new Vector3(0, 0, -1), 1e6), palette)
  const [first, second] = group.children as Mesh[]
  expect([first.name, second.name]).toEqual(["part", "part"])
  expect((first.children[0] as Mesh).geometry).toBe((second.children[0] as Mesh).geometry)
  plateGroup(group, true)
  group.updateMatrixWorld(true)
  const turned = extent(second)
  expect([turned.min.x, turned.max.x]).toEqual([expect.closeTo(28), expect.closeTo(32)])
  expect(extent(first).min.x).toBeCloseTo(-45)
  expect(extent(first).min.z).toBeCloseTo(0)
})

const colors = (group: Group) => group.children.map((mesh) => (bodyColor(mesh) === undefined ? null : bodyColor(mesh)))

it("gives each different piece its own color, and copies of one part the same", () => {
  const box: [number, number, number] = [4, 4, 4]
  const group = set([
    ["part@sun@0", box, [0, 0, 0]],
    ["part@ring@1", box, [9, 0, 0]],
    ["part@planet@2", box, [18, 0, 0]],
    ["part@planet@3", box, [27, 0, 0]],
    ["context", box, [36, 0, 0]],
    ["hardware-steel", box, [45, 0, 0]],
  ])
  expect(colors(group)).toEqual([BODIES[0], BODIES[1], BODIES[2], BODIES[2], null, null])
})

it("takes turns where every piece is a copy, and colors a print-in-place part by its bodies", () => {
  const box: [number, number, number] = [4, 4, 4]
  expect(colors(set([["part@link@0", box, [0, 0, 0]], ["part@link@1", box, [9, 0, 0]], ["part@link@2", box, [18, 0, 0]]]))).toEqual([BODIES[0], BODIES[1], BODIES[0]])
  expect(colors(set([["body-0-0", box, [0, 0, 0]], ["body-1-1", box, [9, 0, 0]], ["body-2-0", box, [18, 0, 0]]]))).toEqual([BODIES[0], BODIES[1], BODIES[0]])
})

it("leaves a set alone once somebody chose a color in it", () => {
  // The token is red on purpose, so nothing else may look as if it was chosen too.
  expect(colors(chart())).toEqual([palette.part, 0xff0000, palette.part, palette.text])
})

it("shows a chosen color as it was chosen, with nothing taken off for the light", () => {
  const [mesh] = set([["color-2e7d6b-0", [4, 4, 4], [0, 0, 0]]]).children as Mesh[]
  expect((mesh.material as MeshStandardMaterial).color.getHexString()).toBe("2e7d6b")
})

it("makes only the part see-through, and solid again as it was", () => {
  const group = set([["part", [4, 4, 4], [0, 0, 0]], ["context", [4, 4, 4], [9, 0, 0]]])
  const [part, held] = (group.children as Mesh[]).map((mesh) => mesh.material as MeshStandardMaterial)
  const before = held.opacity
  seeThrough(group, true)
  expect(part.transparent).toBe(true)
  expect(part.opacity).toBeLessThan(0.3)
  expect(part.depthWrite).toBe(false)
  expect(held.opacity).toBe(before)
  seeThrough(group, false)
  expect([part.transparent, part.opacity, part.depthWrite]).toEqual([false, 1, true])
})

it("outlines a body darker than it is, and only a near-black one lighter", () => {
  const light = (hex: number) => { const { r, g, b } = new Color(hex); return r + g + b }
  const edge = (hex: number) => { const { r, g, b } = edgeOf(hex); return r + g + b }
  for (const hex of [...BODIES, 0x2e7d6b, palette.brass, palette.steel]) expect(edge(hex)).toBeLessThan(light(hex))
  for (const hex of [0x1a1a1a, 0x000000]) expect(edge(hex)).toBeGreaterThan(light(hex))
})

const slide = (...pieces: number[]): MotionTrack => ({
  name: "press", at: 0, pieces, positions: [0, 4], states: ["clear", "clear"],
  matrices: pieces.map(() => [0, -4].map((z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, z])),
})

it("moves a stand-in with the piece it goes with, and never counts it as one", () => {
  const group = set([["part@base@0", [40, 40, 4], [0, 0, 0]], ["part@star@1", [20, 20, 4], [0, 0, 20]], ["context", [90, 90, 2], [0, 0, -9]], ["context@@2", [4, 4, 9], [0, 0, 12]]])
  const [base, star, desk, stem] = group.children
  const track = slide(2, 1)
  pose(group, { track, tracks: [track], frame: 1, seek: () => {} })
  expect([base, star, desk, stem].map((mesh) => mesh.position.z)).toEqual([0, -4, 0, -4])
  pose(group)
  expect(stem.position.z).toBe(0)
  // Scenery all the same: no piece to pull apart, hide or name.
  expect(stem.name).toBe("context")
  expect(piecesOf(group).map((piece) => piece.index)).toEqual([0, 1])
  explodePieces(group, 1)
  expect(stem.position.length()).toBe(0)
  hidePieces(group, [2])
  expect(stem.visible).toBe(true)
})

it("puts the handle on a piece, and on a stand-in only when nothing else moves", () => {
  const group = set([["part@star@0", [20, 20, 4], [0, 0, 20]], ["context@@1", [4, 4, 9], [0, 0, 12]]])
  expect(handlePath(slide(1, 0), group).meshes).toEqual([group.children[0]])
  expect(handlePath(slide(1), group).meshes).toEqual([group.children[1]])
})

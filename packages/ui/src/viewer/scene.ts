import {
  AlwaysStencilFunc,
  BackSide,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DecrementWrapStencilOp,
  DirectionalLight,
  DoubleSide,
  GreaterDepth,
  EdgesGeometry,
  FrontSide,
  Group,
  HemisphereLight,
  IncrementWrapStencilOp,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NotEqualStencilFunc,
  PlaneGeometry,
  ReplaceStencilOp,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three"
import type { Light, Material, Object3D, PerspectiveCamera, Plane, Raycaster } from "three"
import { Frustum } from "three"
import type { OrbitControls } from "three/addons/controls/OrbitControls.js"
import type { Severity } from "../types"
import { isDark } from "../theme"

// The light palette, decided in PROGRESS.md Phase 7. The part wears the brand accent, as
// the design draws it: --color-accent for the material, --color-part-edge for the outline.
// The lit faces then land on the design's own three tones, top #ff7050, front #f0421f,
// side #c42d12, which is what createLights() is tuned for.
export const palette = {
  stage: 0xe5f0fb,
  part: 0xff5230,
  // Scenery stays neutral, and its albedo is pre-darkened because the key is bright enough
  // to clip the part's red: 0x78818d lit from above reads as the grey-blue token, 0xaab6c6.
  context: 0x78818d,
  // Text is the second filament. Off-white, pre-darkened like the rest so the key does
  // not clip it to paper, with a grey outline because the red one reads as a smudge.
  text: 0xd9dde4,
  textEdge: 0x8b95a6,
  edge: 0xa32409,
  gridMinor: 0xcfe0f1,
  gridMajor: 0xbcd2e8,
  gridBorder: 0x9fb6cd,
  accent: 0xff5230,
  fail: 0xcf1228,
  warn: 0xe08700,
  // Amber and violet are lit by the same key, so both are pre-darkened the same way.
  ghost: 0x835b2a,
  cap: 0x6d659c,
  // Every other piece of a part cut to fit the bed: the accent's darker neighbour, so the
  // cuts read without any piece looking like a second filament.
  pieceAlt: 0x8f2a12,
  // An edge polish left sharp: the one cool color on the stage, so it reads against the
  // red part, the amber and red findings, and both stage grounds.
  sharp: 0x4da3ff,
  // Hardware is metal, pre-darkened like the rest: brass inserts and dark steel screws,
  // and an O-ring's black rubber. A bulb is warm glass, drawn see-through.
  brass: 0x9a6f22,
  steel: 0x3f444c,
  rubber: 0x1c1d21,
  bulb: 0xf0bd55,
} as const

export type Palette = typeof palette

// The stage and the bed follow the theme; the part, its lights and the marks do not, so
// a part looks the same printed colour in either. Dark mirrors --color-stage in tokens.css.
export const stageColors = () =>
  isDark()
    ? { stage: 0x0e1218, gridMinor: 0x1a212b, gridMajor: 0x252e3b, gridBorder: 0x3a4657 }
    : { stage: palette.stage, gridMinor: palette.gridMinor, gridMajor: palette.gridMajor, gridBorder: palette.gridBorder }

const GLOW_OPACITY: Record<Severity, number> = { fail: 0.4, warn: 0.38 }
export const HIGHLIGHT_OPACITY = 0.62

// 25 degrees keeps tessellated curves clean while every modeled corner qualifies (v1:840-846).
const EDGE_ANGLE = 25

const severityColor = (severity: Severity, pal: Palette) => (severity === "fail" ? pal.fail : pal.warn)

/**
 * One bright key, a little ambient. The key is steep and strong on purpose: the part's own
 * color is the accent, and only an exposure that clips its red lifts the top face to the
 * design's #ff7050 while the side falls to #c42d12. The hemisphere is moved to Z, which is
 * up in this scene, so that gradient runs top to bottom rather than front to back.
 */
export function createLights(): Light[] {
  const key = new DirectionalLight(0xffffff, 6)
  key.position.set(0.4, -0.9, 2.9)
  const sky = new HemisphereLight(0xffffff, palette.gridMajor, 1)
  sky.position.set(0, 0, 1)
  return [sky, key]
}

const segments = (points: number[], material: LineBasicMaterial) => {
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3))
  return new LineSegments(geometry, material)
}

/**
 * The build plate at the printer's bed size. A bed is a rectangle, which is why this is not
 * a GridHelper (v1:744-768). `pitch` is the minor spacing in mm, every fifth line heavier,
 * so a gridfinity plate is the same call with 42.
 */
export function plate([w, d]: [number, number], pitch = 10): Group {
  const hw = w / 2
  const hd = d / 2
  const step = pitch > 0 ? pitch : 10
  const heavy = step * 5
  const minor: number[] = []
  const major: number[] = []
  for (let x = step; x < hw; x += step) {
    const into = x % heavy === 0 ? major : minor
    into.push(x, -hd, 0, x, hd, 0, -x, -hd, 0, -x, hd, 0)
  }
  for (let y = step; y < hd; y += step) {
    const into = y % heavy === 0 ? major : minor
    into.push(-hw, y, 0, hw, y, 0, -hw, -y, 0, hw, -y, 0)
  }
  const cross = [0, -hd, 0, 0, hd, 0, -hw, 0, 0, hw, 0, 0] // where a part lands
  const border = [
    -hw, -hd, 0, hw, -hd, 0, hw, -hd, 0, hw, hd, 0,
    hw, hd, 0, -hw, hd, 0, -hw, hd, 0, -hw, -hd, 0,
  ]
  const colors = stageColors()
  const group = new Group()
  group.add(
    segments(minor, new LineBasicMaterial({ color: colors.gridMinor })),
    segments(major, new LineBasicMaterial({ color: colors.gridMajor })),
    segments(border, new LineBasicMaterial({ color: colors.gridBorder })),
    segments(cross, new LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.35 }))
  )
  return group
}

/** Areas of the bed the printer uses itself, [x0, y0, x1, y1] from its middle, as flat shade under the grid. */
export function keptClear(areas: [number, number, number, number][]): Group {
  const group = new Group()
  const material = new MeshBasicMaterial({ color: stageColors().gridBorder, transparent: true, opacity: 0.45, depthWrite: false })
  for (const [x0, y0, x1, y1] of areas) {
    const area = new Mesh(new PlaneGeometry(x1 - x0, y1 - y0), material)
    area.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.05)
    group.add(area)
  }
  return group
}

/** The purge line is one first-layer bead wide, the way a printer actually lays it. */
export const PURGE_WIDTH = 1.2

/**
 * The bead a printer wipes along the front of the bed before it starts. Unit length in X so
 * the caller scales it in mm, and parked a bead in from the border so it reads as on the plate
 * rather than as part of the frame.
 */
export function purgeBead(d: number): Mesh {
  const bead = new Mesh(
    new BoxGeometry(1, PURGE_WIDTH, PURGE_WIDTH),
    new MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.9 })
  )
  bead.position.set(0, -d / 2 + PURGE_WIDTH * 2, PURGE_WIDTH / 2)
  return bead
}

const spanOf = (box: Box3) => {
  const size = box.getSize(new Vector3())
  return Math.max(size.x, size.y, size.z) || 10
}

/** How much of the free stage a part fills when it is framed, across and up. */
const FILL = [0.8, 0.64] as const

/** The whole box in view from the iso direction, as near as leaves room around it for tags and tools. */
export function frameCamera(camera: PerspectiveCamera, controls: OrbitControls, box: Box3): void {
  const mid = box.getCenter(new Vector3())
  const span = spanOf(box)
  camera.up.set(0, 0, 1)
  camera.position.copy(mid).add(new Vector3(0.7, -0.75, 0.6)) // v1's VIEWS.iso
  camera.lookAt(mid)
  camera.updateMatrixWorld()
  const tall = Math.tan(((camera.fov * Math.PI) / 180) / 2)
  const across = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
  const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
  const back = new Vector3().setFromMatrixColumn(camera.matrixWorld, 2)
  let dist = span / 2
  const corner = new Vector3()
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(mid)
    const near = corner.dot(back)
    dist = Math.max(
      dist,
      near + Math.abs(corner.dot(across)) / (tall * camera.aspect * FILL[0]),
      near + Math.abs(corner.dot(up)) / (tall * FILL[1])
    )
  }
  camera.position.copy(mid).addScaledVector(back, dist)
  controls.target.copy(mid)
  camera.near = span / 100
  camera.far = span * 100
  camera.updateProjectionMatrix()
  controls.update()
}

/** The whole bed from nearly overhead, which is how a plate of copies is read. */
export function frameBed(camera: PerspectiveCamera, controls: OrbitControls, bed: [number, number]): void {
  const across = Math.max(bed[1], bed[0] / camera.aspect)
  const dist = (across / 2 / Math.tan((camera.fov * Math.PI) / 360)) * 1.3
  camera.up.set(0, 0, 1)
  camera.position.set(0, -dist * 0.06, dist)
  controls.target.set(0, 0, 0)
  camera.near = dist / 100
  camera.far = dist * 100
  camera.updateProjectionMatrix()
  controls.update()
}

/**
 * True when this viewpoint can plausibly see the part: camera outside the solid, target
 * near it, distance in a sane band. A camera can go stale when the part changes shape
 * under it, and keeping one that fails this paints a blank canvas (v1:1738-1747).
 */
export function saneCamera(position: Vector3, target: Vector3, box: Box3): boolean {
  const span = spanOf(box)
  const dist = position.distanceTo(target)
  return (
    !box.containsPoint(position) &&
    box.clone().expandByScalar(span * 2).containsPoint(target) &&
    dist > span / 100 &&
    dist < span * 50
  )
}

/** sane() is a distance argument, not a visibility one, so the part must also be in frame (v1:1765-1770). */
export function cameraSeesBox(camera: PerspectiveCamera, box: Box3): boolean {
  camera.updateMatrixWorld()
  const frustum = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  )
  return frustum.intersectsBox(box)
}

// A body the part gave its own color is a `color-<rrggbb>-<i>` node (builder.to_glb).
const COLOR_NODE = /^color-([0-9a-f]{6})-/
// A piece of a part cut to fit the bed is `piece-<i>-<tint>`, tint 0 or 1 by checkerboard.
const PIECE_NODE = /^piece-\d+-1$/

// The inserts and screws fasten() placed (builder.to_glb): drawn, never printed.
const HARDWARE_NODE = /^hardware-(brass|steel|rubber|bulb)$/

/** True for a node that is drawn but never printed: scenery, and the part's hardware. */
export const isHardware = (name: string) => HARDWARE_NODE.test(name)
export const notPrinted = (name: string) => name === "context" || isHardware(name)

/** The color a node's name carries, or null for the part's own and the text's. */
export function chosenColor(name: string): number | null {
  const found = COLOR_NODE.exec(name)
  return found ? parseInt(found[1], 16) : null
}

// The key is bright enough to clip a chosen color's top face to white, which is what the
// accent wants and a picked filament does not: scaled down, the lit faces land near the
// swatch the person picked.
const CHOSEN_EXPOSURE = 0.4

// The outline in the body's own color, darker, the way the part's red edge is.
const edgeOf = (hex: number) => {
  const r = (hex >> 16) & 255
  const g = (hex >> 8) & 255
  const b = hex & 255
  return (Math.round(r * 0.5) << 16) | (Math.round(g * 0.5) << 8) | Math.round(b * 0.5)
}

/** One Mesh per isMesh node, each with its own material, the clip plane and an edge overlay (v1:1908-1928). */
export function buildPartGroup(gltfScene: Object3D, plane: Plane, pal: Palette): Group {
  const found: Mesh[] = []
  gltfScene.traverse((o) => {
    if ((o as Mesh).isMesh) found.push(o as Mesh)
  })
  const group = new Group()
  // A plate of copies draws one mesh many times, so its outline is worked out once.
  const outlines = new Map<BufferGeometry, EdgesGeometry>()
  for (const src of found) {
    const geometry = src.geometry
    if (!geometry.attributes.normal) geometry.computeVertexNormals() // never render unlit
    const material = new MeshStandardMaterial({
      color: pal.part,
      // Flat and matte: printed plastic, no specular sheen over the accent.
      metalness: 0,
      roughness: 0.85,
      // Pushed back a hair so the edge overlay draws without z-fighting the surface.
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      clippingPlanes: [plane],
    })
    // The builder tints bridge surfaces via vertex colors, multipliers over the material color.
    if (geometry.attributes.color) material.vertexColors = true
    const mesh = new Mesh(geometry, material)
    for (const m of ([] as Material[]).concat(src.material)) m.dispose() // the GLB's own, never drawn
    // An assembly's piece names its part and its place after the paint: text@sign@2.
    // The loader numbers a name it has seen before, and a copy's paint is in its name.
    const [paint, piece, at] = (src.userData.name || src.name || src.parent?.name || "").split("@")
    mesh.name = paint
    src.updateWorldMatrix(true, false)
    mesh.applyMatrix4(src.matrixWorld)
    if (at !== undefined) mesh.userData.piece = { part: piece, index: Number(at) }
    if (isHardware(mesh.name)) {
      const bulb = mesh.name === "hardware-bulb"
      const metal = mesh.name === "hardware-brass" ? pal.brass : mesh.name === "hardware-rubber" ? pal.rubber : bulb ? pal.bulb : pal.steel
      material.color.setHex(metal)
      material.roughness = mesh.name === "hardware-rubber" ? 0.8 : 0.45
      // A bulb is a ghost: the shade's gap to it is what matters, so the shade stays readable through it.
      if (bulb) {
        material.transparent = true
        material.opacity = 0.45
        material.depthWrite = false
        // Lit from inside, so it reads as a bulb rather than a brown blob on the dark stage.
        material.emissive.setHex(pal.bulb)
        material.emissiveIntensity = 0.4
      }
      mesh.add(
        new LineSegments(
          new EdgesGeometry(geometry, EDGE_ANGLE),
          new LineBasicMaterial({ color: edgeOf(metal), transparent: true, opacity: EDGE_OPACITY, clippingPlanes: [plane] })
        )
      )
      // Most hardware sits inside the part. This second pass draws only where the part
      // hides it, faintly, so a screw reads as a screw through the plastic around it.
      const through = new Mesh(
        geometry,
        new MeshBasicMaterial({ color: metal, transparent: true, opacity: 0.35, depthFunc: GreaterDepth, depthWrite: false, clippingPlanes: [plane] })
      )
      through.renderOrder = 2
      mesh.add(through)
    } else if (mesh.name === "context") {
      // Obstacles are scenery: the machine a part mounts to, the wall behind it. Grey-blue,
      // never the accent, because only the part being made is the part.
      material.color.setHex(pal.context)
      material.transparent = true
      material.opacity = 0.3
    } else {
      const own = chosenColor(mesh.name)
      if (mesh.name === "text") material.color.setHex(pal.text)
      if (PIECE_NODE.test(mesh.name)) material.color.setHex(pal.pieceAlt)
      if (own !== null) material.color.setHex(own).multiplyScalar(CHOSEN_EXPOSURE)
      // A sculpted surface's creases are texture: outlined, they read as scratches.
      if (src.userData.sculpted) {
        group.add(mesh)
        continue
      }
      if (!outlines.has(geometry)) outlines.set(geometry, new EdgesGeometry(geometry, EDGE_ANGLE))
      const outline = new LineSegments(
        outlines.get(geometry)!,
        new LineBasicMaterial({
          color: own !== null ? edgeOf(own) : mesh.name === "text" ? pal.textEdge : pal.edge,
          transparent: true,
          opacity: EDGE_OPACITY,
          clippingPlanes: [plane],
        })
      )
      mesh.add(outline)
    }
    group.add(mesh)
  }
  return group
}

/** An assembly's pieces: the meshes whose node named a piece (see buildPartGroup). */
const pieceMeshes = (group: Object3D): Mesh[] =>
  group.children.filter((c) => (c as Mesh).isMesh && c.userData.piece) as Mesh[]

/** One piece of an assembly: the part it is, and its own number in the set. */
export interface Piece {
  part: string
  index: number
}

/** What is on screen piece by piece: none for a part, or for an assembly built before pieces had names. */
export function piecesOf(group: Object3D): Piece[] {
  const found = new Map<number, Piece>()
  for (const { userData } of pieceMeshes(group)) found.set(userData.piece.index, { part: userData.piece.part, index: userData.piece.index })
  return [...found.values()].sort((a, b) => a.index - b.index)
}

/** Draw every piece but these. */
export function hidePieces(group: Object3D, hidden: readonly number[]): void {
  for (const mesh of pieceMeshes(group)) mesh.visible = !hidden.includes(mesh.userData.piece.index)
}

/** The meshes that are drawn as this piece. */
export const meshesOf = (group: Object3D, index: number): Mesh[] =>
  pieceMeshes(group).filter((mesh) => mesh.visible && mesh.userData.piece.index === index)

// Pulled apart, each piece lifts clear of what it overlaps below it, plus a gap that
// grows with the assembly, so a peg rises off its token and a drawer out of its box. Across,
// the pieces only need a little room. Nothing sinks, so the lowest piece stays on the bed.
const GAP = 0.06
const SPREAD = 0.25
// Two footprints that only touch are side by side, not one over the other.
const TOUCH = 1e-3

interface Extent {
  /** Along across-one, across-two and up: the piece's box in the part's own mm. */
  lo: [number, number, number]
  hi: [number, number, number]
}

/** Each piece's extent in a frame whose third axis is the part's up. */
function extents(meshes: Mesh[], axes: Vector3[]): Map<number, Extent> {
  const out = new Map<number, Extent>()
  const corner = new Vector3()
  for (const mesh of meshes) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    const { min, max } = mesh.geometry.boundingBox!
    const index = mesh.userData.piece.index as number
    const e = out.get(index) ?? { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] }
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)
      axes.forEach((axis, k) => {
        const d = corner.dot(axis)
        e.lo[k] = Math.min(e.lo[k], d)
        e.hi[k] = Math.max(e.hi[k], d)
      })
    }
    out.set(index, e)
  }
  return out
}

const overlaps = (a: Extent, b: Extent) =>
  a.lo[0] < b.hi[0] - TOUCH && b.lo[0] < a.hi[0] - TOUCH && a.lo[1] < b.hi[1] - TOUCH && b.lo[1] < a.hi[1] - TOUCH
const footprint = (e: Extent) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1])

/** Each piece moved apart from the rest by `amount`, 0 to 1; 0 puts them back. */
export function explodePieces(group: Object3D, amount: number, up: [number, number, number] = [0, 0, 1]): void {
  const meshes = pieceMeshes(group)
  const axis = new Vector3(...up).normalize()
  const one = new Vector3().crossVectors(axis, Math.abs(axis.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0)).normalize()
  const axes = [one, new Vector3().crossVectors(axis, one), axis]
  const pieces = extents(meshes, axes)
  const all = [...pieces.values()]
  const lo = [0, 1, 2].map((k) => Math.min(...all.map((e) => e.lo[k])))
  const hi = [0, 1, 2].map((k) => Math.max(...all.map((e) => e.hi[k])))
  const gap = GAP * Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2])
  // From the bottom up, and where two start level the bigger first: what is smaller sits
  // in or on it, so it is the one that lifts.
  const order = [...pieces].sort(
    ([i, a], [j, b]) => a.lo[2] - b.lo[2] || footprint(b) - footprint(a) || i - j
  )
  const lift = new Map<number, number>()
  for (const [index, piece] of order) {
    let by = 0
    for (const [below, rise] of lift) {
      const under = pieces.get(below)!
      if (overlaps(piece, under)) by = Math.max(by, under.hi[2] + rise + gap - piece.lo[2])
    }
    lift.set(index, by)
  }
  const middle = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]
  for (const mesh of meshes) {
    const index = mesh.userData.piece.index as number
    const piece = pieces.get(index)!
    const across = [0, 1].map((k) => ((piece.lo[k] + piece.hi[k]) / 2 - middle[k]) * SPREAD)
    mesh.position
      .copy(axes[0])
      .multiplyScalar(across[0])
      .addScaledVector(axes[1], across[1])
      .addScaledVector(axis, lift.get(index)!)
      .multiplyScalar(amount)
  }
  group.updateMatrixWorld(true)
}

/** The piece a ray first meets, or null over nothing, scenery, or a piece no part placed. */
export function pieceUnder(group: Object3D, ray: Raycaster, plane: Plane, cutting: boolean): Piece | null {
  const hit = ray
    .intersectObjects(printed(group as Group).filter((mesh) => mesh.visible), false)
    .find((i) => !cutting || plane.distanceToPoint(i.point) >= 0)
  const piece = hit?.object.userData.piece as Piece | undefined
  return piece?.part ? piece : null
}

// Lifted toward white, so the part's own color still says what it is, and outlined solid.
const LIT = 0x555555
const EDGE_OPACITY = 0.35
const LIT_EDGE_OPACITY = 1

/** Light every piece of `part`, the ones a change to it would change, and only those. */
export function lightPiece(group: Object3D, part: string | null): void {
  for (const mesh of pieceMeshes(group)) {
    const on = !!part && mesh.userData.piece.part === part
    ;(mesh.material as MeshStandardMaterial).emissive.setHex(on ? LIT : 0)
    for (const edge of mesh.children) ((edge as LineSegments).material as LineBasicMaterial).opacity = on ? LIT_EDGE_OPACITY : EDGE_OPACITY
  }
}

const printed = (group: Group) => group.children.filter((c) => (c as Mesh).isMesh && !notPrinted(c.name) && c.name !== "target")

/**
 * A part sits on the plate, centered, the way a slicer plates it. Where its own origin
 * falls is a modeling datum and nothing to do with printing (v1:1950-1960). Returns the
 * bounds in the plated position, the box every frame, cut and pin is measured against.
 */
export function plateGroup(group: Group, placed = false): Box3 {
  group.position.set(0, 0, 0)
  group.updateMatrixWorld(true)
  const all = new Box3()
  for (const child of group.children) if (child.name !== "target") all.expandByObject(child)
  const floor = new Box3()
  for (const child of printed(group)) floor.expandByObject(child)
  if (floor.isEmpty()) floor.copy(all)
  const at = floor.getCenter(new Vector3())
  // Measured in world space, where the bed is, but stored in the parent's frame: the root
  // is rotated when the part's own up is not Z, and a world shift written as a local one
  // would be rotated a second time on its way back out.
  // Copies already laid out on the bed stay where they are on it.
  const shift = new Vector3(placed ? 0 : -at.x, placed ? 0 : -at.y, -floor.min.z)
  const parentQuaternion = group.parent ? group.parent.getWorldQuaternion(new Quaternion()) : new Quaternion()
  group.position.copy(shift).applyQuaternion(parentQuaternion.invert())
  group.updateMatrixWorld(true)
  return all.translate(shift)
}

/** The bounds the section slider spans: the printed children only, in world space (v1:1063-1066). */
export function printedBox(group: Group): Box3 {
  const box = new Box3()
  for (const child of printed(group)) box.expandByObject(child)
  return box
}

const stencilBase = {
  depthWrite: false,
  depthTest: false,
  colorWrite: false,
  stencilWrite: true,
  stencilFunc: AlwaysStencilFunc,
}

/** Back writers increment, front writers decrement; both share the child's world matrix so a posed joint drags them (v1:1044-1060). */
export function stencilWriters(child: Mesh, plane: Plane): Mesh[] {
  const back = new MeshBasicMaterial({
    ...stencilBase,
    clippingPlanes: [plane],
    side: BackSide,
    stencilFail: IncrementWrapStencilOp,
    stencilZFail: IncrementWrapStencilOp,
    stencilZPass: IncrementWrapStencilOp,
  })
  const front = new MeshBasicMaterial({
    ...stencilBase,
    clippingPlanes: [plane],
    side: FrontSide,
    stencilFail: DecrementWrapStencilOp,
    stencilZFail: DecrementWrapStencilOp,
    stencilZPass: DecrementWrapStencilOp,
  })
  return [back, front].map((material) => {
    const writer = new Mesh(child.geometry, material)
    writer.matrixAutoUpdate = false
    writer.matrix = child.matrixWorld
    writer.renderOrder = 1
    return writer
  })
}

/** The cut is painted only where the stencil says material passes the plane (v1:1013-1034). */
export function capMesh(): Mesh {
  const mesh = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshStandardMaterial({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: palette.cap,
      metalness: 0,
      roughness: 0.85,
      side: DoubleSide,
      stencilWrite: true,
      stencilRef: 0,
      stencilFunc: NotEqualStencilFunc,
      stencilFail: ReplaceStencilOp,
      stencilZFail: ReplaceStencilOp,
      stencilZPass: ReplaceStencilOp,
    })
  )
  mesh.renderOrder = 1.1
  mesh.visible = false
  mesh.onAfterRender = (r) => r.clearStencil()
  return mesh
}

/** Places the cap over the cut: the part's center projected onto the plane, not coplanarPoint (v1:1084-1090). */
export function placeCap(cap: Mesh, plane: Plane, box: Box3): void {
  const span = box.getSize(new Vector3()).length()
  cap.scale.set(span, span, 1)
  plane.projectPoint(box.getCenter(new Vector3()), cap.position)
  cap.lookAt(cap.position.x - plane.normal.x, cap.position.y - plane.normal.y, cap.position.z - plane.normal.z)
}

/**
 * The face a rule fired on, painted onto the solid. Depth-tested, unlike the pins: a glow
 * seen through a wall would accuse the wrong face (v1:1000-1010).
 */
export function glowMesh(face: number[], severity: Severity, plane: Plane, pal: Palette): Mesh {
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(face), 3))
  const material = new MeshBasicMaterial({
    color: severityColor(severity, pal),
    transparent: true,
    opacity: GLOW_OPACITY[severity],
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: false,
    clippingPlanes: [plane],
  })
  return new Mesh(geometry, material)
}

/** The outline that says which finding is the emphasized one. */
export function glowOutline(face: number[], plane: Plane, pal: Palette): LineSegments {
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(face), 3))
  const outline = new LineSegments(
    new EdgesGeometry(geometry, 1),
    new LineBasicMaterial({ color: pal.accent, depthTest: false, clippingPlanes: [plane] })
  )
  outline.renderOrder = 998
  geometry.dispose()
  return outline
}

/**
 * An edge polish() could not chamfer: its path, solid where it can be seen and faint
 * where the part hides it, and a dot at its midpoint, the point inspect reports.
 * The hidden pass draws through the solid like a pin, so an edge on the far side is
 * still on screen without passing for one on the near side.
 */
export function sharpEdgeMark(line: number[], at: [number, number, number], scale: number, plane: Plane, pal: Palette): Group {
  const segments: number[] = []
  for (let i = 0; i + 5 < line.length; i += 3) segments.push(...line.slice(i, i + 6))
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(segments), 3))
  const mark = new Group()
  const seen = new LineSegments(geometry, new LineBasicMaterial({ color: pal.sharp, clippingPlanes: [plane] }))
  const hidden = new LineSegments(
    geometry,
    new LineBasicMaterial({ color: pal.sharp, transparent: true, opacity: 0.35, depthTest: false, depthWrite: false, clippingPlanes: [plane] })
  )
  hidden.renderOrder = 997
  const dot = new Mesh(new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ color: pal.sharp, depthTest: false, depthWrite: false }))
  dot.position.set(at[0], at[1], at[2])
  dot.scale.setScalar(scale * 0.8)
  dot.renderOrder = 999
  mark.add(seen, hidden, dot)
  return mark
}

/**
 * A point-to-point ruler drawn in the part's own mm: endpoint dots, and a line
 * between them once both spots are placed. Drawn through the solid like pins so
 * measurements across walls or cavities stay legible from any angle.
 */
export function measureMark(
  points: readonly [number, number, number][],
  scale: number,
  plane: Plane,
  pal: Palette
): Group {
  const mark = new Group()
  if (points.length === 0) return mark
  const dotGeom = new SphereGeometry(1, 12, 8)
  // Cool blue reads cleanly against the red-orange part on both light and dark stage grounds.
  const dotMat = new MeshBasicMaterial({ color: pal.sharp, depthTest: false, depthWrite: false, clippingPlanes: [plane] })
  for (const pt of points) {
    const dot = new Mesh(dotGeom, dotMat)
    dot.position.set(pt[0], pt[1], pt[2])
    dot.scale.setScalar(scale * 0.85)
    dot.renderOrder = 999
    mark.add(dot)
  }
  if (points.length >= 2) {
    const [a, b] = points
    const geometry = new BufferGeometry()
    geometry.setAttribute("position", new BufferAttribute(new Float32Array([...a, ...b]), 3))
    const line = new LineSegments(
      geometry,
      new LineBasicMaterial({ color: pal.sharp, depthTest: false, depthWrite: false, clippingPlanes: [plane] })
    )
    line.renderOrder = 998
    mark.add(line)
  }
  return mark
}

/**
 * Pins draw through the solid on purpose: a rule reports a point on a face, so the pin
 * sits half inside the material and a marker you cannot see is worse than none (v1:798-808).
 */
export function pinMesh(where: [number, number, number], severity: Severity, scale: number, pal: Palette): Mesh {
  const material = new MeshBasicMaterial({ color: severityColor(severity, pal), depthTest: false, depthWrite: false })
  const pin = new Mesh(new SphereGeometry(1, 12, 8), material)
  pin.position.set(where[0], where[1], where[2])
  pin.scale.setScalar(scale)
  pin.renderOrder = 999 // per mesh, not on the group: a Group's renderOrder does not reach children
  return pin
}

const disposeMaterial = (material: Mesh["material"]) => {
  for (const m of Array.isArray(material) ? material : [material]) m.dispose()
}

/** The ghost's geometry is not ours to drop, so a child named `target` is skipped (v1:1904). */
export function disposeGroup(group: Object3D): void {
  group.traverse((o) => {
    const drawable = o as Mesh
    if (!drawable.geometry || o.name === "target") return
    drawable.geometry.dispose()
    disposeMaterial(drawable.material)
  })
}

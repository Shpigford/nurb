import {
  AlwaysStencilFunc,
  BackSide,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DecrementWrapStencilOp,
  DoubleSide,
  GreaterDepth,
  EdgesGeometry,
  Float32BufferAttribute,
  FrontSide,
  Group,
  IncrementWrapStencilOp,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  SphereGeometry,
  Vector3,
} from "three"
import type { Material, Object3D, PerspectiveCamera, Plane, Raycaster } from "three"
import { Frustum } from "three"
import { bodyTints, surfaceOf } from "./tints"
import { seenFrom } from "./facing"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"
import type { OrbitControls } from "three/addons/controls/OrbitControls.js"
import type { Severity } from "../types"
import { edgesOf } from "./edges"
import { EdgeGeometry, EdgeMaterial } from "./lines"
import { raycastInChunks } from "./raycast"
import { isDark } from "../theme"

// The light palette. A material here is the color it is seen in: the light in light.ts is set
// so a face that looks up shows it unchanged. The part wears the brand accent.
export const palette = {
  stage: 0xe5f0fb,
  part: 0xff5230,
  // What the part is shown with: a sage no part wears, so it never reads as something to print.
  context: 0xa8b2c0,
  // Text is the second filament.
  text: 0xf4f5f7,
  gridMinor: 0xcfe0f1,
  gridMajor: 0xbcd2e8,
  gridBorder: 0x9fb6cd,
  accent: 0xff5230,
  fail: 0xcf1228,
  warn: 0xe08700,
  // A reference mesh laid over the part.
  ghost: 0xb98542,
  // Every other piece of a part cut to fit the bed: the accent's darker neighbour, so the
  // cuts read without any piece looking like a second filament.
  pieceAlt: 0xb93a1e,
  // An edge polish left sharp: the one cool color on the stage, so it reads against the
  // red part, the amber and red findings, and both stage grounds.
  sharp: 0x4da3ff,
  // Hardware is metal: brass inserts and dark steel screws, and an O-ring's black rubber.
  // A bulb is warm glass, drawn see-through.
  brass: 0xb5893b,
  steel: 0x5b606a,
  rubber: 0x28282c,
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
    segments(minor, new LineBasicMaterial({ color: colors.gridMinor, toneMapped: false })),
    segments(major, new LineBasicMaterial({ color: colors.gridMajor, toneMapped: false })),
    segments(border, new LineBasicMaterial({ color: colors.gridBorder, toneMapped: false })),
    segments(cross, new LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.35, toneMapped: false }))
  )
  return group
}

/**
 * The floor under something no printer makes: the same grid without a bed's edge or middle, which
 * runs well past `reach`, the farthest corner of what stands on it, and fades out. The squares grow with it.
 */
export function floor(reach: number, pitch = 10): Group {
  const from = reach * 1.2 + pitch * 2
  const to = Math.max(reach * 2.6, from + pitch * 8)
  const step = pitch * ([1, 2.5, 5, 10, 25, 50, 100].find((times) => to / (pitch * times) <= 30) ?? 250)
  const piece = step / 2
  const colors = stageColors()
  const group = new Group()
  const drawn = [new Color(colors.gridMinor), new Color(colors.gridMajor)].map((color) => ({ color, points: [] as number[], shades: [] as number[] }))
  const lines = Math.floor(to / step)
  for (let line = -lines; line <= lines; line++) {
    const { color, points, shades } = drawn[line % 5 === 0 ? 1 : 0]
    const at = line * step
    for (let along = -Math.ceil(to / piece); along < to / piece; along++) {
      const ends = [along * piece, (along + 1) * piece]
      const seen = ends.map((end) => MathUtils.clamp((to - Math.hypot(at, end)) / (to - from), 0, 1))
      if (!seen[0] && !seen[1]) continue
      points.push(at, ends[0], 0, at, ends[1], 0, ends[0], at, 0, ends[1], at, 0)
      for (const alpha of [...seen, ...seen]) shades.push(color.r, color.g, color.b, alpha)
    }
  }
  for (const { points, shades } of drawn) {
    const grid = segments(points, new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }))
    grid.geometry.setAttribute("color", new BufferAttribute(new Float32Array(shades), 4))
    group.add(grid)
  }
  return group
}

/** Areas of the bed the printer uses itself, [x0, y0, x1, y1] from its middle, as flat shade under the grid. */
export function keptClear(areas: [number, number, number, number][]): Group {
  const group = new Group()
  const material = new MeshBasicMaterial({ color: stageColors().gridBorder, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false })
  for (const [x0, y0, x1, y1] of areas) {
    const area = new Mesh(new PlaneGeometry(x1 - x0, y1 - y0), material)
    area.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.05)
    group.add(area)
  }
  return group
}

/** Where a slicer will stand the tower it purges into, [x0, y0, x1, y1, height] from the bed's middle: a block of the bed's own shade, because it is no part. */
export function purgeTower([x0, y0, x1, y1, height]: PurgeTower): Mesh {
  const tall = Math.max(height, 1)
  const block = new Mesh(new BoxGeometry(x1 - x0, y1 - y0, tall), new MeshBasicMaterial({ color: stageColors().gridBorder, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }))
  block.position.set((x0 + x1) / 2, (y0 + y1) / 2, tall / 2)
  return block
}
export type PurgeTower = [number, number, number, number, number]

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
    new MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.9, toneMapped: false })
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

export const ISO = new Vector3(0.7, -0.75, 0.6) // v1's VIEWS.iso
/** From the front, a little to the left and not far up: how somebody sits before a thing on a table. */
export const SEATED = new Vector3(-0.375, -0.927, 0.364)
const SCENE_FILL = [0.84, 0.78] as const

/** A scene fills the stage. Measured at its own points, because the boxes round a pot, a plant and a glass reach well past them. */
export function frameScene(camera: PerspectiveCamera, controls: OrbitControls, meshes: Object3D[], box: Box3, from = SEATED, fill: readonly [number, number] = SCENE_FILL): void {
  frameCamera(camera, controls, box, from)
  camera.updateMatrixWorld()
  const points: Vector3[] = []
  for (const child of meshes as Mesh[]) {
    if (!child.isMesh || !child.visible || child.name === "target") continue
    const at = child.geometry.getAttribute("position")
    const step = Math.ceil(at.count / 600)
    for (let i = 0; i < at.count; i += step) points.push(child.localToWorld(new Vector3().fromBufferAttribute(at, i)))
  }
  if (!points.length) return
  const [across, up, back] = [0, 1, 2].map((column) => new Vector3().setFromMatrixColumn(camera.matrixWorld, column))
  const tall = Math.tan(((camera.fov * Math.PI) / 180) / 2)
  const [kx, ky] = [tall * camera.aspect * fill[0], tall * fill[1]]
  // Where the camera has to stand so that the outermost points just touch the edges, each pair of edges by itself.
  const edge = (axis: Vector3, k: number, side: 1 | -1) => Math.max(...points.map((p) => side * p.dot(axis) + k * p.dot(back)))
  const [right, left, top, bottom] = [edge(across, kx, 1), edge(across, kx, -1), edge(up, ky, 1), edge(up, ky, -1)]
  const x = (right - left) / 2
  const y = (top - bottom) / 2
  const away = Math.max((right + left) / 2 / kx, (top + bottom) / 2 / ky)
  const mid = box.getCenter(new Vector3()).dot(back)
  controls.target.set(0, 0, 0).addScaledVector(across, x).addScaledVector(up, y).addScaledVector(back, mid)
  camera.position.copy(controls.target).addScaledVector(back, away - mid)
  controls.update()
}

/** The whole box in view, as near as leaves room around it for tags and tools. `from` is the side to see it from. */
export function frameCamera(camera: PerspectiveCamera, controls: OrbitControls, box: Box3, from = ISO): void {
  const mid = box.getCenter(new Vector3())
  const span = spanOf(box)
  camera.up.set(0, 0, 1)
  camera.position.copy(mid).add(from)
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

/** The color a mesh of the part is drawn in. */
export const bodyColor = (mesh: Object3D): number => mesh.userData.color as number

/** Lines a hair over a pixel wide in CSS terms: WebGL's own are one device pixel, which a sharp screen all but loses. */
const EDGE_WIDTH = 1.15
const outlineOf = (geometry: BufferGeometry) => new EdgeGeometry().setPositions(edgesOf(geometry, EDGE_ANGLE))

/** Whether a color is so dark that a darker line on it would not be seen. */
export const nearBlack = (color: Color) => color.getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace).l < 0.2

// The outline in the body's own color, darker. A material too dark to go darker goes lighter.
const EDGE_SHADE = 0.42
export function edgeOf(hex: number, shade = EDGE_SHADE): Color {
  const color = new Color(hex)
  return nearBlack(color) ? color.lerp(new Color(0xffffff), shade / 3) : color.multiplyScalar(1 - shade)
}

/** One Mesh per isMesh node, each with its own material, the clip plane and an edge overlay (v1:1908-1928). */
export function buildPartGroup(gltfScene: Object3D, plane: Plane, pal: Palette): Group {
  const found: Mesh[] = []
  gltfScene.traverse((o) => {
    if ((o as Mesh).isMesh) found.push(o as Mesh)
  })
  const nodes = found.map((src) => {
    // An assembly's piece names its part and its place after the paint: text@sign@2.
    // The loader numbers a name it has seen before, and a copy's paint is in its name.
    const [paint, part, at] = (src.userData.name || src.name || src.parent?.name || "").split("@") as string[]
    return { paint, piece: at === undefined ? undefined : { part, index: Number(at) }, surface: surfaceOf(src.geometry, src.userData.placed) }
  })
  const tints = bodyTints(nodes)
  const group = new Group()
  // A plate of copies draws one mesh many times, so its outline is worked out once.
  const outlines = new Map<BufferGeometry, EdgeGeometry>()
  for (const [i, src] of found.entries()) {
    const { paint, piece } = nodes[i]
    const geometry = src.geometry
    if (!geometry.attributes.normal) geometry.computeVertexNormals() // never render unlit
    const material = new MeshStandardMaterial({
      // Flat and matte: printed plastic, no specular sheen over the accent.
      metalness: 0,
      roughness: 0.85,
      // Pushed back a hair so the edge overlay draws without z-fighting the surface.
      // What is printed on a board stays in front of the board for the same reason.
      polygonOffset: !paint.endsWith("-paint"),
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      clippingPlanes: [plane],
      // The shadow is of what is left standing.
      clipShadows: true,
    })
    // The builder tints bridge surfaces via vertex colors, multipliers over the material color.
    if (geometry.attributes.color) material.vertexColors = true
    const mesh = new Mesh(geometry, material)
    mesh.raycast = raycastInChunks
    for (const m of ([] as Material[]).concat(src.material)) m.dispose() // the GLB's own, never drawn
    mesh.name = paint
    src.updateWorldMatrix(true, false)
    mesh.applyMatrix4(src.matrixWorld)
    if (piece) mesh.userData.piece = piece
    // Which pieces its triangles are, in their order.
    if (src.userData.placed) mesh.userData.placed = src.userData.placed
    // Which body of a hinged part it is, for its motion to move.
    if (typeof src.userData.body === "number") mesh.userData.body = src.userData.body
    group.add(mesh)
    const outline = (color: Color) => {
      if (!outlines.has(geometry)) outlines.set(geometry, outlineOf(geometry))
      mesh.add(new LineSegments2(outlines.get(geometry)!, new EdgeMaterial({ color, linewidth: EDGE_WIDTH, clippingPlanes: [plane], toneMapped: false })))
    }
    if (isHardware(paint)) {
      const bulb = paint === "hardware-bulb"
      const metal = paint === "hardware-brass" ? pal.brass : paint === "hardware-rubber" ? pal.rubber : bulb ? pal.bulb : pal.steel
      material.color.setHex(metal)
      material.roughness = paint === "hardware-rubber" ? 0.8 : 0.45
      // A bulb is a ghost: the shade's gap to it is what matters, so the shade stays readable through it.
      if (bulb) {
        material.transparent = true
        material.opacity = 0.45
        material.depthWrite = false
        // Lit from inside, so it reads as a bulb rather than a brown blob on the dark stage.
        material.emissive.setHex(pal.bulb)
        material.emissiveIntensity = 0.4
      } else mesh.castShadow = mesh.receiveShadow = true
      outline(edgeOf(metal))
      // Most hardware sits inside the part. This second pass draws only where the part
      // hides it, faintly, so a screw reads as a screw through the plastic around it.
      const through = new Mesh(
        geometry,
        new MeshBasicMaterial({ color: metal, transparent: true, opacity: 0.35, depthFunc: GreaterDepth, depthWrite: false, clippingPlanes: [plane], toneMapped: false })
      )
      through.renderOrder = 2
      mesh.add(through)
    } else if (paint === "context") {
      // Scenery: what the part holds, the machine it mounts to, the wall behind it. In a color
      // of its own and see-through, because only the part being made is the part.
      const look = lookOf(src)
      if (look?.color) material.color.set(look.color)
      else material.color.setHex(pal.context)
      if (look) mesh.userData.look = look
      if (!look || look.clear) {
        material.transparent = true
        material.opacity = look ? CLEAR_OPACITY : CONTEXT_OPACITY
      } else mesh.castShadow = mesh.receiveShadow = true
      if (look?.clear) clearly(mesh)
      if (look && !src.userData.sculpted) outline(edgeOf(material.color.getHex(), look.clear ? CLEAR_EDGE : LOOK_EDGE))
      // A cut leaves it open rather than capped, because a scan is often not closed, so its inside is drawn.
      material.side = DoubleSide
    } else {
      const tint = tints[i]
      const color = chosenColor(paint) ?? (paint === "text" ? pal.text : PIECE_NODE.test(paint) ? pal.pieceAlt : (tint ?? pal.part))
      mesh.userData.color = color
      material.color.setHex(color)
      mesh.castShadow = mesh.receiveShadow = true
      // A sculpted surface's creases are texture: outlined, they read as scratches.
      if (!src.userData.sculpted) outline(edgeOf(color))
      if (lookOf(src)?.clear) {
        mesh.userData.look = lookOf(src)
        material.transparent = true
        material.opacity = CLEAR_OPACITY
        clearly(mesh)
      }
    }
  }
  return group
}

/** How a design stands when it is used, as the engine wrote it into its GLB (`in_use.for_app`): in the design's own coordinates. */
export interface Stands {
  /** The rotation that stands it up, row by row. */
  turn: number[]
  /** What it holds covers it, so that is see-through. */
  clear: boolean
  /** The side its pictures are taken from: a wall mount is seen from the front. */
  from?: number[]
  /** A bit of wall behind it, or of a desk under it. */
  patch?: { on: "wall" | "desk"; points: number[][]; faces: number[][]; color: string; share: number }
}
/** How much further than the made thing a picture may reach. The same number is in `engine/src/nurb/in_use.py`. */
const ROOM = 0.8

export const turnOf = ({ turn: t }: Stands) => new Quaternion().setFromRotationMatrix(new Matrix4().set(t[0], t[1], t[2], 0, t[3], t[4], t[5], 0, t[6], t[7], t[8], 0, 0, 0, 0, 1))

/** The side a view looks from, when that is the usual one, gone round to the side the engine takes its pictures from. */
export const lookingFrom = (usual: Vector3, stands: Stands | null) =>
  stands?.from ? new Vector3(usual.x * Math.sign(stands.from[0] * ISO.x), usual.y * Math.sign(stands.from[1] * ISO.y), usual.z) : usual

/** Draws the group the way it is used: its wall or desk, and what covers it see-through. */
export function standUp(group: Group, { clear, patch }: Stands): void {
  for (const mesh of clear ? (group.children as Mesh<BufferGeometry, MeshStandardMaterial>[]) : [])
    if (mesh.name === "context" && !lookOf(mesh)) {
      mesh.material.opacity = CLEAR_OPACITY
      clearly(mesh)
    }
  if (!patch) return
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new Float32BufferAttribute(patch.points.flat(), 3))
  geometry.setIndex(patch.faces.flat())
  // One side only, so it hides nothing from somebody who looks from behind.
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: patch.color, transparent: true, opacity: patch.share, depthWrite: false, toneMapped: false }))
  mesh.name = "context"
  mesh.userData.place = true
  mesh.raycast = () => {}
  group.add(mesh)
}

/** The part of the box a picture keeps to: the made thing, and only so much of what is larger around it. */
export function aroundMade(group: Group, all: Box3): Box3 {
  const made = new Box3()
  for (const child of printed(group)) made.expandByObject(child)
  if (made.isEmpty()) return all
  const size = made.getSize(new Vector3())
  return made.clone().expandByScalar(Math.max(size.x, size.y, size.z) * ROOM * 0.75).intersect(all)
}

/** What a design says a thing is made of, for looks alone: a color, and whether it is see-through like glass. */
interface Look {
  color?: string
  clear?: boolean
}
const lookOf = (mesh: Object3D) => mesh.userData.look as Look | undefined

/** Whether the design gave what is only shown colors of its own, which makes the whole of it a scene to look at. */
export const isScene = (group: Object3D) => group.children.some((mesh) => mesh.name === "context" && !!lookOf(mesh))

/** The side to look at it from: this one, unless what is only shown around it hides it from there. */
export function visibleFrom(group: Object3D, from: Vector3): Vector3 {
  const shown = (group.children as Mesh[]).filter((mesh) => mesh.isMesh && mesh.visible && mesh.name !== "target")
  const others = shown.filter((mesh) => mesh.name === "context" && !lookOf(mesh)?.clear)
  if (!others.length || others.length === shown.length) return from
  const corners = (meshes: Mesh[]) => {
    const out: number[] = []
    const at = new Vector3()
    for (const mesh of meshes) {
      mesh.updateWorldMatrix(true, false)
      const { index, attributes } = mesh.geometry
      const many = index ? index.count : attributes.position.count
      for (let i = 0; i < many; i++) {
        mesh.localToWorld(at.fromBufferAttribute(attributes.position, index ? index.getX(i) : i))
        out.push(at.x, at.y, at.z)
      }
    }
    return out
  }
  return new Vector3(...seenFrom(corners(shown.filter((mesh) => mesh.name !== "context" && !lookOf(mesh)?.clear)), corners(others), [from.x, from.y, from.z]))
}

const CONTEXT_OPACITY = 0.9
const CLEAR_OPACITY = 0.4
const CLEAR_EDGE = 0.3
const LOOK_EDGE = 0.25

/** Glass: what is in it or behind it is drawn first, and shows through. */
function clearly(mesh: Mesh<BufferGeometry, MeshStandardMaterial>) {
  mesh.material.depthWrite = false
  mesh.material.roughness = 0.2
  mesh.castShadow = mesh.receiveShadow = false
  mesh.renderOrder = 3
}
/** How much of a face is left when the part is see-through. Its edges stay, front and back. */
const THROUGH = 0.16

/** Draw the part so what is inside it shows, or solid again. */
export function seeThrough(group: Object3D, on: boolean): void {
  for (const mesh of printed(group as Group) as Mesh<BufferGeometry, MeshStandardMaterial>[]) {
    const { material } = mesh
    if (material.transparent === on || lookOf(mesh)?.clear) continue
    material.transparent = on
    material.opacity = on ? THROUGH : 1
    material.depthWrite = !on
    // A shadow falling inside it would only darken what it is meant to show.
    mesh.receiveShadow = !on
    material.needsUpdate = true
  }
}

/** An assembly's pieces: the meshes whose node named a piece (see buildPartGroup). A stand-in that moves has a
 * number too, for its motion to find, and is still scenery. */
const pieceMeshes = (group: Object3D): Mesh[] =>
  group.children.filter((c) => (c as Mesh).isMesh && c.userData.piece && !notPrinted(c.name)) as Mesh[]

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
const LIT_EDGE = 0.75

/** Light every piece of `part`, the ones a change to it would change, and only those. */
export function lightPiece(group: Object3D, part: string | null): void {
  for (const mesh of pieceMeshes(group)) {
    const on = !!part && mesh.userData.piece.part === part
    // With the case open a mesh can have a material for each of its pieces, and its own one waits to come back (see openCase).
    const own = mesh.userData.closed?.material as MeshStandardMaterial | undefined
    for (const material of ([] as MeshStandardMaterial[]).concat(mesh.material as MeshStandardMaterial, own ?? [])) material.emissive.setHex(on ? LIT : 0)
    for (const edge of mesh.children) if (edge instanceof LineSegments2) edge.material.color.copy(edgeOf(bodyColor(mesh), on ? LIT_EDGE : undefined))
  }
}

export const printed = (group: Group) => group.children.filter((c) => (c as Mesh).isMesh && !notPrinted(c.name) && c.name !== "target")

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

/** The bounds the section slider spans: the printed children only, in world space (v1:1063-1066).
 * `exact` reads every corner, because a box round a piece that is turned reaches well past the piece. */
export function printedBox(group: Group, exact = false): Box3 {
  const box = new Box3()
  const corner = new Vector3()
  for (const child of printed(group)) {
    if (!exact) {
      box.expandByObject(child)
      continue
    }
    // The mesh alone: its outline is drawn from a template whose own corners are nowhere on the part.
    child.updateWorldMatrix(true, false)
    const { geometry } = child as Mesh
    // One that only slid has the box it was made with. Reading every corner of a whole
    // assembly takes longer than a frame, and a cut asks at each step of its slider.
    const { elements: m } = child.matrixWorld
    if (m[0] === 1 && m[5] === 1 && m[10] === 1) {
      if (!geometry.boundingBox) geometry.computeBoundingBox()
      box.union(geometry.boundingBox!.clone().applyMatrix4(child.matrixWorld))
      continue
    }
    const at = geometry.getAttribute("position")
    for (let i = 0; i < at.count; i++) box.expandByPoint(corner.fromBufferAttribute(at, i).applyMatrix4(child.matrixWorld))
  }
  return box
}

const stencilBase = {
  depthWrite: false,
  depthTest: false,
  colorWrite: false,
  stencilWrite: true,
  stencilFunc: AlwaysStencilFunc,
}

/** Back writers increment, front writers decrement, so what is left over is where the plane passes through material. */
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
  return [back, front].map((material) => new Mesh(child.geometry, material))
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
    toneMapped: false,
  })
  return new Mesh(geometry, material)
}

/** The outline that says which finding is the emphasized one. */
export function glowOutline(face: number[], plane: Plane, pal: Palette): LineSegments {
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(face), 3))
  const outline = new LineSegments(
    new EdgesGeometry(geometry, 1),
    new LineBasicMaterial({ color: pal.accent, depthTest: false, clippingPlanes: [plane], toneMapped: false })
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
  const seen = new LineSegments(geometry, new LineBasicMaterial({ color: pal.sharp, clippingPlanes: [plane], toneMapped: false }))
  const hidden = new LineSegments(
    geometry,
    new LineBasicMaterial({ color: pal.sharp, transparent: true, opacity: 0.35, depthTest: false, depthWrite: false, clippingPlanes: [plane], toneMapped: false })
  )
  hidden.renderOrder = 997
  const dot = new Mesh(new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ color: pal.sharp, depthTest: false, depthWrite: false, toneMapped: false }))
  dot.position.set(at[0], at[1], at[2])
  dot.scale.setScalar(scale * 0.8)
  dot.renderOrder = 999
  mark.add(seen, hidden, dot)
  return mark
}

/** The cool blue of everything a person picked out themselves. It reads on the part and on both stage grounds. */
const picked = { color: palette.sharp, transparent: true, depthWrite: false, toneMapped: false } as const

/** A face, an edge or a corner somebody picked, in the coordinates of the mesh it is on. */
export function pickMark(shape: Float32Array, kind: string, scale: number, plane: Plane, faint = false): Object3D {
  const opacity = faint ? 0.3 : 0.55
  if (kind === "spot" || kind === "corner") {
    const dot = new Mesh(new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ ...picked, opacity: faint ? 0.6 : 1, depthTest: false }))
    dot.position.set(shape[0], shape[1], shape[2])
    dot.scale.setScalar(scale * 0.8)
    dot.renderOrder = 999
    return dot
  }
  if (kind === "edge" || kind === "rim" || kind === "arc") {
    const lines: number[] = []
    for (let i = 0; i < shape.length; i += 9) lines.push(...shape.subarray(i, i + 6))
    const line = new LineSegments2(new LineSegmentsGeometry().setPositions(lines), new LineMaterial({ ...picked, opacity: faint ? 0.6 : 1, linewidth: 4, clippingPlanes: [plane], polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))
    line.renderOrder = 4
    return line
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(shape.slice(), 3))
  const face = new Mesh(geometry, new MeshBasicMaterial({ ...picked, opacity, side: DoubleSide, clippingPlanes: [plane], polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
  face.renderOrder = 4
  return face
}

/** The path a moving piece's edge takes: thin where it runs free, heavy where it is pushed past something, and a dot where it stops. */
export function trailMark(path: Vector3[], states: string[], scale: number): Group {
  const mark = new Group()
  const line = (points: number[], color: number, linewidth: number, opacity: number) => {
    if (!points.length) return
    const drawn = new LineSegments2(new LineSegmentsGeometry().setPositions(points), new LineMaterial({ color, linewidth, opacity, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))
    drawn.renderOrder = 996
    mark.add(drawn)
  }
  const free: number[] = []
  const pushed: number[] = []
  for (let i = 1; i < path.length; i++) {
    const both = states[i] === "catch" || states[i - 1] === "catch"
    ;(both ? pushed : free).push(...path[i - 1].toArray(), ...path[i].toArray())
  }
  line(free, isDark() ? 0x9aa6b5 : 0x4a5563, 1.75, 1)
  line(pushed, palette.warn, 5, 1)
  for (const i of [0, path.length - 1]) if (states[i] === "overlap") mark.add(pinMesh(path[i].toArray(), "fail", scale, palette))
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
  const dotMat = new MeshBasicMaterial({ color: pal.sharp, depthTest: false, depthWrite: false, clippingPlanes: [plane], toneMapped: false })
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
      new LineBasicMaterial({ color: pal.sharp, depthTest: false, depthWrite: false, clippingPlanes: [plane], toneMapped: false })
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
  const material = new MeshBasicMaterial({ color: severityColor(severity, pal), depthTest: false, depthWrite: false, toneMapped: false })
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

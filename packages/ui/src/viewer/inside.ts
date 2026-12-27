import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Plane,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TextureLoader,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three"
import type { BufferGeometry, Object3D, PerspectiveCamera, Texture } from "three"
import { isDark } from "../theme"
import { isHardware, nearBlack } from "./scene"
import type { Vec3 } from "./ViewerIsland"

/** What is inside a case, as the engine measured it on the build. Every place is in the design's own mm. */
export interface InsideLook {
  id: string
  /** Places of the pieces that are the case, which turn see-through, and of what is in it, which stays as it is. */
  case: string[]
  held: string[]
  /** What is only shown and is in the case too, by name. */
  beside: string[]
  box: [Vec3, Vec3]
  /** The side to look from. */
  from: Vec3
  faces: InsideFace[]
  cables: { color: string; edge: string; r: number; points: Vec3[] }[]
}

/** A part's face: its painted front, and the taller things on it as blocks, in the face's own mm, y down. */
export interface InsideFace {
  called: string
  piece: string
  matrix: number[]
  /** x, y, width and height of what the picture shows. */
  picture: [number, number, number, number]
  picture_url: string
  board: [number, number][]
  blocks: { outline: [number, number][]; low: number; high: number; side: string }[]
}

/** A black wire on the black stage, as the flat wiring picture edges it. */
const DARK_WIRE = 0x59626d
const FRONT = 0.03
/** How far behind its painted front a part's own shape is cut off, so the two never fight for the same pixels. */
const BEHIND = 0.2
const shapeOf = (outline: [number, number][]) => new Shape(outline.map(([x, y]) => new Vector2(x, y)))

/** The painted side of an outline, `z` in front of the board. */
function painted(outline: [number, number][], z: number, [x0, y0, w, h]: InsideFace["picture"]): BufferGeometry {
  const geometry = new ShapeGeometry(shapeOf(outline))
  const at = geometry.getAttribute("position")
  const uv: number[] = []
  for (let i = 0; i < at.count; i++) {
    uv.push((at.getX(i) - x0) / w, 1 - (at.getY(i) - y0) / h)
    at.setZ(i, z)
  }
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2))
  return geometry
}

function face(told: InsideFace, picture: Texture): Group {
  const group = new Group()
  group.applyMatrix4(new Matrix4().fromArray(told.matrix))
  const front = new MeshStandardMaterial({ map: picture, metalness: 0, roughness: 0.7 })
  const add = (geometry: BufferGeometry, material: MeshStandardMaterial) => {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = true
    group.add(mesh)
  }
  add(painted(told.board, FRONT, told.picture), front)
  for (const block of told.blocks) {
    const sides = new ExtrudeGeometry(shapeOf(block.outline), { depth: block.high - block.low, bevelEnabled: false })
    sides.translate(0, 0, block.low)
    add(sides, new MeshStandardMaterial({ color: block.side, metalness: 0, roughness: 0.6, side: DoubleSide }))
    add(painted(block.outline, block.high + FRONT, told.picture), front)
  }
  return group
}

/** The faces and the cables, ready to hang on the part. The pictures arrive a moment later, which `drawn` says. */
export function insideGroup(look: InsideLook, url: (path: string) => string, drawn: () => void): Group {
  const group = new Group()
  const loader = new TextureLoader()
  for (const told of look.faces) {
    const picture = loader.load(url(told.picture_url), drawn)
    picture.colorSpace = SRGBColorSpace
    picture.anisotropy = 8
    group.add(face(told, picture))
  }
  for (const cable of look.cables) {
    const way = new CatmullRomCurve3(cable.points.map((p) => new Vector3(...p)), false, "centripetal")
    const mesh = new Mesh(new TubeGeometry(way, cable.points.length * 10, cable.r, 12), new MeshStandardMaterial({ color: isDark() && nearBlack(new Color(cable.color)) ? DARK_WIRE : cable.color, metalness: 0, roughness: 0.5 }))
    mesh.castShadow = true
    group.add(mesh)
  }
  return group
}

type Solid = Mesh<BufferGeometry, MeshStandardMaterial | MeshStandardMaterial[]>
type Closed = { material: MeshStandardMaterial; receiveShadow: boolean; castShadow: boolean; renderOrder: number; planes: MeshStandardMaterial["clippingPlanes"]; split: boolean }

/** The pieces a mesh draws, each with how many of its corners it takes. One of a smaller assembly can hold several of one color. */
const leavesOf = (mesh: Object3D): { place: string; name?: string; corners: number }[] => {
  const rows = mesh.userData.placed as { piece?: string; name?: string; faces: number }[] | undefined
  if (rows?.length) return rows.map((row) => ({ place: row.piece ?? "", name: row.name, corners: row.faces * 3 }))
  return [{ place: mesh.userData.piece ? String(mesh.userData.piece.index) : "", corners: Infinity }]
}

/** The meshes of the case and of what is in it, but nothing that comes in from outside. */
export const caseOf = (part: Object3D, look: InsideLook) =>
  part.children.filter((mesh) => mesh.name !== "context" && !isHardware(mesh.name) && leavesOf(mesh).some(({ place }) => look.case.includes(place) || look.held.includes(place)))

/** How much of the case's faces is left, and of its edges. */
const FACES = 0.15
const EDGES = 0.75

/**
 * Make the case see-through and leave only what is in it. `much` is how far along that is, 0 to 1. `closeCase` puts
 * all of it back.
 */
export function openCase(part: Object3D, look: InsideLook, much: number): void {
  for (const mesh of part.children as Solid[]) {
    if (!mesh.isMesh) continue
    const leaves = leavesOf(mesh)
    const kinds = leaves.map(({ place, name }) =>
      isHardware(mesh.name) ? "gone" : mesh.name === "context" ? (look.beside.includes(name ?? "") ? "held" : "gone") : look.case.includes(place) ? "case" : look.held.includes(place) ? "held" : "gone"
    )
    mesh.visible = kinds.some((kind) => kind !== "gone")
    if (!mesh.visible) continue
    const inCase = kinds.every((kind) => kind === "case")
    if (!mesh.userData.closed) {
      const own = mesh.material as MeshStandardMaterial
      const split = leaves.length > 1
      mesh.userData.closed = { material: own, receiveShadow: mesh.receiveShadow, castShadow: mesh.castShadow, renderOrder: mesh.renderOrder, planes: own.clippingPlanes, split } satisfies Closed
      // Its own material is left alone, and every piece of the mesh gets one for as long as the case is open.
      const materials = leaves.map(({ place }, i) => {
        const material = own.clone()
        material.clippingPlanes = [...(own.clippingPlanes ?? []), ...cutOf(mesh, look.faces.find((one) => one.piece === place))]
        material.visible = kinds[i] !== "gone"
        if (kinds[i] !== "case") return material
        material.transparent = true
        material.depthWrite = false
        // The inside of its walls too, so it keeps the color it is printed in.
        material.side = DoubleSide
        return material
      })
      if (split) {
        mesh.geometry.clearGroups()
        let start = 0
        leaves.forEach(({ corners }, i) => {
          mesh.geometry.addGroup(start, corners, i)
          start += corners
        })
      }
      mesh.material = split ? materials : materials[0]
      for (const edge of mesh.children as Mesh<BufferGeometry, MeshStandardMaterial>[]) {
        edge.material.transparent = inCase
        edge.material.clippingPlanes = materials[kinds.indexOf("held")]?.clippingPlanes ?? own.clippingPlanes
        edge.renderOrder = inCase ? 6 : 0
        edge.material.needsUpdate = true
      }
    }
    const materials = ([] as MeshStandardMaterial[]).concat(mesh.material)
    kinds.forEach((kind, i) => { if (kind === "case") materials[i].opacity = 1 + (FACES - 1) * much })
    if (!inCase) continue
    mesh.receiveShadow = mesh.castShadow = false
    mesh.renderOrder = 5
    for (const edge of mesh.children as Mesh<BufferGeometry, MeshStandardMaterial>[]) edge.material.opacity = 1 + (EDGES - 1) * much
  }
}

/** A part's own rough shape stands behind its painted face, so what reaches out in front of the board is cut off. */
function cutOf(mesh: Object3D, told: InsideFace | undefined): Plane[] {
  if (!told) return []
  const m = told.matrix
  const back = new Vector3(m[8], m[9], m[10]).negate()
  mesh.updateWorldMatrix(true, false)
  return [new Plane().setFromNormalAndCoplanarPoint(back, new Vector3(m[12], m[13], m[14]).addScaledVector(back, BEHIND)).applyMatrix4(mesh.matrixWorld)]
}

export function closeCase(part: Object3D): void {
  for (const mesh of part.children as Solid[]) {
    if (!mesh.isMesh) continue
    mesh.visible = true
    const was = mesh.userData.closed as Closed | undefined
    if (!was) continue
    delete mesh.userData.closed
    for (const material of ([] as MeshStandardMaterial[]).concat(mesh.material)) material.dispose()
    if (was.split) mesh.geometry.clearGroups()
    mesh.material = was.material
    mesh.receiveShadow = was.receiveShadow
    mesh.castShadow = was.castShadow
    mesh.renderOrder = was.renderOrder
    for (const edge of mesh.children as Mesh<BufferGeometry, MeshStandardMaterial>[]) {
      Object.assign(edge.material, { transparent: false, opacity: 1, clippingPlanes: was.planes, needsUpdate: true })
      edge.renderOrder = 0
    }
  }
}

/** A distance on the stage: a line between two places, with words beside it. */
export interface Ruler<Node> {
  key: string
  from: Vec3
  to: Vec3
  node: Node
}

const GAP = 22

/**
 * Put each ruler's line where its places are on screen, and its words beside it, on the side away from the middle of
 * the case. Words that would cover others move down or up until they don't.
 */
export function placeRulers(
  rulers: Ruler<unknown>[],
  part: Object3D | null,
  camera: PerspectiveCamera,
  [w, h]: [number, number],
  room: { left: number; top: number; width: number; height: number },
  box: [Vec3, Vec3] | null,
  lines: (SVGGElement | null)[],
  words: (HTMLElement | null)[]
): void {
  const flat = (p: Vec3) => {
    const at = part!.localToWorld(new Vector3(...p)).project(camera)
    return [((at.x + 1) / 2) * w, ((1 - at.y) / 2) * h, at.z] as const
  }
  const taken: [number, number, number, number][] = []
  const corners = part && box ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => flat([box[i & 1][0], box[(i >> 1) & 1][1], box[(i >> 2) & 1][2]])) : []
  const middle = corners.reduce((sum, c) => sum + c[0], 0) / (corners.length || 1)
  rulers.forEach((ruler, i) => {
    const [line, label] = [lines[i], words[i]]
    if (!line || !label) return
    const [a, b] = part ? [flat(ruler.from), flat(ruler.to)] : []
    const seen = !!a && !!b && a[2] <= 1 && b[2] <= 1
    line.style.visibility = label.style.visibility = seen ? "visible" : "hidden"
    if (!seen) return
    const drawn = line.querySelector("line")!
    ;[["x1", a[0]], ["y1", a[1]], ["x2", b[0]], ["y2", b[1]]].forEach(([name, value]) => drawn.setAttribute(name as string, String(value)))
    line.querySelectorAll("circle").forEach((dot, n) => {
      dot.setAttribute("cx", String([a, b][n][0]))
      dot.setAttribute("cy", String([a, b][n][1]))
    })
    const [lw, lh] = [label.offsetWidth, label.offsetHeight]
    const x = (a[0] + b[0]) / 2
    // Two at the middle go to different sides, so neither has to move far.
    const right = Math.abs(x - middle) < 12 ? taken.some(([l]) => l < middle) : x > middle
    const left = right ? Math.max(a[0], b[0]) + GAP : Math.min(a[0], b[0]) - GAP - lw
    const lx = Math.max(room.left + 8, Math.min(left, room.left + room.width - lw - 8))
    let ly = (a[1] + b[1]) / 2 - lh / 2
    for (const [l, t, r, u] of [...taken].sort((p, q) => p[1] - q[1])) if (lx < r + 8 && l < lx + lw + 8 && ly < u + 8 && t < ly + lh + 8) ly = u + 8
    ly = Math.max(room.top + 8, Math.min(ly, room.top + room.height - lh - 8))
    taken.push([lx, ly, lx + lw, ly + lh])
    label.style.transform = `translate(${Math.round(lx)}px, ${Math.round(ly)}px)`
  })
}

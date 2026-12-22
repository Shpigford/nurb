import { BufferAttribute, BufferGeometry, DoubleSide, EdgesGeometry, Group, Mesh, MeshBasicMaterial, Triangle, Vector3, type Box3 } from "three"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"
import type { FaceControl, HoleControl } from "../types"
import { notPrinted } from "./scene"
import { sketchGroup, type SketchShape } from "./sketch"

/** Where a size on its way to a new number puts the part, before anything is rebuilt. Only what is known to move. */
export interface SizeChange {
  /** The part's own box, in mm along each axis that changes. */
  outline?: { x?: number; y?: number; z?: number }
  /** Flat sides, and how far each one's parameter has moved. */
  sides?: { face: FaceControl; by: number }[]
  /** Holes at the diameter they are going to. */
  holes?: { hole: HoleControl; diameter: number }[]
}

const AXES = ["x", "y", "z"] as const
const FILL = 0.25

/** The box the part is on its way to. A rebuilt part is centered on the bed again and stands on it, so a side never has to be guessed. */
export function changedBox(box: Box3, outline: SizeChange["outline"]): Box3 {
  const next = box.clone()
  if (!outline) return next
  const middle = box.getCenter(new Vector3())
  for (const axis of ["x", "y"] as const) {
    const size = outline[axis]
    if (size === undefined) continue
    next.min[axis] = middle[axis] - size / 2
    next.max[axis] = middle[axis] + size / 2
  }
  if (outline.z !== undefined) next.max.z = next.min.z + outline.z
  return next
}

/** The triangles of the part that lie on one flat side, in the part's own mm. */
function sideOf(part: Group, face: FaceControl): BufferGeometry | null {
  const flat: number[] = []
  const triangle = new Triangle()
  const normal = new Vector3()
  for (const child of part.children) {
    if (!(child as Mesh).isMesh || notPrinted(child.name) || child.name === "target") continue
    const { attributes, index } = (child as Mesh).geometry as BufferGeometry
    const count = index?.count ?? attributes.position.count
    for (let i = 0; i < count; i += 3) {
      const at = (n: number) => (index ? index.getX(i + n) : i + n)
      triangle.setFromAttributeAndIndices(attributes.position as BufferAttribute, at(0), at(1), at(2))
      const corners = [triangle.a, triangle.b, triangle.c]
      if (corners.some((p) => Math.abs(p.getComponent(face.axis) - face.center[face.axis]) > 0.001)) continue
      if (triangle.getNormal(normal).getComponent(face.axis) * face.sign < 0.999) continue
      for (const p of corners) flat.push(p.x, p.y, p.z)
    }
  }
  if (!flat.length) return null
  return new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(flat), 3))
}

/** The change as see-through shapes over the part, in its own coordinates and the sketch's blue: what is planned, not what is made. */
export function changeGroup(change: SizeChange, part: Group, box: Box3 | null): Group {
  const outline: SketchShape[] = []
  const shapes: SketchShape[] = []
  const plain = { label: "", rotate: [0, 0, 0] as [number, number, number], inner: null, repeat: [] }
  if (box && change.outline) {
    const next = changedBox(box, change.outline)
    outline.push({
      ...plain, kind: "box", axis: "z",
      size: next.getSize(new Vector3()).toArray(),
      at: next.getCenter(new Vector3()).toArray(),
    })
  }
  for (const { hole, diameter } of change.holes ?? []) {
    shapes.push({ ...plain, kind: "cylinder", axis: AXES[hole.axis], size: [diameter, diameter, hole.depth], at: hole.center })
  }
  // A box stands around the part, on the stage, so its lines take the stage's blue. A hole is on the part.
  const group = new Group().add(
    sketchGroup({ id: "", shapes: outline, motion: null }, false, FILL),
    sketchGroup({ id: "", shapes, motion: null }, true)
  )
  const see = { transparent: true, depthTest: false, depthWrite: false, toneMapped: false }
  for (const { face, by } of change.sides ?? []) {
    const geometry = sideOf(part, face)
    if (!geometry) continue
    const fill = new Mesh(geometry, new MeshBasicMaterial({ color: 0x4da3ff, opacity: 0.45, side: DoubleSide, ...see }))
    const rim = new LineSegments2(
      new LineSegmentsGeometry().fromEdgesGeometry(new EdgesGeometry(geometry)),
      new LineMaterial({ color: 0x8cc8ff, linewidth: 1.5, ...see })
    )
    fill.renderOrder = 3
    rim.renderOrder = 4
    for (const o of [fill, rim]) o.position.setComponent(face.axis, by * face.travel)
    group.add(fill, rim)
  }
  return group
}

import { Quaternion, Euler, Vector3, type Mesh } from "three"
import { borderOf, corners, facesOf, featureAt, nearestOn, type Found } from "./measure"
import type { SketchShape } from "./sketch"

type P = [number, number, number]

/** What a person can do by hand where they clicked: round this outside edge, or make a hole in this flat face. */
export interface HandSpot {
  id: string
  kind: "round" | "hole"
  /** In the part's own mm, as it was built. */
  at: P
  normal: P
  /** The same spot where it stands now, for what is drawn beside it. */
  shown: P
  /** The face takes a hole, and not this near its edge. */
  tight?: boolean
}

/** Two faces that meet flatter than this have no corner to round, in degrees. */
const CORNER = 20
/** From the middle of the least hole to the nearest edge of its face, in mm. */
const ROOM = 1.8
const TRIED = 60

const arr = (p: Vector3): P => [p.x, p.y, p.z]

/** Whether the side a to b is a corner that sticks out: the face on its other side falls away from this one. */
function outside(meshes: Mesh[], mesh: Mesh, triangle: number, normal: Vector3, a: Vector3, b: Vector3): boolean {
  const near = (p: Vector3, q: Vector3) => p.distanceToSquared(q) < 1e-6
  const p = [new Vector3(), new Vector3(), new Vector3()]
  // The colors of a part are meshes of their own, and one edge can lie between two of them.
  for (const other of meshes) {
    if (other.userData.piece?.index !== mesh.userData.piece?.index) continue
    const { index } = other.geometry
    const at = other.geometry.getAttribute("position")
    if (!index) continue
    const own = other === mesh ? facesOf(mesh.geometry)?.of : undefined
    for (let t = 0; t < index.count / 3; t++) {
      if (own && own[t] === own[triangle]) continue
      p.forEach((v, k) => v.fromBufferAttribute(at, index.getX(t * 3 + k)))
      const free = p.filter((v) => !near(v, a) && !near(v, b))
      if (free.length !== 1) continue
      const facing = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize()
      const turn = (Math.acos(Math.max(-1, Math.min(1, facing.dot(normal)))) * 180) / Math.PI
      return turn >= CORNER && free[0].clone().sub(a).normalize().dot(normal) < -1e-3
    }
  }
  return false
}

/** What can be done by hand at this spot of the part, with the edge or the face it is about. null where nothing can. */
export function handSpot(meshes: Mesh[], mesh: Mesh, triangle: number, point: Vector3, normal: Vector3, reach: number): { spot: HandSpot; found: Found } | null {
  const all = facesOf(mesh.geometry)
  if (!all) return null
  const give = (kind: HandSpot["kind"], at: Vector3, found: Found, tight = false) => ({
    found,
    spot: { id: `${mesh.uuid}:${found.shape.slice(0, 9).join()}`, kind, at: arr(at), normal: arr(normal), shown: arr(at.clone().applyMatrix4(mesh.matrix)), tight },
  })
  const edge = featureAt(mesh, triangle, point, normal, reach)
  if (["edge", "arc", "rim"].includes(edge.feature.kind)) {
    let best: { at: Vector3; a: Vector3; b: Vector3; far: number } | null = null
    for (let i = 0; i < edge.shape.length; i += 9) {
      const [a, b] = [0, 3].map((k) => new Vector3().fromArray(edge.shape, i + k))
      const at = nearestOn([a, b], point)
      const far = at.distanceTo(point)
      if (!best || far < best.far) best = { at, a, b, far }
    }
    if (best && outside(meshes, mesh, triangle, normal, best.a, best.b)) return give("round", best.at, edge)
  }
  const face = featureAt(mesh, triangle, point, normal, 0)
  if (face.feature.kind !== "face") return null
  const triangles = all.faces[all.of[triangle]]
  const border = borderOf(corners(mesh.geometry, triangles))
  const room = (p: Vector3) => border.reduce((least, line) => Math.min(least, nearestOn(line, p).distanceTo(p)), Infinity)
  if (room(point) >= ROOM) return give("hole", point.clone(), face)
  const every = Math.ceil(triangles.length / TRIED)
  for (let i = 0; i < triangles.length; i += every) {
    const [a, b, c] = [0, 3, 6].map((k) => new Vector3().fromArray(face.shape, i * 9 + k))
    if (room(a.add(b).add(c).divideScalar(3)) >= ROOM) return give("hole", point.clone(), face, true)
  }
  return null
}

/** A see-through plug where a hole will go. */
export function plug(at: P, normal: P, diameter: number): SketchShape {
  const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(...normal).normalize()), "XYZ")
  const rotate = [turn.x, turn.y, turn.z].map((r) => (r * 180) / Math.PI) as P
  return { kind: "cylinder", label: "", size: [diameter, diameter, 1.2], at, axis: "z", rotate, inner: null, repeat: [] }
}

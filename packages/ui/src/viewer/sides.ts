import { Vector3, type Mesh } from "three"
import type { Found } from "./measure"

/** Narrower than this across, a flat strip is an edge, and nothing stands on it. The print doctrine's own number. */
const NARROWEST = 2 // mm

/**
 * The flat side of a piece that a click means, if the piece could stand on it: every flat bit
 * level with the one that was hit, with nothing of the piece past it. A face inside a pocket
 * never touches the bed, so it is not a side. `meshes` are all the meshes of that piece.
 */
export function sideAt(meshes: Mesh[], hit: { mesh: Mesh; point: Vector3; normal: Vector3 }): Found | null {
  const { mesh, point } = hit
  mesh.updateMatrix()
  const normal = hit.normal.clone().transformDirection(mesh.matrix)
  const at = point.clone().applyMatrix4(mesh.matrix)
  const level = at.dot(normal)
  const flat: number[] = []
  const v = [new Vector3(), new Vector3(), new Vector3()]
  for (const one of meshes) {
    one.updateMatrix()
    const places = one.geometry.getAttribute("position")
    const index = one.geometry.index
    const count = index ? index.count : places.count
    for (let i = 0; i < count; i += 3) {
      let on = 0
      for (let k = 0; k < 3; k++) {
        const past = v[k].fromBufferAttribute(places, index ? index.getX(i + k) : i + k).applyMatrix4(one.matrix).dot(normal) - level
        if (past > 0.02) return null
        if (past > -0.02) on++
      }
      if (on === 3) for (const p of v) flat.push(p.x, p.y, p.z)
    }
  }
  if (narrow(flat, normal)) return null
  // Drawn by the mesh that was hit, so in its coordinates.
  const back = mesh.matrix.clone().invert()
  const shape = new Float32Array(flat.length)
  for (let i = 0; i < flat.length; i += 3) new Vector3(flat[i], flat[i + 1], flat[i + 2]).applyMatrix4(back).toArray(shape, i)
  const { piece } = mesh.userData
  return {
    feature: { kind: "face", at: [at.x, at.y, at.z], normal: [normal.x, normal.y, normal.z], piece: piece?.index ?? 0, slack: 0, on: "part" },
    mesh,
    shape,
  }
}

/** Whether what touches the bed is a strip or a point, whichever way it runs. Corners apart from each other count: a table stands on its legs. */
function narrow(flat: number[], normal: Vector3): boolean {
  if (!flat.length) return true
  const one = new Vector3().crossVectors(normal, Math.abs(normal.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0)).normalize()
  const two = new Vector3().crossVectors(normal, one)
  for (let turn = 0; turn < 12; turn++) {
    const [cos, sin] = [Math.cos((turn * Math.PI) / 12), Math.sin((turn * Math.PI) / 12)]
    let [lo, hi] = [Infinity, -Infinity]
    for (let i = 0; i < flat.length; i += 3) {
      const p = new Vector3(flat[i], flat[i + 1], flat[i + 2])
      const across = p.dot(one) * cos + p.dot(two) * sin
      lo = Math.min(lo, across)
      hi = Math.max(hi, across)
    }
    if (hi - lo < NARROWEST) return true
  }
  return false
}

import { DoubleSide, Mesh, MeshBasicMaterial, RingGeometry, Vector3, type Plane } from "three"
import type { HoleControl } from "../types"

const rimWidth = (radius: number, size: number) => Math.min(radius / 5, size / 110)

export function holeRims(hole: HoleControl, plane: Plane, size: number) {
  const radius = hole.diameter / 2
  const width = rimWidth(radius, size)
  return [-1, 1].map((sign) => {
    const normal = new Vector3().setComponent(hole.axis, sign)
    const ring = new Mesh(
      new RingGeometry(radius - width / 2, radius + width / 2, 96),
      new MeshBasicMaterial({
        toneMapped: false,
        color: 0x172737, side: DoubleSide, clippingPlanes: [plane],
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, depthWrite: false,
      })
    )
    ring.position.set(...hole.center).addScaledVector(normal, hole.depth / 2)
    ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal)
    return ring
  })
}

// A little room on the flat beside the opening, or the faceted inside lip.
// Never take a near miss on the parallel outside wall.
export function rimAt(holes: HoleControl[], point: Vector3, normal: Vector3, size: number) {
  const hits = holes.filter(({ axis, center, depth, diameter }) => {
    const offset = point.clone().sub(new Vector3(...center))
    const height = Math.abs(offset.getComponent(axis))
    const radial = offset.setComponent(axis, 0)
    const radius = diameter / 2
    const tolerance = rimWidth(radius, size)
    if (Math.abs(radial.length() - radius) > tolerance) return false
    if (Math.abs(normal.getComponent(axis)) > 0.999) return Math.abs(height - depth / 2) < 0.001
    return Math.abs(height - depth / 2) <= tolerance && normal.dot(radial.normalize()) < -0.98
  })
  return hits.length === 1 ? hits[0] : null
}

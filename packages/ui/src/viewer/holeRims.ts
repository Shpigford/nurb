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

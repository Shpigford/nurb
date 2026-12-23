import { Matrix4, Mesh, Ray, type BufferGeometry, type Intersection, type Raycaster } from "three"

/** Triangles to a box. */
const CHUNK = 256
/** Below this, asking every triangle costs less than keeping boxes. */
const FEW = CHUNK * 8

const kept = new WeakMap<BufferGeometry, Float32Array>()

/** A box round every CHUNK triangles in turn. The engine lists them face by face, so a run of them lies close together. */
function boxesOf(geometry: BufferGeometry): Float32Array {
  const held = kept.get(geometry)
  if (held) return held
  const at = geometry.getAttribute("position")
  const index = geometry.getIndex()!
  const boxes = new Float32Array(Math.ceil(index.count / (CHUNK * 3)) * 6)
  for (let c = 0, i = 0; i < index.count; c += 6) {
    const lo = [Infinity, Infinity, Infinity]
    const hi = [-Infinity, -Infinity, -Infinity]
    for (const end = Math.min(i + CHUNK * 3, index.count); i < end; i++) {
      const v = index.getX(i)
      for (let k = 0; k < 3; k++) {
        const p = at.getComponent(v, k)
        if (p < lo[k]) lo[k] = p
        if (p > hi[k]) hi[k] = p
      }
    }
    // A flat face makes a box with no thickness, and a ray that grazes one still has to count.
    for (let k = 0; k < 3; k++) {
      boxes[c + k] = lo[k] - 1e-3
      boxes[c + 3 + k] = hi[k] + 1e-3
    }
  }
  kept.set(geometry, boxes)
  return boxes
}

function meets(boxes: Float32Array, c: number, { origin, direction }: Ray): boolean {
  let [near, far] = [0, Infinity]
  for (let k = 0; k < 3; k++) {
    const o = origin.getComponent(k)
    const d = direction.getComponent(k)
    if (d === 0) {
      if (o < boxes[c + k] || o > boxes[c + 3 + k]) return false
      continue
    }
    const [a, b] = [(boxes[c + k] - o) / d, (boxes[c + 3 + k] - o) / d]
    near = Math.max(near, Math.min(a, b))
    far = Math.min(far, Math.max(a, b))
  }
  return near <= far
}

/**
 * Three's own ray test, given only the triangles whose box the ray goes through, so it finds
 * exactly what it would have. Asking all 700,000 triangles of an assembly on every pointer
 * move took longer than a frame.
 */
export function raycastInChunks(this: Mesh, raycaster: Raycaster, found: Intersection[]): void {
  const { geometry } = this
  const index = geometry.getIndex()
  if (!index || index.count < FEW * 3) return Mesh.prototype.raycast.call(this, raycaster, found)
  const boxes = boxesOf(geometry)
  const ray = new Ray().copy(raycaster.ray).applyMatrix4(new Matrix4().copy(this.matrixWorld).invert())
  const { start, count } = geometry.drawRange
  try {
    for (let c = 0; c < boxes.length; c += 6) {
      if (!meets(boxes, c, ray)) continue
      const first = c / 6
      while (c + 6 < boxes.length && meets(boxes, c + 6, ray)) c += 6
      geometry.drawRange = { start: first * CHUNK * 3, count: (c / 6 + 1 - first) * CHUNK * 3 }
      Mesh.prototype.raycast.call(this, raycaster, found)
    }
  } finally {
    geometry.drawRange = { start, count }
  }
}

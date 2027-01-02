import { MathUtils, Vector3, type BufferGeometry } from "three"

/** Corners closer than this are one corner, the way EdgesGeometry rounds them. */
const ROUND = 1e4

/** An open-addressed table's slots for this many keys: a power of two, at most half full. */
const slots = (keys: number) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(keys * 2 + 1)))).fill(-1)
const mix = (a: number, b: number, c: number) => {
  let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  return h ^ (h >>> 13)
}

/** Which corner each vertex stands on, as the first vertex that stands there. */
function cornersOf(at: BufferGeometry["attributes"][string]): Int32Array {
  const corner = new Int32Array(at.count)
  const [qx, qy, qz] = [new Int32Array(at.count), new Int32Array(at.count), new Int32Array(at.count)]
  const corners = slots(at.count)
  for (let i = 0; i < at.count; i++) {
    const x = (qx[i] = Math.round(at.getX(i) * ROUND))
    const y = (qy[i] = Math.round(at.getY(i) * ROUND))
    const z = (qz[i] = Math.round(at.getZ(i) * ROUND))
    let slot = mix(x, y, z) & (corners.length - 1)
    for (; corners[slot] >= 0; slot = (slot + 1) & (corners.length - 1)) {
      const j = corners[slot]
      if (qx[j] === x && qy[j] === y && qz[j] === z) break
    }
    if (corners[slot] < 0) corners[slot] = i
    corner[i] = corners[slot]
  }
  return corner
}

/**
 * Three's EdgesGeometry, the same lines in the same order, without a string for every corner
 * and every edge. On an assembly of 700,000 triangles those strings held the page still for
 * over a second each time it opened. Pairs of end points, x, y, z each.
 */
export function edgesOf(geometry: BufferGeometry, degrees: number): Float32Array {
  const at = geometry.getAttribute("position")
  const index = geometry.getIndex()
  const count = index ? index.count : at.count
  const flat = Math.cos(MathUtils.DEG2RAD * degrees)

  const corner = cornersOf(at)

  // Every edge the way its first triangle went round it, until the triangle beyond it turns up.
  const edges = slots(count)
  const from = new Int32Array(count)
  const to = new Int32Array(count)
  const normals = new Float64Array(count * 3)
  const open = new Uint8Array(count)
  let known = 0
  const slotOf = (a: number, b: number) => {
    let slot = mix(corner[a], corner[b], 0) & (edges.length - 1)
    for (; edges[slot] >= 0; slot = (slot + 1) & (edges.length - 1)) {
      const e = edges[slot]
      if (corner[from[e]] === corner[a] && corner[to[e]] === corner[b]) break
    }
    return slot
  }
  const out: number[] = []
  const draw = (a: number, b: number) => out.push(at.getX(a), at.getY(a), at.getZ(a), at.getX(b), at.getY(b), at.getZ(b))
  const tri = [0, 0, 0]
  for (let i = 0; i + 2 < count; i += 3) {
    for (let k = 0; k < 3; k++) tri[k] = index ? index.getX(i + k) : i + k
    const [a, b, c] = tri
    if (corner[a] === corner[b] || corner[b] === corner[c] || corner[c] === corner[a]) continue
    const [ux, uy, uz] = [at.getX(c) - at.getX(b), at.getY(c) - at.getY(b), at.getZ(c) - at.getZ(b)]
    const [vx, vy, vz] = [at.getX(a) - at.getX(b), at.getY(a) - at.getY(b), at.getZ(a) - at.getZ(b)]
    let [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]
    const long = Math.sqrt(nx * nx + ny * ny + nz * nz)
    if (long > 0) [nx, ny, nz] = [nx / long, ny / long, nz / long]
    for (let k = 0; k < 3; k++) {
      const [p, q] = [tri[k], tri[(k + 1) % 3]]
      const back = edges[slotOf(q, p)]
      if (back >= 0 && open[back]) {
        if (nx * normals[back * 3] + ny * normals[back * 3 + 1] + nz * normals[back * 3 + 2] <= flat) draw(p, q)
        open[back] = 0
        continue
      }
      const slot = slotOf(p, q)
      if (edges[slot] >= 0) continue
      edges[slot] = known
      from[known] = p
      to[known] = q
      normals.set([nx, ny, nz], known * 3)
      open[known++] = 1
    }
  }
  for (let e = 0; e < known; e++) if (open[e]) draw(from[e], to[e])
  return new Float32Array(out)
}

/** Where a shape turns away from the eye, `from` in its own mm: the edges between a face it sees and one it doesn't. Pairs of end points, x, y, z each. */
export function turningAway(geometry: BufferGeometry, from: Vector3): number[] {
  const at = geometry.getAttribute("position")
  const index = geometry.getIndex()
  const count = index ? index.count : at.count
  const corner = cornersOf(at)
  const seen = new Map<number, boolean>()
  const out: number[] = []
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()]
  for (let i = 0; i + 2 < count; i += 3) {
    const own = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k))
    ;[a, b, c].forEach((v, k) => v.fromBufferAttribute(at, own[k]))
    const facing = b.sub(a).cross(c.sub(a)).dot(a.sub(from)) < 0
    for (let k = 0; k < 3; k++) {
      const [p, q] = [own[k], own[(k + 1) % 3]]
      const beyond = seen.get(corner[q] * at.count + corner[p])
      if (beyond === undefined) seen.set(corner[p] * at.count + corner[q], facing)
      else if (beyond !== facing) out.push(at.getX(p), at.getY(p), at.getZ(p), at.getX(q), at.getY(q), at.getZ(q))
    }
  }
  return out
}

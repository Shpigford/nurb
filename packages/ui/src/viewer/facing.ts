/**
 * The side a design opens on, when what stands around it would hide it. A light on a wall whose design faces backward
 * opened on a bare wall. The same rule with the same numbers is in `engine/src/nurb/facing.py`, for the pictures and
 * for Assemble: change both together. A shared link's view (share/view.js) uses this one, once it is built again.
 */
const RAYS = 120
const HIDDEN = 0.35
const BETTER = 0.25
const EVEN = 0.1
const NEAR = 0.5

type Way = readonly [number, number, number]
/** Corners of triangles, nine numbers each. */
type Triangles = ArrayLike<number>

/** The same corners as somebody sees them from there: across, up, and toward the eye. */
function facing(triangles: Triangles, [x, y, z]: Way): Float64Array {
  const flat = Math.hypot(x, y)
  const long = Math.hypot(flat, z)
  const out = new Float64Array(triangles.length)
  for (let i = 0; i < out.length; i += 3) {
    const along = (triangles[i] * x + triangles[i + 1] * y) / flat
    out[i] = (triangles[i + 1] * x - triangles[i] * y) / flat
    out[i + 1] = (triangles[i + 2] * flat - along * z) / long
    out[i + 2] = (along * flat + triangles[i + 2] * z) / long
  }
  return out
}

/** Twice the area of a triangle on the picture, more than 0 when it faces the eye. */
const area = (t: Float64Array, i: number) => (t[i + 3] - t[i]) * (t[i + 7] - t[i + 1]) - (t[i + 6] - t[i]) * (t[i + 4] - t[i + 1])

/** How much of the thing shows from there, from 0 to 1, with these others around it. */
export function shownFrom(own: Triangles, others: Triangles, from: Way): number {
  const thing = facing(own, from)
  const around = facing(others, from)
  const faces: number[] = []
  const sizes: number[] = []
  let all = 0
  for (let i = 0; i < thing.length; i += 9) {
    const size = area(thing, i)
    if (size <= 0) continue
    faces.push(i)
    sizes.push((all += size))
  }
  if (!faces.length || !around.length) return 1
  let hidden = 0
  for (let n = 0, f = 0; n < RAYS; n++) {
    while (f < faces.length - 1 && sizes[f] < ((n + 0.5) / RAYS) * all) f++
    // Spread over each face, the same places every time.
    let u = (n * 0.618034) % 1
    let v = (n * 0.754878) % 1
    if (u + v > 1) [u, v] = [1 - u, 1 - v]
    const i = faces[f]
    const at = (k: number) => thing[i + k] + u * (thing[i + 3 + k] - thing[i + k]) + v * (thing[i + 6 + k] - thing[i + k])
    const [px, py, near] = [at(0), at(1), at(2) + NEAR]
    for (let t = 0; t < around.length; t += 9) {
      const d = area(around, t)
      if (Math.abs(d) < 1e-9) continue
      const sx = px - around[t]
      const sy = py - around[t + 1]
      const a = (sx * (around[t + 7] - around[t + 1]) - (around[t + 6] - around[t]) * sy) / d
      const b = ((around[t + 3] - around[t]) * sy - sx * (around[t + 4] - around[t + 1])) / d
      if (a < 0 || b < 0 || a + b > 1) continue
      if (around[t + 2] + a * (around[t + 5] - around[t + 2]) + b * (around[t + 8] - around[t + 2]) <= near) continue
      hidden++
      break
    }
  }
  return 1 - hidden / RAYS
}

/** This side, or the one where the thing shows when this one hides it. */
export function seenFrom(own: Triangles, others: Triangles, from: Way): Way {
  const first = shownFrom(own, others, from)
  if (first >= HIDDEN) return from
  const [x, y, z] = from
  const ways: Way[] = [from, [-x, y, z], [-x, -y, z], [x, -y, z]]
  const shares = [first, ...ways.slice(1).map((way) => shownFrom(own, others, way))]
  const most = Math.max(...shares)
  return most < first + BETTER ? from : ways[shares.findIndex((share) => share >= most - EVEN)]
}

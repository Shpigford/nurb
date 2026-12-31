import { BufferAttribute, BufferGeometry } from "three"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"
import { edgesOf } from "../edges"
import type { Told } from "./way"

/** Faces that meet flatter than this are one curved surface, in radians. */
const CREASE = Math.cos(0.5)

export interface Shape {
  mesh: BufferGeometry
  edges: LineSegmentsGeometry
  lines: Float32Array
  /** The same edges for a computer that draws them one pixel wide. */
  thin?: BufferGeometry
}

/** Loose bits of a line shorter than this, by the size of the shape, are only where a rounding runs out. */
const BIT = 0.05
/** And so is something closed that is smaller than this: one triangle of a rounding, and no hole. */
const DOT = 0.012

/** The lines without such bits, which look like specks. What closes can be much smaller and stays: a hole or an eye. */
export function neat(lines: Float32Array, size: number): Float32Array {
  const ends = Array.from({ length: lines.length / 3 }, (_, i) => `${Math.round(lines[i * 3] * 1e3)},${Math.round(lines[i * 3 + 1] * 1e3)},${Math.round(lines[i * 3 + 2] * 1e3)}`)
  const at = new Map<string, number[]>()
  ends.forEach((end, i) => void (at.get(end)?.push(i >> 1) ?? at.set(end, [i >> 1])))
  const seen = new Set<number>()
  const kept: number[] = []
  for (let first = 0; first < ends.length / 2; first++) {
    if (seen.has(first)) continue
    const one = [first]
    seen.add(first)
    let closes = true
    const [low, high] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]]
    for (let n = 0; n < one.length; n++)
      for (const i of [one[n] * 2, one[n] * 2 + 1]) {
        const meet = at.get(ends[i])!
        if (meet.length < 2) closes = false
        for (let k = 0; k < 3; k++) {
          low[k] = Math.min(low[k], lines[i * 3 + k])
          high[k] = Math.max(high[k], lines[i * 3 + k])
        }
        for (const next of meet) if (!seen.has(next)) (seen.add(next), one.push(next))
      }
    if (Math.hypot(...high.map((top, k) => top - low[k])) > size * (closes ? DOT : BIT)) kept.push(...one)
  }
  const out = new Float32Array(kept.length * 6)
  kept.forEach((n, i) => out.set(lines.subarray(n * 6, n * 6 + 6), i * 6))
  return out
}

/** A shape out of the engine's numbers, smooth where it is round and sharp at its edges. Every corner is there once, which makes this quick. */
export function shapeOf(row: Told["shapes"][number], numbers: ArrayBuffer, tidy = false): Shape {
  const packed = new Uint16Array(numbers, row.corners[0], row.corners[1] * 3)
  const corners = new Float32Array(packed.length)
  for (let i = 0; i < packed.length; i++) corners[i] = (packed[i] / 65535) * row.size
  const faces = new (row.wide ? Uint32Array : Uint16Array)(numbers, row.triangles[0], row.triangles[1] * 3)

  // The direction of each face, and which faces meet in each corner.
  const count = faces.length / 3
  const facing = new Float32Array(faces.length)
  const starts = new Uint32Array(corners.length / 3 + 1)
  for (let f = 0; f < count; f++) {
    const [a, b, c] = [faces[f * 3] * 3, faces[f * 3 + 1] * 3, faces[f * 3 + 2] * 3]
    const [ux, uy, uz] = [corners[b] - corners[a], corners[b + 1] - corners[a + 1], corners[b + 2] - corners[a + 2]]
    const [vx, vy, vz] = [corners[c] - corners[a], corners[c + 1] - corners[a + 1], corners[c + 2] - corners[a + 2]]
    const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]
    const long = Math.hypot(x, y, z) || 1
    facing[f * 3] = x / long
    facing[f * 3 + 1] = y / long
    facing[f * 3 + 2] = z / long
    for (let k = 0; k < 3; k++) starts[faces[f * 3 + k] + 1]++
  }
  for (let i = 1; i < starts.length; i++) starts[i] += starts[i - 1]
  const [next, meet] = [starts.slice(), new Uint32Array(faces.length)]
  for (let i = 0; i < faces.length; i++) meet[next[faces[i]]++] = Math.floor(i / 3)

  const [at, normals] = [new Float32Array(faces.length * 3), new Float32Array(faces.length * 3)]
  for (let i = 0; i < faces.length; i++) {
    const [corner, own] = [faces[i], Math.floor(i / 3) * 3]
    let [x, y, z] = [0, 0, 0]
    for (let k = starts[corner]; k < starts[corner + 1]; k++) {
      const other = meet[k] * 3
      if (facing[own] * facing[other] + facing[own + 1] * facing[other + 1] + facing[own + 2] * facing[other + 2] < CREASE && own !== other) continue
      x += facing[other]
      y += facing[other + 1]
      z += facing[other + 2]
    }
    const long = Math.hypot(x, y, z) || 1
    at.set(corners.subarray(corner * 3, corner * 3 + 3), i * 3)
    normals[i * 3] = x / long
    normals[i * 3 + 1] = y / long
    normals[i * 3 + 2] = z / long
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute("position", new BufferAttribute(at, 3))
  mesh.setAttribute("normal", new BufferAttribute(normals, 3))
  const welded = new BufferGeometry()
  welded.setAttribute("position", new BufferAttribute(corners, 3))
  welded.setIndex(new BufferAttribute(faces, 1))
  const drawn = edgesOf(welded, 25)
  const lines = tidy ? neat(drawn, row.size) : drawn
  return { mesh, edges: new LineSegmentsGeometry().setPositions(lines), lines }
}

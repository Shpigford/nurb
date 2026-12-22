import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Vector3 } from "three"
import { expect, it } from "vitest"
import { handSpot, plug } from "./handEdit"

/** An L: a plate 40 by 20 and 4 high with a wall 4 thick along its back, each face with corners of its own. */
function bracket(): Mesh {
  const outline: [number, number][] = [[0, 0], [20, 0], [20, 30], [16, 30], [16, 4], [0, 4]] // y, z
  const at: number[] = []
  const index: number[] = []
  const quad = (a: number[], b: number[], c: number[], d: number[]) => {
    const n = at.length / 3
    at.push(...a, ...b, ...c, ...d)
    index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  outline.forEach(([y, z], i) => {
    const [y2, z2] = outline[(i + 1) % outline.length]
    quad([0, y, z], [0, y2, z2], [40, y2, z2], [40, y, z])
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new Float32BufferAttribute(at, 3))
  geometry.setIndex(index)
  // Outward on every side of the outline.
  geometry.setIndex(index.flatMap((_, i) => (i % 3 ? [] : [index[i], index[i + 2], index[i + 1]])))
  return new Mesh(geometry)
}
const UP = new Vector3(0, 0, 1)
/** The triangle of a side of the outline, by number. */
const side = (n: number) => n * 2

it("offers a hole on a flat face with room for one", () => {
  const mesh = bracket()
  const hit = handSpot([mesh], mesh, side(4), new Vector3(20, 8, 4), UP, 1)
  expect(hit?.spot).toMatchObject({ kind: "hole", at: [20, 8, 4], normal: [0, 0, 1], tight: false })
})

it("says a spot near the edge of a face is too close, and hides a face that takes no hole at all", () => {
  const mesh = bracket()
  expect(handSpot([mesh], mesh, side(4), new Vector3(20, 1.5, 4), UP, 0.5)?.spot).toMatchObject({ kind: "hole", tight: true })
  const strip = new Mesh(new BoxGeometry(40, 3, 3))
  const top = Array.from({ length: 12 }, (_, t) => t).find((t) => [0, 1, 2].every((k) => strip.geometry.getAttribute("position").getZ(strip.geometry.index!.getX(t * 3 + k)) > 1))!
  expect(handSpot([strip], strip, top, new Vector3(0, 0, 1.5), UP, 0)).toBeNull()
})

it("offers to round an edge that sticks out, and takes an inside corner for the face", () => {
  const mesh = bracket()
  const out = handSpot([mesh], mesh, side(4), new Vector3(20, 0.4, 4), UP, 1)
  expect(out?.spot.kind).toBe("round")
  expect(out!.spot.at[1]).toBeCloseTo(0)
  expect(out!.found.feature.kind).toBe("edge")
  expect(handSpot([mesh], mesh, side(4), new Vector3(20, 15.6, 4), UP, 1)?.spot.kind).toBe("hole")
})

it("finds the other side of an edge on a mesh of another color", () => {
  const whole = bracket()
  const part = (keep: (t: number) => boolean) => {
    const geometry = whole.geometry.clone()
    const index = [...whole.geometry.index!.array]
    geometry.setIndex(index.filter((_, i) => keep(Math.floor(i / 3))))
    return new Mesh(geometry)
  }
  const top = part((t) => t >= 8 && t < 10)
  const rest = part((t) => t < 8 || t >= 10)
  expect(handSpot([top, rest], top, 0, new Vector3(20, 0.2, 4), UP, 1)?.spot.kind).toBe("round")
  expect(handSpot([top], top, 0, new Vector3(20, 0.2, 4), UP, 1)?.spot.kind).toBe("hole")
})

it("does not take the edge where a rounded one runs into its neighbor for a corner", () => {
  // A quarter round of 5 mm drawn with four flat pieces, 22.5 degrees each, between a top and a front.
  const at: number[] = []
  const index: number[] = []
  const strip = (points: [number, number][]) => {
    const n = at.length / 3
    for (const [y, z] of points) at.push(0, y, z, 40, y, z)
    for (let i = 0; i < points.length - 1; i++) index.push(n + i * 2, n + i * 2 + 1, n + i * 2 + 3, n + i * 2, n + i * 2 + 3, n + i * 2 + 2)
  }
  const arc = Array.from({ length: 5 }, (_, i): [number, number] => [5 - 5 * Math.cos((i * Math.PI) / 8), 5 + 5 * Math.sin((i * Math.PI) / 8)])
  strip([[0, 0], [0, 5]])
  strip(arc)
  strip([[5, 10], [30, 10]])
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new Float32BufferAttribute(at, 3))
  geometry.setIndex(index)
  const mesh = new Mesh(geometry)
  const top = index.length / 3 - 2
  const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromArray(at, index[top * 3 + k] * 3))
  const up = b.sub(a).cross(c.sub(a)).normalize()
  expect(up.z).toBeCloseTo(1)
  expect(handSpot([mesh], mesh, top, new Vector3(20, 5.3, 10), up, 1)?.spot.kind).toBe("hole")
})

it("stands the plug square to the face", () => {
  const { rotate, size } = plug([1, 2, 3], [1, 0, 0], 5)
  expect(size.slice(0, 2)).toEqual([5, 5])
  expect(Math.abs(rotate[1])).toBeCloseTo(90)
})

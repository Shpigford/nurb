import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Matrix4, Mesh, Ray, Vector3 } from "three"
import { describe, expect, it } from "vitest"
import { alike, featureAt, holeAlong, measure } from "./measure"

/** A part from faces, each with corners of its own, the way the kernel draws one. */
function solid(...faces: number[][][]): Mesh {
  const position: number[] = []
  const index: number[] = []
  for (const triangles of faces) {
    const at = new Map<string, number>()
    for (const p of triangles) {
      const name = p.join()
      if (!at.has(name)) {
        at.set(name, position.length / 3)
        position.push(...p)
      }
      index.push(at.get(name)!)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3))
  geometry.setIndex(index)
  const mesh = new Mesh(geometry)
  return mesh
}

const quad = (a: number[], b: number[], c: number[], d: number[]) => [a, b, c, a, c, d]

/** A wall round the Z axis through (x, y), facing in like a hole's. The last column is a new one, as a seam is. */
function bore(x: number, y: number, r: number, from = 0, to = 360, z = 10, step = 6): number[][] {
  const at = (deg: number, h: number) => [x + r * Math.cos((deg * Math.PI) / 180), y + r * Math.sin((deg * Math.PI) / 180), h]
  const out: number[][] = []
  for (let d = from; d < to; d += step) out.push(...quad(at(d, 0), at(d, z), at(d + step, z), at(d + step, 0)))
  return out
}

const pick = (mesh: Mesh, triangle: number, point: number[], reach = 0) => {
  const at = mesh.geometry.index!
  const p = mesh.geometry.getAttribute("position")
  const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(p, at.getX(triangle * 3 + k)))
  return featureAt(mesh, triangle, new Vector3(...point), b.sub(a).cross(c.sub(a)).normalize(), reach)
}

describe("what a click is on", () => {
  it("reads a hole's diameter off its wall, whole or in two halves", () => {
    const whole = pick(solid(bore(3, 4, 2.6)), 5, [5.6, 4, 5])
    expect(whole.feature.kind).toBe("hole")
    expect(whole.feature.across).toBeCloseTo(5.2, 3)
    expect(whole.feature.length).toBeCloseTo(10, 4)
    expect(whole.feature.center!.map((n) => +n.toFixed(3))).toEqual([3, 4, 5])
    const halves = pick(solid(bore(0, 0, 2.6, 0, 180), bore(0, 0, 2.6, 180, 360)), 0, [2.6, 0, 5])
    expect(halves.feature.kind).toBe("hole")
    expect(halves.shape.length).toBe(60 * 2 * 9)
  })

  it("calls part of a round wall a groove, and one that faces out a post", () => {
    expect(pick(solid(bore(0, 0, 7.5, 180, 360)), 0, [-7.5, 0, 5]).feature).toMatchObject({ kind: "groove" })
    const out = bore(0, 0, 4)
    for (let i = 0; i < out.length; i += 3) [out[i + 1], out[i + 2]] = [out[i + 2], out[i + 1]]
    expect(pick(solid(out), 0, [4, 0, 5]).feature.kind).toBe("post")
  })

  it("finds every groove like the one that was clicked, and none of another size", () => {
    const left = solid(bore(0, 0, 7.5, 180, 360), bore(20, 0, 7.5, 180, 360), bore(40, 0, 6, 180, 360))
    const right = solid(bore(0, 40, 7.5, 180, 360), bore(20, 40, 7.5, 0, 360))
    expect(alike(pick(left, 0, [-7.5, 0, 5]), [left, right])).toHaveLength(3)
  })

  it("takes an edge or a corner when the click is near one, and the face when it is not", () => {
    const plate = solid(quad([0, 0, 0], [30, 0, 0], [30, 20, 0], [0, 20, 0]))
    expect(pick(plate, 0, [15, 0.4, 0], 1).feature).toMatchObject({ kind: "edge", length: 30 })
    expect(pick(plate, 0, [29.8, 0.2, 0], 1).feature).toMatchObject({ kind: "corner", at: [30, 0, 0] })
    expect(pick(plate, 0, [15, 8, 0], 1).feature.kind).toBe("face")
    expect(pick(plate, 0, [15, 0.4, 0]).feature.kind).toBe("face")
  })

  it("reads a hole's rim as a circle, and never the seam its wall is drawn from", () => {
    const hole = solid(bore(0, 0, 5))
    const rim = pick(hole, 0, [5, 0, 9.9], 0.5)
    expect(rim.feature.kind).toBe("rim")
    expect(rim.feature.across).toBeCloseTo(10, 3)
    expect(pick(hole, 0, [5, 0, 5], 0.5).feature.kind).toBe("hole")
  })

  it("knows the hole from a click on its open middle, and not from one beside it", () => {
    const plate = solid(bore(10, 0, 2.6), bore(-10, 0, 7.5, 180, 360))
    const down = (x: number, y = 0) => holeAlong(new Ray(new Vector3(x, y, 50), new Vector3(0, 0, -1)), [plate])
    expect(down(10.5)!.found.feature.across).toBeCloseTo(5.2, 3)
    expect(down(10.5)!.far).toBeCloseTo(40, 4)
    expect(down(14)).toBeNull()
    expect(down(-10, -3)).toBeNull() // half a wall is a groove, open at the side
  })

  it("falls back to the spot on a surface too large to be one face", () => {
    const mesh = new Mesh(new BoxGeometry(10, 10, 10, 40, 40, 40))
    expect(featureAt(mesh, 0, new Vector3(5, 1, 1), new Vector3(1, 0, 0), 1).feature.kind).toBe("face")
    // Four faces' worth of triangles that share their corners: a scan, as far as a click can tell.
    const scan = new Mesh(new BoxGeometry(10, 10, 10, 110, 110, 1))
    expect(featureAt(scan, 1000, new Vector3(1, 1, 5), new Vector3(0, 0, 1), 1).feature.kind).toBe("spot")
    const loose = new Mesh(new BoxGeometry(10, 10, 10).toNonIndexed())
    expect(featureAt(loose, 0, new Vector3(5, 1, 1), new Vector3(1, 0, 0), 1).feature.kind).toBe("spot")
  })
})

describe("the gap between two", () => {
  const wall = (x: number, z = 0) => quad([x, 0, z], [x, 20, z], [x, 20, z + 10], [x, 0, z + 10])

  it("is the least distance between two walls, wherever on them the clicks were", () => {
    const slot = solid(wall(0), wall(3.35))
    const found = measure(pick(slot, 0, [0, 1, 1]), pick(slot, 2, [3.35, 19, 9]))
    expect(found.gap!.mm).toBeCloseTo(3.35, 5)
    expect(found.gap!.about).toBe(false)
    expect(found.spots).toBeCloseTo(Math.hypot(3.35, 18, 8), 4)
  })

  it("is measured to the corner when the walls do not face each other", () => {
    const steps = solid(wall(0), wall(3, 14))
    expect(measure(pick(steps, 0, [0, 1, 1]), pick(steps, 2, [3, 1, 15])).gap!.mm).toBeCloseTo(5, 5)
  })

  it("is nothing where two shapes run through each other", () => {
    const crossed = solid(wall(0), quad([-5, 5, 5], [5, 5, 5], [5, 15, 5], [-5, 15, 5]))
    expect(measure(pick(crossed, 0, [0, 1, 1]), pick(crossed, 2, [4, 6, 5])).gap!.mm).toBe(0)
  })

  it("says how far apart two holes' centers are too", () => {
    const pair = solid(bore(0, 0, 2.5), bore(20, 0, 2.5))
    const found = measure(pick(pair, 0, [2.5, 0, 5]), pick(pair, 120, [22.5, 0, 5]))
    expect(found.centers).toBeCloseTo(20, 3)
    expect(found.gap!.mm).toBeCloseTo(15, 2)
  })

  it("follows a piece to where it was moved, and says so", () => {
    const [a, b] = [solid(wall(0)), solid(wall(3))]
    a.userData.body = 0
    b.userData.body = 1
    b.applyMatrix4(new Matrix4().makeTranslation(7, 0, 0))
    const found = measure(pick(a, 0, [0, 1, 1]), pick(b, 0, [3, 1, 1]), true)
    expect(found.gap!.mm).toBeCloseTo(10, 5)
    expect(found.moved).toBe(true)
    expect(measure(pick(a, 0, [0, 1, 1]), pick(a, 1, [0, 9, 9]), true)).toMatchObject({ moved: false })
  })
})

import { Matrix4, Triangle, Vector3, type BufferGeometry, type Mesh, type Ray } from "three"

type P = [number, number, number]

/** What a click on the part means: the whole face, edge or hole under it, not only the spot. */
export interface Feature {
  kind: "hole" | "groove" | "post" | "round" | "face" | "curved" | "edge" | "rim" | "arc" | "corner" | "spot"
  /** Where it was clicked, in the part's own mm as the pieces stand. */
  at: P
  normal: P
  /** Across a round one, in mm. */
  across?: number
  /** Along a straight edge, or along the axis of a round one, in mm. */
  length?: number
  /** A round one's axis, and a point on it. */
  axis?: P
  center?: P
  /** The piece it is on: an assembly's piece, a hinged part's body, or -1. */
  piece: number
  /** Drawn triangles stand in for a curve here, so a distance to it is this far off at most, in mm. */
  slack: number
  on: "part" | "object"
}

/** A feature and its shape: triangles, three corners each. An edge's have no width and a corner's no size. */
export interface Found {
  feature: Feature
  mesh: Mesh
  /** In the mesh's own coordinates. */
  shape: Float32Array
}

export interface Measurement {
  first: Feature
  second?: Feature
  /** The least room between the two, and where. */
  gap?: { mm: number; from: P; to: P; about: boolean }
  /** Between the axes of two round ones that run the same way. */
  centers?: number
  /** Between the two spots that were clicked. */
  spots?: number
  /** The two are on pieces that are not where they were built, one from the other. */
  moved?: boolean
}

/** A face with more triangles than this is a scan or a sculpted surface: one spot on it says more than all of it. */
const MOST = 5_000
const SAME = 1e4 // positions a tenth of a micron apart are one corner

interface Faces {
  /** Which face each triangle is on, and each face's triangles. */
  of: Int32Array
  faces: number[][]
  round: Map<number, Round | null>
  border: Map<number, [Vector3, Vector3][]>
}
const known = new WeakMap<BufferGeometry, Faces | null>()

/** The faces the kernel drew. It gives each face corners of its own, so triangles that share a corner share a face. */
export function facesOf(geometry: BufferGeometry): Faces | null {
  if (known.has(geometry)) return known.get(geometry)!
  const { index } = geometry
  let out: Faces | null = null
  if (index) {
    const parent = Int32Array.from({ length: geometry.getAttribute("position").count }, (_, i) => i)
    const root = (i: number) => {
      while (parent[i] !== i) i = parent[i] = parent[parent[i]]
      return i
    }
    for (let i = 0; i < index.count; i += 3) {
      const a = root(index.getX(i))
      parent[root(index.getX(i + 1))] = a
      parent[root(index.getX(i + 2))] = a
    }
    const ids = new Map<number, number>()
    const of = new Int32Array(index.count / 3)
    const faces: number[][] = []
    for (let t = 0; t < of.length; t++) {
      const r = root(index.getX(t * 3))
      let id = ids.get(r)
      if (id === undefined) {
        ids.set(r, (id = faces.length))
        faces.push([])
      }
      of[t] = id
      faces[id].push(t)
    }
    out = { of, faces, round: new Map(), border: new Map() }
  }
  known.set(geometry, out)
  return out
}

export function corners(geometry: BufferGeometry, triangles: number[]): Float32Array {
  const at = geometry.getAttribute("position")
  const index = geometry.index!
  const out = new Float32Array(triangles.length * 9)
  triangles.forEach((t, i) => {
    for (let k = 0; k < 3; k++) {
      const v = index.getX(t * 3 + k)
      out.set([at.getX(v), at.getY(v), at.getZ(v)], i * 9 + k * 3)
    }
  })
  return out
}

const v = (shape: ArrayLike<number>, i: number) => new Vector3(shape[i * 3], shape[i * 3 + 1], shape[i * 3 + 2])

/** The circle through these points in a plane, by least squares: center, radius and how far the worst one is off it. */
function circle(points: [number, number][]): { x: number; y: number; r: number; off: number } | null {
  const n = points.length
  const mx = points.reduce((s, p) => s + p[0], 0) / n
  const my = points.reduce((s, p) => s + p[1], 0) / n
  let [uu, uv, vv, uz, vz] = [0, 0, 0, 0, 0]
  for (const [x, y] of points) {
    const [a, b] = [x - mx, y - my]
    const z = a * a + b * b
    uu += a * a
    uv += a * b
    vv += b * b
    uz += a * z
    vz += b * z
  }
  const det = uu * vv - uv * uv
  if (det < 1e-9 * (uu + vv) ** 2) return null
  const [cx, cy] = [(uz * vv - vz * uv) / det / 2, (vz * uu - uz * uv) / det / 2]
  const r = Math.sqrt(cx * cx + cy * cy + (uu + vv) / n)
  const off = Math.max(...points.map(([x, y]) => Math.abs(Math.hypot(x - mx - cx, y - my - cy) - r)))
  return { x: cx + mx, y: cy + my, r, off }
}

interface Round {
  axis: Vector3
  /** The point of the axis nearest the origin, so two faces of one hole have the same. */
  foot: Vector3
  radius: number
  /** Material is outside it, as round a hole. */
  hollow: boolean
  lo: number
  hi: number
  /** How far round it goes, in degrees. */
  turn: number
  /** The widest step between two corners of it, in degrees. */
  step: number
}

/** The cylinder these triangles are drawn from, or null when they are anything else. */
function roundOf(shape: Float32Array): Round | null {
  const n = shape.length / 9
  if (n > MOST) return null
  const normals: Vector3[] = []
  let widest = 0
  const areas: number[] = []
  for (let t = 0; t < n; t++) {
    const [a, b, c] = [v(shape, t * 3), v(shape, t * 3 + 1), v(shape, t * 3 + 2)]
    const normal = b.sub(a).cross(c.sub(a))
    areas.push(normal.length())
    widest = Math.max(widest, areas[t])
    normals.push(normal.normalize())
  }
  // A sliver's normal is mostly rounding.
  const sure = normals.filter((_, t) => areas[t] > widest * 1e-3)
  let axis = new Vector3()
  for (const normal of sure) {
    const cross = new Vector3().crossVectors(sure[0], normal)
    if (cross.lengthSq() > axis.lengthSq()) axis = cross
  }
  if (axis.length() < 0.05) return null // flat, or so nearly that no circle can be read off it
  axis.normalize()
  const lead = [axis.x, axis.y, axis.z].find((c) => Math.abs(c) > 1e-3)!
  if (lead < 0) axis.negate()
  if (sure.some((normal) => Math.abs(normal.dot(axis)) > 0.004)) return null
  const one = new Vector3().crossVectors(axis, Math.abs(axis.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0)).normalize()
  const two = new Vector3().crossVectors(axis, one)
  const points: [number, number][] = []
  let [lo, hi] = [Infinity, -Infinity]
  for (let i = 0; i < n * 3; i++) {
    const p = v(shape, i)
    points.push([p.dot(one), p.dot(two)])
    lo = Math.min(lo, p.dot(axis))
    hi = Math.max(hi, p.dot(axis))
  }
  const found = circle(points)
  if (!found || found.off > 0.005 + found.r * 5e-4) return null
  const angles = [...new Set(points.map(([x, y]) => Math.round((Math.atan2(y - found.y, x - found.x) * 18000) / Math.PI) / 100))].sort((a, b) => a - b)
  if (angles.length < 4) return null
  const steps = angles.map((a, i) => (angles[(i + 1) % angles.length] - a + 360) % 360 || 360).sort((a, b) => b - a)
  // All the way round, the widest step is one like the rest. Part of the way, it is the part that is missing.
  const whole = steps[0] < 60 && steps[0] < steps[1] * 1.8
  const middle = v(shape, 0).add(v(shape, 1)).add(v(shape, 2)).divideScalar(3)
  const foot = one.clone().multiplyScalar(found.x).addScaledVector(two, found.y)
  const out = middle.sub(foot)
  out.addScaledVector(axis, -out.dot(axis))
  return { axis, foot, radius: found.r, hollow: normals[0].dot(out) < 0, lo, hi, turn: whole ? 360 : 360 - steps[0], step: whole ? steps[0] : steps[1] }
}

export function roundAt(geometry: BufferGeometry, all: Faces, id: number): Round | null {
  if (!all.round.has(id)) all.round.set(id, all.faces[id].length > MOST ? null : roundOf(corners(geometry, all.faces[id])))
  return all.round.get(id)!
}

const coaxial = (a: Round, b: Round) =>
  a.hollow === b.hollow && Math.abs(a.radius - b.radius) < 0.01 && Math.abs(a.axis.dot(b.axis)) > 0.99999 && a.foot.distanceTo(b.foot) < 0.01

const arr = (p: Vector3): P => [p.x, p.y, p.z]

/** A corner's place, so two faces that meet there agree on it. */
const key = (p: Vector3) => `${Math.round(p.x * SAME)},${Math.round(p.y * SAME)},${Math.round(p.z * SAME)}`

type Line = [Vector3, Vector3]

/** The edges round these triangles. A full cylinder is drawn cut open along a line that is not an edge, so a
 * side both ends of which turn up twice is left out. */
export function borderOf(shape: Float32Array): Line[] {
  const sides = new Map<string, { line: Line; times: number }>()
  for (let t = 0; t < shape.length / 9; t++) {
    const tri = [v(shape, t * 3), v(shape, t * 3 + 1), v(shape, t * 3 + 2)]
    for (let k = 0; k < 3; k++) {
      const line: Line = [tri[k], tri[(k + 1) % 3]]
      const [a, b] = line.map(key)
      if (a === b) continue
      const name = a < b ? `${a}|${b}` : `${b}|${a}`
      const was = sides.get(name)
      if (was) was.times++
      else sides.set(name, { line, times: 1 })
    }
  }
  return [...sides.values()].filter((s) => s.times === 1).map((s) => s.line)
}

export function nearestOn([a, b]: Line, p: Vector3): Vector3 {
  const along = b.clone().sub(a)
  const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(along) / (along.lengthSq() || 1)))
  return a.clone().addScaledVector(along, t)
}

/** The whole edge a piece of border belongs to: a straight run, or a curve followed while it bends gently. */
function edgeFrom(border: Line[], start: Line): { points: Vector3[]; curved: boolean } {
  const at = new Map<string, Line[]>()
  for (const line of border) for (const p of line) at.set(key(p), [...(at.get(key(p)) ?? []), line])
  const next = (end: Vector3, from: Line): Line | null => {
    const others = (at.get(key(end)) ?? []).filter((l) => l !== from)
    if (others.length !== 1) return null
    const [a, b] = others[0]
    return key(a) === key(end) ? [a, b] : [b, a]
  }
  const way = ([a, b]: Line) => b.clone().sub(a).normalize()
  const bend = (a: Line, b: Line) => (Math.acos(Math.max(-1, Math.min(1, way(a).dot(way(b))))) * 180) / Math.PI
  const size = ([a, b]: Line) => a.distanceTo(b)
  const flip = ([a, b]: Line): Line => [b, a]
  // One step of a curve has a step like it beside it. A straight edge that runs into a curve does not.
  const curved = [start, flip(start)].some((line) => {
    const to = next(line[1], start)
    return !!to && bend(line, to) > 0.3 && bend(line, to) < 25 && size(to) < size(line) * 3 && size(line) < size(to) * 3
  })
  const follow = (line: Line): Vector3[] => {
    const out: Vector3[] = []
    let from = start
    let now = line
    for (let i = 0; i < border.length; i++) {
      const shared = (at.get(key(now[1])) ?? []).filter((l) => l !== from)
      const to = next(now[1], from)
      if (!to || shared[0] === start) break
      const turned = bend(now, to)
      if (curved ? turned > 25 || size(to) > size(now) * 3 : turned > 0.5) break
      out.push(to[1])
      from = shared[0]
      now = to
    }
    return out
  }
  const ahead = follow(start)
  const closed = curved && ahead.length > 0 && key(ahead[ahead.length - 1]) === key(start[0])
  return { points: closed ? [start[0], start[1], ...ahead] : [...follow(flip(start)).reverse(), start[0], start[1], ...ahead], curved }
}

/** Lines as triangles with no width, which is all a distance needs. */
const thin = (points: Vector3[]) =>
  new Float32Array(points.length > 1 ? points.slice(1).flatMap((p, i) => [...arr(points[i]), ...arr(p), ...arr(p)]) : [0, 1, 2].flatMap(() => arr(points[0])))

const straight = (points: Vector3[]) => points[0].distanceTo(points[points.length - 1])

/**
 * What is under a click. `reach` is how near an edge or a corner counts as clicking it, in mm
 * where the click landed; 0 asks for faces only.
 */
export function featureAt(mesh: Mesh, triangle: number, point: Vector3, normal: Vector3, reach: number, on: Feature["on"] = "part"): Found {
  const { geometry } = mesh
  const { piece, body } = mesh.userData
  mesh.updateMatrix()
  const base = { at: arr(point.clone().applyMatrix4(mesh.matrix)), normal: arr(normal.clone().transformDirection(mesh.matrix)), piece: (piece?.index ?? body ?? -1) as number, slack: 0, on }
  const place = (p: Vector3) => arr(p.clone().applyMatrix4(mesh.matrix))
  const spot = (): Found => ({ feature: { ...base, kind: "spot" }, mesh, shape: thin([point]) })
  const all = facesOf(geometry)
  if (!all) return spot()
  const id = all.of[triangle]
  if (id === undefined || all.faces[id].length > MOST) return spot()
  const shape = corners(geometry, all.faces[id])

  if (reach > 0) {
    let best: { line: Line; far: number } | null = null
    if (!all.border.has(id)) all.border.set(id, borderOf(shape))
    const border = all.border.get(id)!
    for (const line of border) {
      const far = nearestOn(line, point).distanceTo(point)
      if (far <= reach && (!best || far < best.far)) best = { line, far }
    }
    if (best) {
      const { points, curved } = edgeFrom(border, best.line)
      const corner = [points[0], points[points.length - 1]].find((p) => p.distanceTo(point) <= reach)
      const closed = key(points[0]) === key(points[points.length - 1])
      if (corner && !closed && straight(points) > reach * 3) {
        return { feature: { ...base, kind: "corner", at: place(corner) }, mesh, shape: thin([corner]) }
      }
      if (!curved) return { feature: { ...base, kind: "edge", length: straight(points) }, mesh, shape: thin(points) }
      const [a, b, c] = [points[0], points[Math.floor(points.length / 3)], points[Math.floor((points.length * 2) / 3)]]
      const axis = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
      const one = b.clone().sub(a).normalize()
      const two = new Vector3().crossVectors(axis, one)
      const ring = axis.lengthSq() ? circle(points.map((p) => [p.dot(one), p.dot(two)])) : null
      const flat = points.every((p) => Math.abs(p.clone().sub(a).dot(axis)) < 0.01)
      const step = Math.max(...points.slice(1).map((p, i) => p.distanceTo(points[i])))
      const length = points.slice(1).reduce((n, p, i) => n + p.distanceTo(points[i]), 0)
      if (ring && flat && ring.off < 0.005 + ring.r * 5e-4) {
        const center = one.clone().multiplyScalar(ring.x).addScaledVector(two, ring.y).addScaledVector(axis, a.dot(axis))
        const slack = ring.r - Math.sqrt(Math.max(0, ring.r ** 2 - (step / 2) ** 2))
        return {
          feature: { ...base, kind: closed ? "rim" : "arc", across: ring.r * 2, axis: arr(axis.transformDirection(mesh.matrix)), center: place(center), slack }, mesh, shape: thin(points),
        }
      }
      return { feature: { ...base, kind: "arc", length, slack: step / 8 }, mesh, shape: thin(points) }
    }
  }

  const round = roundAt(geometry, all, id)
  if (round) {
    // A hole can come as two half walls. They are one hole when they share an axis and lie side by side.
    const walls = all.faces.flatMap((_, i) => {
      const other = roundAt(geometry, all, i)
      return other && coaxial(round, other) && other.lo < round.hi - 0.01 && other.hi > round.lo + 0.01 ? [{ i, other }] : []
    })
    const turn = Math.min(360, walls.reduce((n, w) => n + w.other.turn, 0))
    const full = turn > 350
    const [lo, hi] = [Math.min(...walls.map((w) => w.other.lo)), Math.max(...walls.map((w) => w.other.hi))]
    return {
      feature: {
        ...base,
        kind: round.hollow ? (full ? "hole" : "groove") : full ? "post" : "round",
        across: round.radius * 2,
        length: hi - lo,
        axis: arr(round.axis.clone().transformDirection(mesh.matrix)),
        center: place(round.foot.clone().addScaledVector(round.axis, (lo + hi) / 2)),
        slack: round.radius * (1 - Math.cos((round.step * Math.PI) / 360)),
      },
      mesh,
      shape: walls.length > 1 ? corners(geometry, walls.flatMap((w) => all.faces[w.i])) : shape,
    }
  }
  let flat = true
  for (let i = 0; flat && i < shape.length / 3; i++) flat = Math.abs(v(shape, i).sub(point).dot(normal)) < 0.005
  return { feature: { ...base, kind: flat ? "face" : "curved", slack: flat ? 0 : 0.1 }, mesh, shape }
}

/** The clicked place alone, for a surface that says nothing as a whole. */
export function asSpot({ feature, mesh }: Found): Found {
  const local = new Vector3(...feature.at).applyMatrix4(mesh.matrix.clone().invert())
  return { feature: { ...feature, kind: "spot" }, mesh, shape: thin([local]) }
}

/** The hole a ray goes into the mouth of, for a click on its middle, where there is no wall to hit: the
 * hole, how far along the ray its mouth is, and how wide it is there. `ray` is in the part's own mm. */
export function holeAlong(ray: Ray, meshes: Mesh[]): { found: Found; far: number } | null {
  let best: { mesh: Mesh; triangle: number; far: number } | null = null
  for (const mesh of meshes) {
    mesh.updateMatrix()
    const local = ray.clone().applyMatrix4(mesh.matrix.clone().invert())
    // A ray into a hole goes through the box of what the hole is in. Sorting a mesh into its
    // faces takes a moment the first time, so only the few the ray can meet are.
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    if (!local.intersectsBox(mesh.geometry.boundingBox!)) continue
    const all = facesOf(mesh.geometry)
    if (!all || all.faces.length > 4000) continue
    all.faces.forEach((triangles, id) => {
      const round = roundAt(mesh.geometry, all, id)
      if (!round?.hollow) return
      const slope = local.direction.dot(round.axis)
      if (Math.abs(slope) < 0.05) return
      const mouth = slope < 0 ? round.hi : round.lo
      const far = (mouth - local.origin.dot(round.axis)) / slope
      if (far <= 0 || (best && far >= best.far)) return
      const at = local.at(far, new Vector3())
      if (at.sub(round.foot).addScaledVector(round.axis, -mouth).length() < round.radius) best = { mesh, triangle: triangles[0], far }
    })
  }
  const hit = best as { mesh: Mesh; triangle: number; far: number } | null
  if (!hit) return null
  const at = ray.at(hit.far, new Vector3()).applyMatrix4(hit.mesh.matrix.clone().invert())
  const found = featureAt(hit.mesh, hit.triangle, at, new Vector3(0, 0, 1), 0)
  return found.feature.kind === "hole" ? { found: { ...found, feature: { ...found.feature, normal: arr(ray.direction.clone().negate()) } }, far: hit.far } : null
}

/** Every round feature like this one, on any piece: the same way round, the same size. Itself for anything else. */
export function alike(found: Found, meshes: Mesh[]): Found[] {
  const { kind, across, length } = found.feature
  if (across === undefined || !["hole", "groove", "post", "round"].includes(kind)) return [found]
  const out: Found[] = []
  for (const mesh of meshes) {
    const all = facesOf(mesh.geometry)
    if (!all || all.faces.length > 4000) continue
    const seen = new Set<number>()
    all.faces.forEach((triangles, id) => {
      const round = seen.has(id) ? null : roundAt(mesh.geometry, all, id)
      if (!round || Math.abs(round.radius * 2 - across) > 0.01) return
      const at = corners(mesh.geometry, triangles.slice(0, 1))
      const middle = v(at, 0).add(v(at, 1)).add(v(at, 2)).divideScalar(3)
      const other = featureAt(mesh, triangles[0], middle, new Vector3(0, 0, 1), 0)
      // One hole's walls are found from any of them, so count it once.
      all.faces.forEach((_, i) => {
        const wall = roundAt(mesh.geometry, all, i)
        if (wall && coaxial(round, wall) && wall.lo < round.hi - 0.01 && wall.hi > round.lo + 0.01) seen.add(i)
      })
      // Half as long again is another feature that happens to be as wide.
      const near = Math.max(other.feature.length!, length!) < Math.min(other.feature.length!, length!) * 1.5
      if (other.feature.kind === kind && near) out.push(other)
    })
  }
  return out.length ? out : [found]
}

const _a = new Vector3()
const _b = new Vector3()

/** The nearest points of two lines, each from its first end to its second. */
function betweenLines(p: Vector3, q: Vector3, r: Vector3, s: Vector3): [Vector3, Vector3] {
  const d = q.clone().sub(p)
  const e = s.clone().sub(r)
  const f = p.clone().sub(r)
  const [a, c, g] = [d.lengthSq(), e.lengthSq(), e.dot(f)]
  const clamp = (n: number) => Math.max(0, Math.min(1, n))
  let [t, u] = [0, 0]
  if (a < 1e-12) u = c < 1e-12 ? 0 : clamp(g / c)
  else {
    const h = d.dot(f)
    if (c < 1e-12) t = clamp(-h / a)
    else {
      const b = d.dot(e)
      const det = a * c - b * b
      t = det > 1e-12 ? clamp((b * g - h * c) / det) : 0
      u = (b * t + g) / c
      if (u < 0) {
        u = 0
        t = clamp(-h / a)
      } else if (u > 1) {
        u = 1
        t = clamp((b - h) / a)
      }
    }
  }
  return [d.multiplyScalar(t).add(p), e.multiplyScalar(u).add(r)]
}

/** Where a line goes through a triangle, or null. */
function through(a: Vector3, b: Vector3, tri: Triangle): Vector3 | null {
  const n = tri.getNormal(new Vector3())
  if (!n.lengthSq()) return null
  const [from, to] = [_a.copy(a).sub(tri.a).dot(n), _b.copy(b).sub(tri.a).dot(n)]
  if (from * to > 0 || from === to) return null
  const at = a.clone().lerp(b, from / (from - to))
  return tri.containsPoint(at) ? at : null
}

function betweenTriangles(p: Triangle, q: Triangle, best: number): { far: number; from: Vector3; to: Vector3 } | null {
  const [ps, qs] = [[p.a, p.b, p.c], [q.a, q.b, q.c]]
  let out: { far: number; from: Vector3; to: Vector3 } | null = null
  const take = (from: Vector3, to: Vector3) => {
    const far = from.distanceTo(to)
    if (far < (out?.far ?? best)) out = { far, from: from.clone(), to: to.clone() }
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) take(...betweenLines(ps[i], ps[(i + 1) % 3], qs[j], qs[(j + 1) % 3]))
    const [onto, into] = [through(ps[i], ps[(i + 1) % 3], q), through(qs[i], qs[(i + 1) % 3], p)]
    if (onto) take(onto, onto)
    if (into) take(into, into)
  }
  const flat = (t: Triangle) => t.getArea() < 1e-9
  if (!flat(q)) for (const at of ps) take(at, q.closestPointToPoint(at, new Vector3()))
  if (!flat(p)) for (const at of qs) take(p.closestPointToPoint(at, new Vector3()), at)
  return out
}

interface Boxed {
  tri: Triangle
  lo: P
  hi: P
}

function boxed(shape: Float32Array, place: Matrix4): Boxed[] {
  return Array.from({ length: shape.length / 9 }, (_, t) => {
    const [a, b, c] = [0, 1, 2].map((k) => v(shape, t * 3 + k).applyMatrix4(place))
    const lo = a.clone().min(b).min(c)
    const hi = a.clone().max(b).max(c)
    return { tri: new Triangle(a, b, c), lo: arr(lo), hi: arr(hi) }
  })
}

/** How far apart two boxes are at least, squared. */
const apart = (a: Boxed, b: Boxed) => {
  let sum = 0
  for (let k = 0; k < 3; k++) sum += Math.max(0, a.lo[k] - b.hi[k], b.lo[k] - a.hi[k]) ** 2
  return sum
}

/** The least distance between two shapes, and the two points it is between. */
export function gapBetween(one: Found, two: Found): { mm: number; from: P; to: P } {
  one.mesh.updateMatrix()
  two.mesh.updateMatrix()
  const [as, bs] = [boxed(one.shape, one.mesh.matrix), boxed(two.shape, two.mesh.matrix)]
  const whole: Boxed = {
    tri: bs[0].tri,
    lo: [0, 1, 2].map((k) => Math.min(...bs.map((b) => b.lo[k]))) as P,
    hi: [0, 1, 2].map((k) => Math.max(...bs.map((b) => b.hi[k]))) as P,
  }
  // The likely ones first, so the rest are ruled out by their boxes.
  const order = as.map((a) => ({ a, far: apart(a, whole) })).sort((x, y) => x.far - y.far)
  let best = { far: Infinity, from: as[0].tri.a, to: bs[0].tri.a }
  for (const { a, far } of order) {
    if (far >= best.far ** 2) break
    for (const b of bs) {
      if (apart(a, b) >= best.far ** 2) continue
      best = betweenTriangles(a.tri, b.tri, best.far) ?? best
    }
  }
  return { mm: best.far, from: arr(best.from), to: arr(best.to) }
}

/** What there is to say about one feature, or about two. */
export function measure(first: Found, second?: Found, moved = false): Measurement {
  if (!second) return { first: first.feature }
  const [a, b] = [first.feature, second.feature]
  const spots = new Vector3(...a.at).distanceTo(new Vector3(...b.at))
  // The same face twice is two spots on it.
  const same = first.mesh === second.mesh && first.shape.length === second.shape.length && first.shape.every((n, i) => n === second.shape[i])
  const gap = same ? { mm: spots, from: a.at, to: b.at } : gapBetween(first, second)
  const out: Measurement = { first: a, second: b, spots, gap: { ...gap, about: !same && a.slack + b.slack > 0.02 }, moved: moved && a.piece !== b.piece }
  if (a.axis && b.axis && a.center && b.center && !same) {
    const axis = new Vector3(...a.axis)
    if (Math.abs(axis.dot(new Vector3(...b.axis))) > 0.9999) {
      const off = new Vector3(...b.center).sub(new Vector3(...a.center))
      out.centers = off.addScaledVector(axis, -off.dot(axis)).length()
    }
  }
  return out
}

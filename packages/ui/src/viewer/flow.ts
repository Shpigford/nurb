import { Box3, BufferAttribute, Color, Vector3, type Mesh, type MeshStandardMaterial, type Object3D } from "three"
import { meshesOf } from "./scene"
import { WATER } from "./water"

/** Something that runs through a tube on the stage: which piece, from the end that is nearest to which other piece, and for how long. */
export interface Flow {
  piece: number
  from: number
  seconds: number
  /** A new one each time it runs. */
  key: string | number
}

/** How far each corner of a tube is from its start, along the tube, from 0 to 1. */
export function alongTube(positions: ArrayLike<number>, index: ArrayLike<number> | null, start: [number, number, number]): Float32Array {
  const count = positions.length / 3
  // Triangles that touch have their corners in the same place, and not the same corners.
  const same = new Map<string, number>()
  const spot = new Int32Array(count)
  const at: number[][] = []
  for (let n = 0; n < count; n++) {
    const p = [positions[3 * n], positions[3 * n + 1], positions[3 * n + 2]]
    const key = p.map((v) => Math.round(v * 100)).join()
    const known = same.get(key)
    spot[n] = known ?? at.length
    if (known === undefined) {
      same.set(key, at.length)
      at.push(p)
    }
  }
  const next: [number, number][][] = at.map(() => [])
  const corners = index ? index.length : count
  for (let t = 0; t < corners; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => spot[index ? index[t + k] : t + k])
    for (const [i, j] of [[a, b], [b, c], [c, a]]) {
      const long = Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1], at[i][2] - at[j][2])
      next[i].push([j, long])
      next[j].push([i, long])
    }
  }
  const far = new Float64Array(at.length).fill(Infinity)
  let first = 0
  at.forEach((p, n) => {
    if (Math.hypot(p[0] - start[0], p[1] - start[1], p[2] - start[2]) < Math.hypot(at[first][0] - start[0], at[first][1] - start[1], at[first][2] - start[2])) first = n
  })
  far[first] = 0
  // Shortest ways with a heap.
  const heap: [number, number][] = [[0, first]]
  const less = (a: number, b: number) => heap[a][0] < heap[b][0]
  const swap = (a: number, b: number) => ([heap[a], heap[b]] = [heap[b], heap[a]])
  while (heap.length) {
    const [long, here] = heap[0]
    const last = heap.pop()!
    if (heap.length) {
      heap[0] = last
      for (let n = 0; ; ) {
        const child = 2 * n + 1
        if (child >= heap.length) break
        const least = child + 1 < heap.length && less(child + 1, child) ? child + 1 : child
        if (!less(least, n)) break
        swap(least, n)
        n = least
      }
    }
    if (long > far[here]) continue
    for (const [to, step] of next[here]) {
      if (long + step >= far[to]) continue
      far[to] = long + step
      heap.push([far[to], to])
      for (let n = heap.length - 1; n && less(n, (n - 1) >> 1); n = (n - 1) >> 1) swap(n, (n - 1) >> 1)
    }
  }
  const longest = far.reduce((most, v) => (Number.isFinite(v) ? Math.max(most, v) : most), 0) || 1
  return Float32Array.from(spot, (n) => Math.min(far[n] / longest, 1))
}

/** Gets a tube ready. The answer paints it up to `reach`, from 0 to 1. Null when these pieces aren't there. */
export function flowing(group: Object3D, { piece, from }: Flow): ((reach: number) => void) | null {
  const tubes = meshesOf(group, piece) as Mesh[]
  const source = new Box3()
  for (const mesh of meshesOf(group, from)) source.expandByObject(mesh)
  if (!tubes.length || source.isEmpty()) return null
  const paints = tubes.map((mesh) => {
    const geometry = mesh.geometry
    if (!geometry.getAttribute("along")) {
      const start = mesh.worldToLocal(source.getCenter(new Vector3()))
      geometry.setAttribute("along", new BufferAttribute(alongTube(geometry.getAttribute("position").array, geometry.index?.array ?? null, [start.x, start.y, start.z]), 1))
    }
    const material = mesh.material as MeshStandardMaterial
    const reach = (material.userData.reach ??= { value: 0 }) as { value: number }
    if (!material.userData.flows) {
      material.userData.flows = true
      material.onBeforeCompile = (shader) => {
        shader.uniforms.reach = reach
        shader.uniforms.water = { value: new Color(WATER) }
        shader.vertexShader = `attribute float along;\nvarying float vAlong;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = along;")
        shader.fragmentShader = `uniform float reach;\nuniform vec3 water;\nvarying float vAlong;\n${shader.fragmentShader}`.replace("#include <color_fragment>", "#include <color_fragment>\nif (vAlong < reach) diffuseColor.rgb = water;")
      }
      material.needsUpdate = true
    }
    return reach
  })
  return (value) => paints.forEach((paint) => (paint.value = value))
}

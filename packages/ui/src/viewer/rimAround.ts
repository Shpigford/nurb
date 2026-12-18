import { type Camera, type Mesh, type Plane, Vector3 } from "three"

/** Every triangle of the meshes as the six numbers of its corners on screen, in px. */
export function flatten(meshes: Mesh[], camera: Camera, box: { left: number; top: number; width: number; height: number }, cut: Plane | null): number[] {
  const out: number[] = []
  for (const mesh of meshes) {
    const { index, attributes } = mesh.geometry
    const at = attributes.position!
    const xs = new Float32Array(at.count)
    const ys = new Float32Array(at.count)
    const spot = new Vector3()
    for (let i = 0; i < at.count; i++) {
      spot.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld)
      const gone = cut && cut.distanceToPoint(spot) < 0
      spot.project(camera)
      // Cut away, or behind the camera.
      xs[i] = gone || spot.z > 1 ? NaN : box.left + ((spot.x + 1) / 2) * box.width
      ys[i] = box.top + ((1 - spot.y) / 2) * box.height
    }
    const count = index ? index.count : at.count
    for (let i = 0; i + 2 < count; i += 3) {
      const [a, b, c] = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2]
      if (!Number.isNaN(xs[a]! + xs[b]! + xs[c]!)) out.push(xs[a]!, ys[a]!, xs[b]!, ys[b]!, xs[c]!, ys[c]!)
    }
  }
  return out
}

/**
 * A click through a hole meets nothing, though the person means the hole. With the part on
 * every side of the click, the nearest edge around it is what they pointed at. Gives the way
 * to that edge and how far it is, in px.
 */
export function rimAround(triangles: number[], x: number, y: number): { off: number; way: [number, number] } | undefined {
  const ways = Array.from({ length: 8 }, (_, turn): [number, number] => [Math.cos((turn * Math.PI) / 4), Math.sin((turn * Math.PI) / 4)])
  const off = ways.map(() => Infinity)
  for (let i = 0; i < triangles.length; i += 6) {
    for (let side = 0; side < 6; side += 2) {
      const ax = triangles[i + side]! - x
      const ay = triangles[i + side + 1]! - y
      const bx = triangles[i + ((side + 2) % 6)]! - x
      const by = triangles[i + ((side + 3) % 6)]! - y
      for (let way = 0; way < 8; way++) {
        const [dx, dy] = ways[way]!
        // How far each end lies to the side of the line going out from the click.
        const a = ax * dy - ay * dx
        const b = bx * dy - by * dx
        if (a > 0 === b > 0) continue
        const t = a / (a - b)
        const far = (ax + (bx - ax) * t) * dx + (ay + (by - ay) * t) * dy
        if (far > 0 && far < off[way]!) off[way] = far
      }
    }
  }
  const near = Math.min(...off)
  return off.includes(Infinity) ? undefined : { off: near, way: ways[off.indexOf(near)]! }
}

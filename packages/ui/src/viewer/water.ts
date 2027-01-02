import { BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial } from "three"

export const WATER = 0x58b4f0

/** Water that stands in a design: how high in each cell of a map from above, and how deep it is there. Both are NaN where none is. */
export type StandingWater = { corner: [number, number]; side: number; tall: number; wide: number; level: Float32Array; deep: Float32Array }

/** The same as the engine sends it. */
export function standingWater(said: { corner: [number, number]; side: number; tall: number; wide: number; rows: string }): StandingWater {
  const all = new Float32Array(Uint8Array.from(atob(said.rows), (c) => c.charCodeAt(0)).buffer)
  const { corner, side, tall, wide } = said
  return { corner, side, tall, wide, level: all.subarray(0, tall * wide), deep: all.subarray(tall * wide) }
}

/** Its surface, drawn in the design. Nothing measures, prints or picks it. */
export function waterMesh({ corner, side, tall, wide, level }: StandingWater): Mesh<BufferGeometry, MeshStandardMaterial> {
  const at = new Int32Array(level.length).fill(-1)
  const spots: number[] = []
  const corners: number[] = []
  level.forEach((z, n) => {
    if (Number.isNaN(z)) return
    at[n] = spots.length / 3
    spots.push(corner[0] + (n % wide) * side, corner[1] + Math.floor(n / wide) * side, z)
  })
  for (let y = 0; y + 1 < tall; y++) {
    for (let x = 0; x + 1 < wide; x++) {
      const [a, b, c, d] = [y * wide + x, y * wide + x + 1, (y + 1) * wide + x + 1, (y + 1) * wide + x].map((n) => at[n])
      // Two hollows side by side can stand at different heights, and no water hangs between them.
      const all = [a, b, c, d]
      if (all.some((n) => n < 0)) continue
      const heights = all.map((n) => spots[3 * n + 2])
      if (Math.max(...heights) - Math.min(...heights) > side) continue
      corners.push(a, b, c, a, c, d)
    }
  }
  const shape = new BufferGeometry()
  shape.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3))
  shape.setIndex(corners)
  shape.computeVertexNormals()
  const mesh = new Mesh(shape, new MeshStandardMaterial({ color: WATER, transparent: true, opacity: 0.72, roughness: 0.15, metalness: 0, depthWrite: false }))
  mesh.name = "water"
  mesh.raycast = () => {}
  return mesh
}

/** Lets it rise from the deepest place to where it stands, for `part` from 0 to 1. */
export function raiseWater(mesh: Mesh<BufferGeometry, MeshStandardMaterial>, { level, deep }: StandingWater, part: number): void {
  const most = deep.reduce((a, b) => (b > a ? b : a), 0)
  const spots = mesh.geometry.getAttribute("position") as BufferAttribute
  let n = 0
  level.forEach((z, cell) => {
    if (Number.isNaN(z)) return
    // Just under the floor where it hasn't got to yet, so that the floor hides it.
    spots.setZ(n++, z - Math.min((1 - part) * most, deep[cell] + 0.05))
  })
  spots.needsUpdate = true
}

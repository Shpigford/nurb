import type { BufferGeometry } from "three"

/**
 * What the pieces of a set wear when nobody chose their colors: the biggest is slate, the other big ones are light gray and
 * the small ones are the print's own orange. A chosen color changes its own piece and no other. The 3D view and a shared
 * link's view (share/view.js) both ask here, and the engine has the same rule in `engine/src/nurb/tints.py`:
 * `engine/tests/tints.json` holds them together, so change both.
 */
export const ORANGE = 0xff5230
export const SLATE = 0x6f7b8b
export const LIGHT = 0xd5dae0

/** From this much of the biggest piece's surface on, a piece is a big one. */
const BIG = 0.3
/** Two surfaces this close are the same size: a turned copy gets other triangles, and Python rounds in other places. */
const SAME = 0.01

/** One mesh of a build: the paint its name says, the piece it is of, and its surface in mm², 0 for what is bought. */
export interface Worn {
  paint: string
  piece?: { part: string; index: number }
  surface: number
}

/** The surface of a mesh in mm², without what is bought in it: that comes in colors of its own, and has no say. */
export function surfaceOf(geometry: BufferGeometry, placed?: { faces: number; how?: string }[]): number {
  const at = geometry.attributes.position
  const corner = (n: number) => (geometry.index ? geometry.index.getX(n) : n)
  const faces = (geometry.index ?? at).count / 3
  let [sum, face] = [0, 0]
  for (const row of placed ?? [{ faces }]) {
    const end = Math.min(face + row.faces, faces)
    if (row.how === "bought") face = end
    for (; face < end; face++) {
      const [a, b, c] = [corner(face * 3), corner(face * 3 + 1), corner(face * 3 + 2)]
      const [x, y, z] = [at.getX(a), at.getY(a), at.getZ(a)]
      const [ux, uy, uz] = [at.getX(b) - x, at.getY(b) - y, at.getZ(b) - z]
      const [vx, vy, vz] = [at.getX(c) - x, at.getY(c) - y, at.getZ(c) - z]
      sum += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2
    }
  }
  return sum
}

/** The automatic color of each mesh, in their order, or null for one that has another: chosen, text, bought or only shown. */
export function bodyTints(nodes: Worn[]): (number | null)[] {
  // Which piece of the set a mesh is of: its place in an assembly, or the body of a part that prints in place.
  const placeOf = ({ paint, piece }: Worn) => {
    const body = /^body-(\d+)-/.exec(paint)
    return piece ? piece.index : body ? Number(body[1]) : null
  }
  const pieces = new Map<number, { part: string; surface: number }>()
  for (const node of nodes) {
    const place = placeOf(node)
    if (place === null || !node.surface || node.paint === "context" || /^hardware-|-paint$/.test(node.paint)) continue
    const held = pieces.get(place) ?? { part: node.piece?.part ?? "", surface: 0 }
    pieces.set(place, { ...held, surface: held.surface + node.surface })
  }
  // Copies have one name. Without a name, those of one size are copies.
  const kinds: { part: string; surface: number; places: number[] }[] = []
  for (const [place, { part, surface }] of [...pieces].sort(([a], [b]) => a - b)) {
    const kind = kinds.find((one) => one.part === part && (part || Math.abs(one.surface - surface) <= SAME * Math.max(one.surface, surface)))
    if (!kind) kinds.push({ part, surface, places: [place] })
    else {
      kind.surface = Math.max(kind.surface, surface)
      kind.places.push(place)
    }
  }
  const worn = new Map<number, number>()
  if (kinds.length === 1) kinds[0].places.forEach((place, n) => worn.set(place, n % 2 ? LIGHT : ORANGE))
  else if (kinds.length) {
    const most = Math.max(...kinds.map((kind) => kind.surface))
    const biggest = kinds.find((kind) => kind.surface >= most * (1 - SAME))!
    const rest = kinds.filter((kind) => kind !== biggest)
    const least = Math.min(...rest.map((kind) => kind.surface))
    // Where nothing is small, the smallest is what stands out.
    const small = least < most * BIG ? rest.filter((kind) => kind.surface < most * BIG) : rest.filter((kind) => kind.surface <= least * (1 + SAME)).slice(-1)
    for (const kind of kinds) for (const place of kind.places) worn.set(place, kind === biggest ? SLATE : small.includes(kind) ? ORANGE : LIGHT)
  }
  return nodes.map((node) => {
    const place = placeOf(node)
    return place !== null && /^(part$|body-)/.test(node.paint) ? (worn.get(place) ?? null) : null
  })
}

import { BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardMaterial } from "three"
import { palette } from "./scene"

/** A design bent by what hangs on it: its corners, and for each load how far every one of them goes, in mm, and how hard the plastic is pulled there. */
export type BentShape = {
  points: Float32Array
  faces: Uint32Array
  loads: { shift: Float32Array; pull: Float32Array }[]
  /** How many times too large the bend is drawn, so that anybody can see it. */
  larger: number
  /** The pull that is drawn in red. */
  hardest: number
}

const bytes = (said: string) => Uint8Array.from(atob(said), (c) => c.charCodeAt(0)).buffer
const most = (values: ArrayLike<number>) => Array.prototype.reduce.call(values, (a, b) => Math.max(a as number, b as number), 0) as number

/** The same as the engine sends it. */
export function bentShape(said: { points: string; faces: string; loads: { shift: string; pull: string }[] }): BentShape {
  const made = { points: new Float32Array(bytes(said.points)), faces: new Uint32Array(bytes(said.faces)), loads: said.loads.map((one) => ({ shift: new Float32Array(bytes(one.shift)), pull: new Float32Array(bytes(one.pull)) })), larger: 1, hardest: 1 }
  drawAlike([made])
  return made
}

/** Two designs are only worth comparing when both are drawn with the same scale: the most that either of them bends gets a tenth of its size. */
export function drawAlike(shapes: BentShape[]): void {
  let far = 0, size = 0, hardest = 0
  for (const { points, loads } of shapes) {
    for (let k = 0; k < 3; k++) {
      let low = Infinity, high = -Infinity
      for (let n = k; n < points.length; n += 3) { low = Math.min(low, points[n]); high = Math.max(high, points[n]) }
      size = Math.max(size, high - low)
    }
    for (const { shift, pull } of loads) {
      hardest = Math.max(hardest, most(pull))
      for (let n = 0; n < shift.length; n += 3) far = Math.max(far, Math.hypot(shift[n], shift[n + 1], shift[n + 2]))
    }
  }
  const wanted = far > 0 ? size / 10 / far : 1
  const ten = 10 ** Math.floor(Math.log10(Math.max(wanted, 1)))
  const larger = Math.min([5, 2, 1].map((n) => n * ten).find((n) => n <= wanted) ?? 1, 1000)
  for (const one of shapes) { one.larger = larger; one.hardest = hardest || 1 }
}

/** Each load bends it and lets go of it again, and the last one stays. */
export const BEND = 30
export const bentFrames = (loads: number) => (2 * loads - 1) * BEND + 1

export function bentMesh(shape: BentShape): Mesh<BufferGeometry, MeshStandardMaterial> {
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(shape.points.slice(), 3))
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(shape.points.length), 3))
  geometry.setIndex(new BufferAttribute(shape.faces, 1))
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 }))
  mesh.name = "bent"
  mesh.castShadow = mesh.receiveShadow = true
  mesh.raycast = () => {}
  return mesh
}

const pulled = [palette.context, palette.warn, palette.fail].map((one) => new Color(one))
/** From hardly pulled to pulled hardest, for whoever says what the colors mean. */
export const pulledColors = `linear-gradient(90deg, ${pulled.map((one) => `#${one.getHexString()}`).join(", ")})`

export function bendTo(mesh: Mesh<BufferGeometry, MeshStandardMaterial>, { points, loads, larger, hardest }: BentShape, frame: number): void {
  const { shift, pull } = loads[Math.min(Math.floor(frame / (2 * BEND)), loads.length - 1)]
  const step = frame % (2 * BEND)
  const part = (step <= BEND ? step : 2 * BEND - step) / BEND
  const spots = mesh.geometry.getAttribute("position") as BufferAttribute
  const colors = mesh.geometry.getAttribute("color") as BufferAttribute
  const [little, some, hard] = pulled
  const now = new Color()
  for (let n = 0; n < pull.length; n++) {
    for (let k = 0; k < 3; k++) spots.array[3 * n + k] = points[3 * n + k] + part * larger * shift[3 * n + k]
    const share = Math.min(Math.max((part * pull[n]) / hardest, 0), 1)
    if (share < 0.5) now.lerpColors(little, some, share * 2)
    else now.lerpColors(some, hard, share * 2 - 1)
    now.toArray(colors.array, 3 * n)
  }
  spots.needsUpdate = colors.needsUpdate = true
  mesh.geometry.computeVertexNormals()
  mesh.geometry.computeBoundingSphere()
}

import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Matrix4, Vector3, type Object3D } from "three"
import { meshesOf } from "./scene"

/** What a small screen shows, in its own 240 by 240 dots. */
export type Dot = { circle: [number, number, number]; color: string } | { bar: [number, number, number, number]; color: string } | { smile: [number, number, number]; color: string } | { words: string; y: number }

/** A screen on a piece of the model, lit with what the real one shows. */
export interface Screen {
  piece: number
  /** Of the glass, in mm, as the maker says it. */
  size: [number, number]
  dots: Dot[]
}

const NEAR = 0.6 // mm the glass in a model may differ from the maker's size
const LIFT = 0.8 // mm in front of the glass, so a face that is modeled on it is behind
const LIT = 0.88 // of the glass lights up: 23.4 of 26.6 mm on a common 1.3 inch screen
const PIXELS = 2

function draw(dots: Dot[]): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 240 * PIXELS
  const c = canvas.getContext("2d")
  if (!c) return null
  c.scale(PIXELS, PIXELS)
  c.fillStyle = "#000"
  c.fillRect(0, 0, 240, 240)
  for (const dot of dots) {
    c.fillStyle = "color" in dot ? dot.color : "#fff"
    c.beginPath()
    if ("circle" in dot) c.arc(...dot.circle, 0, 2 * Math.PI)
    else if ("smile" in dot) c.arc(...dot.smile, 0, Math.PI)
    else if ("bar" in dot) c.rect(...dot.bar)
    else {
      c.font = "24px 'JetBrains Mono', monospace"
      c.textAlign = "center"
      c.fillText(dot.words, 120, dot.y)
    }
    c.fill()
  }
  return canvas
}

/** The upright rectangle of this size on a mesh: its middle, which way it faces and how high it is. Null when none is there. */
export function glassOn(positions: ArrayLike<number>, index: ArrayLike<number> | null, [wide, high]: [number, number]): { middle: Vector3; facing: Vector3; high: number } | null {
  const flat = new Map<string, { facing: Vector3; low: number[]; top: number[]; area: number }>()
  const [a, b, c, ab, n] = [0, 0, 0, 0, 0].map(() => new Vector3())
  const corners = index ? index.length : positions.length / 3
  for (let t = 0; t < corners; t += 3) {
    const [p, q, r] = [a, b, c].map((v, k) => v.fromArray(positions as number[], 3 * (index ? index[t + k] : t + k)))
    n.subVectors(q, p).cross(ab.subVectors(r, p))
    const area = n.length() / 2
    // One that lies flat has no top and bottom to tell apart.
    if (area < 1e-6 || Math.abs(n.normalize().z) > 0.3) continue
    const side = new Vector3(-n.y, n.x, 0).normalize()
    const up = new Vector3().crossVectors(n, side)
    const key = [n.x, n.y, n.z, n.dot(p)].map((v) => Math.round(v * 50)).join()
    const spot = flat.get(key) ?? { facing: n.clone(), low: [Infinity, Infinity], top: [-Infinity, -Infinity], area: 0 }
    for (const v of [p, q, r]) [v.dot(side), v.dot(up)].forEach((at, i) => {
      spot.low[i] = Math.min(spot.low[i], at)
      spot.top[i] = Math.max(spot.top[i], at)
    })
    spot.area += area
    flat.set(key, spot)
  }
  for (const [key, { facing, low, top, area }] of flat) {
    const [w, h] = [top[0] - low[0], top[1] - low[1]]
    if (Math.abs(w - wide) > NEAR || Math.abs(h - high) > NEAR || area < 0.7 * w * h) continue
    const side = new Vector3(-facing.y, facing.x, 0).normalize()
    const up = new Vector3().crossVectors(facing, side)
    const away = Number(key.split(",").at(-1)) / 50
    return { middle: facing.clone().multiplyScalar(away).addScaledVector(side, (low[0] + top[0]) / 2).addScaledVector(up, (low[1] + top[1]) / 2), facing, high: h }
  }
  return null
}

/** Lights the screen. The answer puts it out again, and null says that the model has none of this size. */
export function lightScreen(group: Object3D, { piece, size, dots }: Screen): (() => void) | null {
  const spots = (meshesOf(group, piece) as Mesh[]).flatMap((mesh) => {
    const glass = glassOn(mesh.geometry.getAttribute("position").array, mesh.geometry.index?.array ?? null, size)
    return glass ? [{ mesh, ...glass }] : []
  })
  const canvas = spots.length ? draw(dots) : null
  // The back of a thin glass has the same size. The front is the one further from the middle of the piece.
  const front = spots.sort((p, q) => q.middle.dot(q.facing) - p.middle.dot(p.facing))[0]
  if (!canvas || !front) return null
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  // It shines by itself, so no light and no shade changes it.
  const lit = new Mesh(new PlaneGeometry(front.high * LIT, front.high * LIT), new MeshBasicMaterial({ map: texture, toneMapped: false }))
  const right = new Vector3(-front.facing.y, front.facing.x, 0).normalize()
  lit.applyMatrix4(new Matrix4().makeBasis(right, new Vector3().crossVectors(front.facing, right), front.facing).setPosition(front.middle.clone().addScaledVector(front.facing, LIFT)))
  // The dots that light up are square and at the end away from the ribbon.
  lit.position.addScaledVector(right, (size[0] - size[1]) / 2)
  lit.raycast = () => {}
  front.mesh.add(lit)
  return () => {
    lit.removeFromParent()
    texture.dispose()
    lit.geometry.dispose()
    lit.material.dispose()
  }
}

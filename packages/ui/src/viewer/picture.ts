import { Color, Mesh, MeshDepthMaterial, NearestFilter, NoBlending, PerspectiveCamera, RGBADepthPacking, Scene, Vector2, Vector3, WebGLRenderTarget, type Group, type Object3D, type WebGLRenderer } from "three"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { AWAY, BESIDE, type Room } from "./columns"
import { turningAway } from "./edges"
import type { Studio } from "./light"
import { BASE, FONT, LINE, lineAt, PieceNames, type Placed } from "./names"
import { notPrinted } from "./scene"

export interface PictureWish {
  /** What it stands on. `none` leaves the ground see-through, and the shadow with it. */
  ground: "light" | "dark" | "none"
  /** A picture, or a drawing of real lines and real text. */
  as: "png" | "svg"
}
export type TakePicture = (wish: PictureWish) => Promise<Blob>

/** Pixels on the long side. */
const LONG = 4000
/** Ground around it all, in the units of the type. */
const EDGE = 32
/** How high and how wide the design is at least, in the same. */
const [HIGH, ACROSS] = [400, 440]
const LOOKS = { light: ["#e5f0fb", "#121821"], dark: ["#0e1218", "#edf1f6"], none: [null, "#121821"] } as const

interface Taken {
  renderer: WebGLRenderer
  scene: Scene
  camera: PerspectiveCamera
  part: Group
  studio: Studio
  /** What is on the stage and not in a picture. */
  away: (Object3D | null)[]
  /** What a piece is called, or null for a picture without names. */
  called: ((part: string) => string) | null
}

const drawnIn = (part: Group) => (part.children as Mesh[]).filter((mesh) => mesh.isMesh && mesh.visible && !notPrinted(mesh.name) && mesh.name !== "target")

/**
 * The design as it stands on the stage, drawn anew and much larger, with its names beside it. The same renderer draws it,
 * because a second one would need the whole model again. All of that is over before the browser paints, so nobody sees it.
 */
export async function takePicture({ renderer, scene, camera, part, studio, away, called }: Taken, { ground, as }: PictureWish): Promise<Blob> {
  await document.fonts?.load(FONT)
  const meshes = drawnIn(part)
  // From the very place the person looks from: only how much is in the picture is another.
  camera.updateMatrixWorld()
  const [low, high] = [[Infinity, Infinity], [-Infinity, -Infinity]]
  const p = new Vector3()
  for (const mesh of meshes) {
    const at = mesh.geometry.getAttribute("position")
    for (let i = 0; i < at.count; i++) {
      mesh.localToWorld(p.fromBufferAttribute(at, i)).applyMatrix4(camera.matrixWorldInverse)
      const seen = [p.x / -p.z, p.y / -p.z]
      for (const k of [0, 1]) {
        low[k] = Math.min(low[k], seen[k])
        high[k] = Math.max(high[k], seen[k])
      }
    }
  }
  const names = called && new PieceNames(part, called, true)
  const tall = Math.max(HIGH, names?.tall ?? 0)
  const scale = Math.min(tall / (high[1] - low[1]), Math.max(ACROSS, tall) / (high[0] - low[0]))
  const [wide, up] = [(high[0] - low[0]) * scale, (high[1] - low[1]) * scale]
  const h = Math.ceil(Math.max(up, names?.tall ?? 0) + 2 * EDGE)
  const eye = new PerspectiveCamera(camera.fov, 1, camera.near, camera.far)
  eye.position.copy(camera.position)
  eye.quaternion.copy(camera.quaternion)
  const full = 2 * Math.tan((camera.fov * Math.PI) / 360) * scale
  let [w, left] = [0, 0]
  const aim = (before: number, after: number) => {
    w = Math.ceil(before + wide + after)
    left = before
    eye.setViewOffset(full, full, full / 2 + low[0] * scale - left, full / 2 - ((low[1] + high[1]) / 2) * scale - h / 2, w, h)
    eye.updateMatrixWorld()
  }
  const room = (): Room => ({ left: EDGE, top: EDGE, right: w - EDGE, bottom: h - EDGE })
  const place = () => names!.place(eye, w, h, room(), 0, [left, left + wide])
  let placed: Placed[] = []
  aim(EDGE, EDGE)
  if (names) {
    const most = EDGE + AWAY + BESIDE + names.wide
    aim(most, most)
    // Twice, because a line ends on the side of a piece that its name stands on.
    for (let n = 0; n < 2; n++) {
      names.lean()
      void names.look(renderer, eye, w, h, 0)
      placed = place()
    }
    const need = ([-1, 1] as const).map((side) => {
      const own = placed.filter((one) => one.side === side)
      return own.length ? EDGE + AWAY + BESIDE + Math.max(...own.map((one) => one.wide)) : EDGE
    })
    aim(need[0], need[1])
    placed = place()
    names.dispose()
  }
  const [paper, ink] = LOOKS[ground]
  if (as === "svg") return new Blob([drawing(linesOf(renderer, meshes, eye, w, h), placed, w, h, ink, paper)], { type: "image/svg+xml" })

  const long = Math.min(LONG, renderer.capabilities.maxTextureSize)
  const sharp = long / Math.max(w, h)
  const sheet = document.createElement("canvas")
  sheet.width = Math.round(w * sharp)
  sheet.height = Math.round(h * sharp)
  const pen = sheet.getContext("2d")
  if (!pen) throw new Error("This computer has no room for the picture.")
  const was = { ratio: renderer.getPixelRatio(), size: renderer.getSize(new Vector2()), ground: scene.background, alpha: renderer.getClearAlpha(), away: away.map((one) => one?.visible) }
  const back = studio.forPicture(ground)
  try {
    scene.background = paper ? new Color(paper) : null
    renderer.setClearAlpha(paper ? 1 : 0)
    for (const one of away) if (one) one.visible = false
    renderer.setPixelRatio(sharp)
    renderer.setSize(w, h, false)
    renderer.shadowMap.needsUpdate = true
    renderer.render(scene, eye)
    const gl = renderer.getContext()
    // A browser that is short of memory gives a smaller buffer, and says so only here.
    if (gl.isContextLost() || gl.drawingBufferWidth < sheet.width - 1) throw new Error("This computer has no room for the picture.")
    pen.drawImage(renderer.domElement, 0, 0, sheet.width, sheet.height)
  } finally {
    back()
    scene.background = was.ground
    renderer.setClearAlpha(was.alpha)
    away.forEach((one, i) => one && (one.visible = was.away[i]!))
    renderer.setPixelRatio(was.ratio)
    renderer.setSize(was.size.x, was.size.y, false)
    renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
  }
  pen.scale(sharp, sharp)
  write(pen, placed, ink, paper ?? "#ffffff")
  return new Promise((done, fail) => sheet.toBlob((blob) => (blob ? done(blob) : fail(new Error("The picture could not be written."))), "image/png"))
}

/** What `NamesOnPage` shows, on a canvas. */
function write(pen: CanvasRenderingContext2D, names: Placed[], ink: string, ground: string): void {
  pen.font = FONT
  for (const one of names) {
    const { lines, side, x, y, at } = one
    for (const [color, line, dot] of [[ground, 2.75, 3.5], [ink, 1, 2.5]] as const) {
      pen.strokeStyle = pen.fillStyle = color
      pen.lineWidth = line
      pen.beginPath()
      pen.moveTo(x, lineAt(one))
      pen.lineTo(...at)
      pen.stroke()
      pen.beginPath()
      pen.arc(...at, dot, 0, 2 * Math.PI)
      pen.fill()
    }
    pen.textAlign = side < 0 ? "right" : "left"
    lines.forEach((words, i) => pen.fillText(words, x + side * BESIDE, y + BASE + i * LINE))
  }
}

/** Pixels of the depth picture for each unit. */
const SUPER = 4
/** How much of the depth a line may lie behind it and still be on its surface. */
const ON = 0.0025

/** The edges that can be seen, as the `d` of a path: creases, and where a round face turns away. A depth picture says what is behind something. */
function linesOf(renderer: WebGLRenderer, meshes: Mesh[], from: PerspectiveCamera, width: number, height: number): string {
  const [w, h] = [width * SUPER, height * SUPER]
  const eye = from.clone()
  const p = new Vector3()
  const away = meshes.flatMap((mesh) => {
    mesh.geometry.boundingSphere ?? mesh.geometry.computeBoundingSphere()
    const { center, radius } = mesh.geometry.boundingSphere!
    const far = -mesh.localToWorld(p.copy(center)).applyMatrix4(eye.matrixWorldInverse).z
    return [far - radius, far + radius]
  })
  eye.far = Math.max(...away)
  eye.near = Math.max(Math.min(...away), eye.far / 100)
  eye.updateProjectionMatrix()
  const map = new WebGLRenderTarget(w, h, { minFilter: NearestFilter, magFilter: NearestFilter })
  const flat = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, blending: NoBlending })
  const copies = new Scene()
  for (const mesh of meshes) {
    const copy = new Mesh(mesh.geometry, flat)
    copy.matrixAutoUpdate = false
    copy.matrix.copy(mesh.matrixWorld)
    copies.add(copy)
  }
  const was = { color: renderer.getClearColor(new Color()), alpha: renderer.getClearAlpha() }
  const depths = new Uint8Array(w * h * 4)
  renderer.setRenderTarget(map)
  renderer.setClearColor(0xffffff, 1)
  renderer.clear()
  renderer.render(copies, eye)
  renderer.readRenderTargetPixels(map, 0, 0, w, h, depths)
  renderer.setRenderTarget(null)
  renderer.setClearColor(was.color, was.alpha)
  map.dispose()
  flat.dispose()
  const behind = (x: number, y: number) => {
    let most = 0
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const k = (Math.min(h - 1, Math.max(0, y + j)) * w + Math.min(w - 1, Math.max(0, x + i))) * 4
      most = Math.max(most, (depths[k] + depths[k + 1] / 256 + depths[k + 2] / 65536) / 255)
    }
    return most
  }
  const out: string[] = []
  const draw = (mesh: Mesh, points: ArrayLike<number>) => {
    const ends = [0, 0, 0, 0, 0, 0]
    for (let i = 0; i < points.length; i += 6) {
      for (const k of [0, 3]) {
        mesh.localToWorld(p.set(points[i + k], points[i + k + 1], points[i + k + 2])).project(eye)
        ends[k] = ((p.x + 1) / 2) * w
        ends[k + 1] = ((p.y + 1) / 2) * h
        ends[k + 2] = (p.z + 1) / 2
      }
      const on = (k: number, t: number) => ends[k] + (ends[k + 3] - ends[k]) * t
      const long = Math.hypot(ends[3] - ends[0], ends[4] - ends[1])
      const steps = Math.max(1, Math.ceil(long / 2))
      let start = -1
      for (let n = 0; n <= steps + 1; n++) {
        const t = n / steps
        const seen = n <= steps && on(2, t) <= behind(Math.round(on(0, t)), Math.round(on(1, t))) + ON
        if (seen && start < 0) start = t
        if (seen || start < 0) continue
        const end = (n - 1) / steps
        // A hidden edge shows for a pixel or two where it comes past the rim of what hides it.
        if (end > start && ((end - start) * long > 2 * SUPER || end - start === 1)) {
          const say = (t: number) => `${(on(0, t) / SUPER).toFixed(1)} ${((h - on(1, t)) / SUPER).toFixed(1)}`
          out.push(`M${say(start)}L${say(end)}`)
        }
        start = -1
      }
    }
  }
  for (const mesh of meshes) {
    const edges = mesh.children.find((child) => child instanceof LineSegments2) as LineSegments2 | undefined
    const points = edges?.geometry.getAttribute("instanceStart") as unknown as { data: { array: Float32Array } } | undefined
    if (points) draw(mesh, points.data.array)
    draw(mesh, turningAway(mesh.geometry, mesh.worldToLocal(eye.position.clone())))
  }
  return out.join("")
}

const plain = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

/** The drawing as a file, with a group of its own for each name. */
function drawing(lines: string, names: Placed[], w: number, h: number, ink: string, paper: string | null): string {
  const said = names.map((one) => {
    const { lines, side, x, y, at } = one
    const way = `M${x.toFixed(1)} ${lineAt(one).toFixed(1)}L${at[0].toFixed(1)} ${at[1].toFixed(1)}`
    const text = lines.map((words, i) => `<tspan x="${(x + side * BESIDE).toFixed(1)}" y="${(y + BASE + i * LINE).toFixed(1)}">${plain(words)}</tspan>`)
    return `<g id="${plain(lines.join(" "))}"><path stroke="${paper ?? "#ffffff"}" stroke-width="2.75" d="${way}"/><path d="${way}"/><circle fill="${ink}" stroke="${paper ?? "#ffffff"}" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="3"/><text fill="${ink}" stroke="none" text-anchor="${side < 0 ? "end" : "start"}">${text.join("")}</text></g>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="'Instrument Sans', system-ui, sans-serif" font-size="12" font-weight="500" fill="none" stroke="${ink}" stroke-linecap="round">
${paper ? `<rect fill="${paper}" stroke="none" width="${w}" height="${h}"/>\n` : ""}<path stroke-width="0.7" d="${lines}"/>
${said.join("\n")}
</svg>
`
}

import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  NotEqualStencilFunc,
  Plane,
  PlaneGeometry,
  ReplaceStencilOp,
  ShaderMaterial,
  Vector3,
  type Box3,
  type Material,
  type Object3D,
  type PerspectiveCamera,
} from "three"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"
import { EdgeMaterial } from "./lines"
import { bodyColor, nearBlack, stencilWriters } from "./scene"

export interface Section {
  axis: "x" | "y" | "z"
  /** 0 to 1, from the low end of the part to the high one. */
  t: number
  /** Keep the other half. Without it, the half that faced the camera as the cut opened is taken away. */
  flip?: boolean
  /** A cut at a place somebody named, in the part's own mm, which is then what counts and not `t`. */
  mm?: number
  /** Take away the half on this side, wherever the camera is: 1 is the high end. */
  away?: 1 | -1
}

const AXES = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) }

/** What is still drawn of the half that was taken away: a hint of its faces, and its edges. */
const GHOST_FACE = 0.07
const GHOST_EDGE = 0.32
/** A cut stands a hair inside the part at each end, so neither is a cut through nothing (v1:1081). */
const INSIDE = 0.002

type Cap = Mesh<PlaneGeometry, ShaderMaterial>

/** The cut faces of one color, hatched the way a drawing marks cut material. Painted only where the stencil says there is some. */
function hatchedCap(color: number, order: number, turn: number): Cap {
  const base = new Color(color)
  const dark = nearBlack(base)
  const cap = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      side: DoubleSide,
      uniforms: {
        base: { value: base },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: base.clone().lerp(new Color(dark ? 0xffffff : 0x000000), dark ? 0.22 : 0.5) },
        pitch: { value: 1 },
        turn: { value: turn },
      },
      vertexShader: `
        uniform float pitch; varying vec2 at;
        void main() {
          at = position.xy * length(modelMatrix[0].xyz) / pitch;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 base; uniform vec3 line; uniform float turn; varying vec2 at;
        void main() {
          float across = (at.x + turn * at.y) * 0.70711;
          float soft = fwidth(across);
          float off = abs(fract(across) - 0.5);
          gl_FragColor = vec4(mix(base, line, 1.0 - smoothstep(0.11 - soft, 0.11 + soft, off)), 1.0);
          #include <colorspace_fragment>
        }`,
      stencilWrite: true,
      stencilRef: 0,
      stencilFunc: NotEqualStencilFunc,
      stencilFail: ReplaceStencilOp,
      stencilZFail: ReplaceStencilOp,
      stencilZPass: ReplaceStencilOp,
    })
  )
  cap.renderOrder = order
  cap.onAfterRender = (renderer) => renderer.clearStencil()
  return cap
}

/** The section cut: the plane that clips the part, the hatched faces it opens, and the half it took away, faintly. */
export class SectionCut {
  /** Everything drawn for the cut. Hidden while there is none. */
  readonly group = new Group()
  on = false
  /** The other side of the plane, which clips what is drawn of the missing half. */
  private away = new Plane()
  private caps: Cap[] = []
  private drawn: { of: Mesh; mesh: Object3D }[] = []
  private frame = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color: 0x64707f, linewidth: 1.25, toneMapped: false }))
  private side = 0
  private axis: Section["axis"] = "z"
  private box: Box3 | null = null
  private at = 0

  constructor(readonly plane: Plane) {
    this.group.visible = false
    this.frame.frustumCulled = false
    this.group.add(this.frame)
  }

  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(meshes: Mesh[]): void {
    this.detach()
    const colors = new Map<number, Mesh[]>()
    for (const mesh of meshes) colors.set(bodyColor(mesh), [...(colors.get(bodyColor(mesh)) ?? []), mesh])
    const ghost = { transparent: true, depthWrite: false, clippingPlanes: [this.away], toneMapped: false }
    let order = 1
    let turn = 1
    for (const [color, bodies] of colors) {
      for (const mesh of bodies) {
        for (const writer of stencilWriters(mesh, this.plane)) this.follow(writer, mesh, order)
        this.follow(new Mesh(mesh.geometry, new MeshBasicMaterial({ color, opacity: GHOST_FACE, ...ghost })), mesh, 3)
        const outline = mesh.children.find((o) => o instanceof LineSegments2)
        if (outline) this.follow(new LineSegments2(outline.geometry, new EdgeMaterial({ color: outline.material.color, linewidth: 1, opacity: GHOST_EDGE, ...ghost })), mesh, 3)
      }
      const cap = hatchedCap(color, order + 0.005, turn)
      this.caps.push(cap)
      this.group.add(cap)
      order += 0.01
      turn = -turn
    }
  }

  // Both share the mesh's world matrix, so a posed joint drags them (v1:1044-1060).
  private follow(mesh: Object3D, of: Mesh, order: number): void {
    mesh.matrixAutoUpdate = false
    mesh.matrix = of.matrixWorld
    mesh.renderOrder = order
    this.drawn.push({ of, mesh })
    this.group.add(mesh)
  }

  /** Take the drawing away. The geometry belongs to the part. */
  detach(): void {
    for (const { mesh } of this.drawn) ((mesh as Mesh).material as Material).dispose()
    for (const cap of this.caps) {
      cap.geometry.dispose()
      cap.material.dispose()
    }
    this.group.clear()
    this.group.add(this.frame)
    this.drawn = []
    this.caps = []
  }

  get attached(): boolean {
    return this.caps.length > 0
  }

  /** Cut `box` at `section`. The half that goes is chosen once, from where the camera stood as the cut opened or
   * turned to another axis: one that followed the camera would swap halves in the middle of an orbit (v1:1068-1073). */
  apply(section: Section, box: Box3, camera: PerspectiveCamera): void {
    const { axis } = section
    const lo = box.min[axis]
    const size = box.max[axis] - lo
    if (!this.on || this.axis !== axis) this.side = camera.position[axis] >= lo + size / 2 ? 1 : -1
    this.on = true
    this.axis = axis
    this.box = box
    this.at = lo + size * Math.min(1 - INSIDE, Math.max(INSIDE, section.t))
    const side = section.away ?? (section.flip ? -this.side : this.side)
    this.plane.normal.copy(AXES[axis]).multiplyScalar(-side)
    this.plane.constant = side * this.at
    this.away.copy(this.plane).negate()
    this.group.visible = true
    for (const { of, mesh } of this.drawn) mesh.visible = of.visible
    const span = box.getSize(new Vector3()).length()
    const middle = box.getCenter(new Vector3())
    for (const cap of this.caps) {
      cap.scale.set(span, span, 1)
      cap.material.uniforms.pitch.value = span / 110
      // Centered on the part, not on coplanarPoint, which is where the plane passes the world origin (v1:1084-1088).
      this.plane.projectPoint(middle, cap.position)
      cap.lookAt(cap.position.clone().sub(this.plane.normal))
    }
    const corners = this.corners()
    this.frame.geometry.dispose()
    this.frame.geometry = new LineSegmentsGeometry().setPositions(corners.flatMap((p, i) => [...p.toArray(), ...corners[(i + 1) % 4].toArray()]))
  }

  /** Which half a cut takes away, to give back once another cut has stood in for it. */
  keep(): (() => void) | null {
    if (!this.on) return null
    const { side, axis } = this
    return () => {
      this.on = true
      this.side = side
      this.axis = axis
    }
  }

  /** Put the plane where it cuts nothing, without changing the clipping array's length and recompiling shaders (v1:960). */
  park(constant: number): void {
    this.on = false
    this.box = null
    this.group.visible = false
    this.plane.constant = constant
  }

  /** The cut plane as a rectangle, a little larger than the part. */
  private corners(): Vector3[] {
    const box = this.box!
    const room = box.getSize(new Vector3()).length() * 0.03
    const [u, v] = (["x", "y", "z"] as const).filter((a) => a !== this.axis)
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => {
      const p = new Vector3()
      p[this.axis] = this.at
      p[u] = i ? box.max[u] + room : box.min[u] - room
      p[v] = j ? box.max[v] + room : box.min[v] - room
      return p
    })
  }

  /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
  handle(camera: PerspectiveCamera, w: number, h: number): { x: number; y: number; dir: [number, number]; perPx: number } | null {
    if (!this.on || !this.box) return null
    const size = this.box.max[this.axis] - this.box.min[this.axis] || 1
    const screen = (p: Vector3) => {
      const at = p.clone().project(camera)
      return { x: ((at.x + 1) / 2) * w, y: ((1 - at.y) / 2) * h, z: at.z }
    }
    const corners = this.corners()
    // The side of the frame furthest up and to the right, clear of the part and of the tools under it.
    const spot = corners
      .map((p, i) => p.clone().lerp(corners[(i + 1) % 4], 0.5))
      .map((p) => ({ p, at: screen(p) }))
      .filter(({ at }) => at.z <= 1)
      .sort((a, b) => b.at.x - b.at.y / 2 - (a.at.x - a.at.y / 2))[0]
    if (!spot) return null
    const next = screen(spot.p.clone().addScaledVector(AXES[this.axis], size / 100))
    const [dx, dy] = [next.x - spot.at.x, next.y - spot.at.y]
    const step = Math.hypot(dx, dy)
    // Seen face-on the plane has nowhere to go on screen, so up is more.
    if (step * 100 < 60) return { x: spot.at.x, y: spot.at.y, dir: [0, -1], perPx: 1 / 300 }
    return { x: spot.at.x, y: spot.at.y, dir: [dx / step, dy / step], perPx: 0.01 / step }
  }

  dispose(): void {
    this.detach()
    this.frame.geometry.dispose()
    this.frame.material.dispose()
  }
}

import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { ViewerIsland, crossfadeGroups } from "./ViewerIsland"
import { steer } from "./spaceMouse"
import type { Finding } from "../types"
import type { Sketch } from "./sketch"
import { Box3, Frustum, Group, Matrix4, Mesh, MeshStandardMaterial, BoxGeometry, Vector3, type Object3D, type PerspectiveCamera, type Plane } from "three"
import { duration } from "../motion/tokens"

// jsdom has no WebGL and no GLTF, and its ResizeObserver does not exist at all. Those
// three are mocked; every other piece of three.js is the real thing, because the point
// of these tests is the scene arithmetic.

const gl = vi.hoisted(() => ({
  instances: [] as { setSize: (w: number, h: number, u?: boolean) => void }[],
  lost: false,
  reinits: 0,
  rooms: 0,
}))

vi.mock(import("three"), async (importOriginal) => {
  const actual = await importOriginal()
  // The room's light is drawn by the graphics chip, which jsdom does not have.
  class PMREMGenerator {
    fromScene() {
      gl.rooms++
      return { texture: new actual.Texture(), dispose() {} }
    }
    dispose() {}
  }
  class WebGLRenderer {
    domElement: HTMLCanvasElement
    shadowMap = { needsUpdate: false }
    localClippingEnabled = false
    constructor(parameters: { canvas?: HTMLCanvasElement } = {}) {
      this.domElement = parameters.canvas ?? document.createElement("canvas")
      // Like r185, the renderer re-reads the GPU on restore, and that read throws when
      // the context is already gone again (NURB-DESKTOP-9).
      this.domElement.addEventListener("webglcontextrestored", () => {
        if (gl.lost) throw new TypeError("null is not an object (evaluating 'getShaderPrecisionFormat(...).precision')")
        gl.reinits++
      })
      gl.instances.push(this)
    }
    getContext() {
      return { isContextLost: () => gl.lost }
    }
    // Mirrors r185: the third argument decides whether the CSS size is written back.
    setSize(w: number, h: number, updateStyle = true) {
      this.domElement.width = w
      this.domElement.height = h
      if (updateStyle !== false) {
        this.domElement.style.width = `${w}px`
        this.domElement.style.height = `${h}px`
      }
    }
    setPixelRatio() {}
    setClearColor() {}
    render() {}
    setAnimationLoop() {}
    clearStencil() {}
    dispose() {}
    forceContextLoss() {}
  }
  return { ...actual, PMREMGenerator: PMREMGenerator as unknown as typeof actual.PMREMGenerator, WebGLRenderer: WebGLRenderer as unknown as typeof actual.WebGLRenderer }
})

const loads = vi.hoisted(() => ({ disposed: [] as string[], hold: false }))

vi.mock(import("three/addons/loaders/GLTFLoader.js"), async () => {
  const three = await import("three")
  const SIZES: Record<string, [number, number, number]> = {
    "/a.glb": [40, 30, 20],
    "/b.glb": [40, 30, 20],
    "/big.glb": [400, 300, 200],
    "/ghost.glb": [40, 30, 20],
  }
  class GLTFLoader {
    async loadAsync(url: string) {
      // A held load stays in flight until the test releases it.
      while (loads.hold) await new Promise((r) => setTimeout(r, 1))
      const scene = new three.Group()
      if (url.startsWith("/set.glb")) {
        // An assembly: a board on the bed and a peg standing on it, each its own piece.
        for (const [name, size, z] of [
          ["part@board@0", [60, 40, 4], 2],
          ["part@peg@1", [6, 6, 14], 11],
        ] as const) {
          const piece = new three.Mesh(new three.BoxGeometry(...size).translate(0, 0, z))
          piece.name = name
          scene.add(piece)
        }
        return { scene }
      }
      if (url === "/box.glb") {
        // A hinged part printed open: a base, and a lid beside it that says which body it is.
        for (const [body, x] of [[0, 0], [1, 40]] as const) {
          const half = new three.Mesh(new three.BoxGeometry(39.4, 30, 10).translate(x, 0, 5))
          half.name = `body-${body}-${body}`
          half.userData.body = body
          scene.add(half)
        }
        return { scene }
      }
      const [x, y, z] = SIZES[url] ?? [10, 10, 10]
      const mesh = new three.Mesh(new three.BoxGeometry(x, y, z))
      mesh.geometry.addEventListener("dispose", () => loads.disposed.push(url))
      scene.add(mesh)
      return { scene }
    }
  }
  return { GLTFLoader } as unknown as typeof import("three/addons/loaders/GLTFLoader.js")
})

const ro = vi.hoisted(() => ({
  calls: 0,
  size: { width: 800, height: 600 },
  fire: [] as (() => void)[],
}))

class ResizeObserverStub {
  private mo: MutationObserver | null = null
  constructor(private cb: (entries: { target: Element; contentRect: { width: number; height: number } }[]) => void) {}
  observe(el: Element) {
    const notify = (width: number, height: number) => {
      ro.calls++
      this.cb([{ target: el, contentRect: { width, height } }])
    }
    ro.fire.push(() => notify(ro.size.width, ro.size.height))
    // A browser re-notifies when an inline size change moves the box. Modeling that is
    // what makes a setSize(w, h) with the default updateStyle show up as a ratchet.
    this.mo = new MutationObserver((records) => {
      const target = records[records.length - 1].target as HTMLElement
      notify(parseFloat(target.style.width) || 0, parseFloat(target.style.height) || 0)
    })
    this.mo.observe(el, { attributes: true, attributeFilter: ["style"], subtree: true })
    notify(ro.size.width, ro.size.height)
  }
  unobserve() {}
  disconnect() {
    this.mo?.disconnect()
  }
}

beforeEach(() => {
  gl.instances.length = 0
  gl.lost = false
  gl.reinits = 0
  loads.disposed.length = 0
  loads.hold = false
  ro.calls = 0
  ro.fire.length = 0
  ro.size = { width: 800, height: 600 }
  vi.stubGlobal("ResizeObserver", ResizeObserverStub)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

// The holder is hung off the container so a test can read the scene it built.
type Holder = {
  renderer: { setSize: (w: number, h: number, u?: boolean) => void }
  camera: {
    updateMatrixWorld: (f?: boolean) => void
    matrixWorld: { elements: number[] }
    position: { set: (x: number, y: number, z: number) => void; x: number; y: number; z: number }
  }
  controls: { dispatchEvent: (e: { type: string }) => void; target: { set: (x: number, y: number, z: number) => void }; update: () => boolean }
  plane: Plane
  cut: { attached: boolean; on: boolean; group: Group; handle: (camera: PerspectiveCamera, w: number, h: number) => { x: number; y: number; dir: [number, number]; perPx: number } | null }
  studio: { cast: (...at: unknown[]) => void }
  shade: boolean
  root: { children: Object3D[] }
  sketch: Group | null
  part: { getWorldPosition: (v: Vector3) => Vector3; children: Object3D[] } | null
  box: Box3
  glows: { material: { opacity: number }; children: unknown[] }[]
  purge: Object3D | null
}
const viewer = (container: HTMLElement): Holder =>
  (container.firstElementChild as HTMLElement & { __nurbViewer: Holder }).__nurbViewer

const matrix = (h: Holder) => {
  h.camera.updateMatrixWorld(true)
  return [...h.camera.matrixWorld.elements]
}

const settle = async () => {
  await act(async () => {})
}

// The crossfade runs on real rAF, so the outgoing group only goes back after it lands.
const faded = async () => {
  await act(async () => {
    await new Promise((r) => setTimeout(r, duration.settle * 1000 + 120))
  })
}

it("swaps slider runs immediately and creates stencil meshes only when cutting", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const h = viewer(view.container)
  expect(h.cut.attached).toBe(false)
  view.rerender(<ViewerIsland glbUrl="/b.glb" instantSwap />)
  await settle()
  expect(loads.disposed).toContain("/a.glb")
  expect(h.cut.attached).toBe(false)
  view.rerender(<ViewerIsland glbUrl="/b.glb" section={{ axis: "z", t: 0.5 }} />)
  await settle()
  expect(h.cut.attached).toBe(true)
  expect(h.cut.group.visible).toBe(true)
})

it("keeps the camera when a rebuild swaps in the same shape", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" bed={[256, 256]} />)
  await settle()
  const h = viewer(view.container)
  // Orbit away from the framed pose first: framing the same shape twice gives the same
  // matrix, so without this the assertion cannot fail.
  act(() => {
    h.camera.position.set(-37.5, 22.25, 41.75)
    h.controls.target.set(3.5, -2.25, 11.75)
    h.controls.update()
  })
  const before = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/b.glb" bed={[256, 256]} />)
  await settle()
  // Each on-demand frame round-trips the camera through OrbitControls' spherical, so a kept
  // view is kept to a float. A reframe would move it by tens of mm, not by 1e-13.
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(before[i], 6))
  expect(loads.disposed).not.toContain("/a.glb") // still dissolving, so still drawn
  await faded()
  expect(loads.disposed).toContain("/a.glb")
})

it("skips a context restore that arrives after the context was lost again", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const canvas = view.container.querySelector("canvas")!
  gl.lost = true
  expect(() => canvas.dispatchEvent(new Event("webglcontextrestored"))).not.toThrow()
  expect(gl.reinits).toBe(0)
  gl.lost = false
  canvas.dispatchEvent(new Event("webglcontextrestored"))
  expect(gl.reinits).toBe(1)
})

// WebKit holds a closed context until its canvas is collected, so opening parts must not make new ones.
it("draws every part that is opened with one graphics context", async () => {
  const first = render(<ViewerIsland key="a" glbUrl="/a.glb" />)
  await settle()
  const canvas = first.container.querySelector("canvas")!
  const made = gl.instances.length
  for (const part of ["b", "c", "d"]) {
    first.rerender(<ViewerIsland key={part} glbUrl={`/b.glb?${part}`} />)
    await settle()
    expect(first.container.querySelectorAll("canvas")).toHaveLength(1)
    expect(first.container.querySelector("canvas")).toBe(canvas)
    expect(canvas.width).toBe(800)
  }
  expect(gl.instances).toHaveLength(made)
  // Closed, it keeps nothing the size of the screen.
  first.unmount()
  expect(canvas.width * canvas.height).toBe(1)
})

// One listener left on the page keeps the canvas, and the canvas kept every model it ever drew.
it("leaves nothing listening on the page once it closes", async () => {
  const left = new Set<unknown>()
  const add = vi.spyOn(document, "addEventListener").mockImplementation(function (this: Document, type, fn, options) {
    left.add(fn)
    EventTarget.prototype.addEventListener.call(this, type, fn, options)
  })
  const remove = vi.spyOn(document, "removeEventListener").mockImplementation(function (this: Document, type, fn, options) {
    left.delete(fn)
    EventTarget.prototype.removeEventListener.call(this, type, fn, options)
  })
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  expect(left.size).toBeGreaterThan(0)
  view.unmount()
  expect(left.size).toBe(0)
  add.mockRestore()
  remove.mockRestore()
})

it("never hands on a context that was lost while no part was open", async () => {
  const first = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const canvas = first.container.querySelector("canvas")!
  first.unmount()
  gl.lost = true
  const next = render(<ViewerIsland glbUrl="/a.glb" />)
  gl.lost = false
  await settle()
  expect(next.container.querySelector("canvas")).not.toBe(canvas)
})

it("reframes when the new shape leaves the camera inside it", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const h = viewer(view.container)
  const before = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/big.glb" />)
  await settle()
  expect(matrix(h)).not.toEqual(before)
})

it("resizes once per observation and never writes the canvas size back", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  expect(ro.calls).toBe(1)

  ro.size = { width: 600, height: 600 }
  await act(async () => {
    ro.fire.forEach((f) => f())
  })
  expect(ro.calls).toBe(2)
  await settle()
  expect(ro.calls).toBe(2)

  const canvas = view.container.querySelector("canvas") as HTMLCanvasElement
  expect(canvas.width).toBe(600)
  expect(canvas.style.width).toBe("")

  // Negative control: the same call with the default updateStyle is the ratchet, and the
  // harness has to notice it.
  await act(async () => {
    viewer(view.container).renderer.setSize(600, 600)
  })
  expect(canvas.style.width).toBe("600px")
  expect(ro.calls).toBeGreaterThan(2)
})

it("reports the camera 250 ms after the last change, and not for its own framing", async () => {
  const onCamera = vi.fn()
  vi.useFakeTimers()
  const view = render(<ViewerIsland glbUrl="/a.glb" onCamera={onCamera} />)
  await act(async () => {
    await vi.runAllTimersAsync()
  })
  expect(onCamera).not.toHaveBeenCalled() // the first frame is the component's move, not the user's
  const h = viewer(view.container)
  act(() => {
    h.controls.dispatchEvent({ type: "change" })
    vi.advanceTimersByTime(100)
    h.controls.dispatchEvent({ type: "change" })
    vi.advanceTimersByTime(260)
  })
  expect(onCamera).toHaveBeenCalledTimes(1)
  const state = onCamera.mock.calls[0][0]
  expect(state.position).toHaveLength(3)
  expect(state.target).toEqual([0, 0, 10])
})

it("keeps an orbit when History opens before the camera debounce finishes", async () => {
  const onCamera = vi.fn()
  const view = render(<ViewerIsland glbUrl="/live.glb" onCamera={onCamera} />)
  await settle()
  const h = viewer(view.container)
  act(() => {
    h.camera.position.set(40, 20, 60)
    h.controls.dispatchEvent({ type: "change" })
  })
  view.unmount()
  expect(onCamera).toHaveBeenCalledWith(expect.objectContaining({ position: [40, 20, 60] }))
})

it("parks the clip plane when the section closes", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" section={{ axis: "z", t: 0.5 }} />)
  await settle()
  const h = viewer(view.container)
  expect(Number.isFinite(h.plane.constant)).toBe(true)
  expect(Math.abs(h.plane.constant)).toBeLessThan(100)
  view.rerender(<ViewerIsland glbUrl="/a.glb" section={null} />)
  await settle()
  expect(Math.abs(h.plane.constant)).toBe(1e6)
})

it("keeps the cut side while a section is open, and chooses it again once closed", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" section={{ axis: "z", t: 0.5 }} />)
  await settle()
  const h = viewer(view.container)
  h.camera.position.z = 500
  view.rerender(<ViewerIsland glbUrl="/a.glb" section={{ axis: "z", t: 0.4 }} />)
  await settle()
  const side = h.plane.normal.z
  const at = h.plane.constant
  expect(side).not.toBe(0)

  // Orbiting to the other side while it is open does not swap the surviving half.
  h.camera.position.z = -500
  view.rerender(<ViewerIsland glbUrl="/a.glb" section={{ axis: "z", t: 0.4 }} />)
  await settle()
  expect(h.plane.normal.z).toBe(side)
  expect(h.plane.constant).toBeCloseTo(at)

  // Closing it is different: the next one chooses from where the camera is now.
  view.rerender(<ViewerIsland glbUrl="/a.glb" section={null} />)
  await settle()
  view.rerender(<ViewerIsland glbUrl="/a.glb" section={{ axis: "z", t: 0.4 }} />)
  await settle()
  expect(h.plane.normal.z).toBe(-side)
})

const triangle = (z: number) => [0, 0, z, 10, 0, z, 0, 10, z]
const findings: Finding[] = [
  { rule: "overhang", severity: "fail", message: "steep", face: triangle(0), where: [1, 1, 0] },
  { rule: "min_wall", severity: "warn", message: "thin", face: triangle(5), where: [1, 1, 5] },
]

it("draws a glow per finding and emphasizes the highlighted one", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" findings={findings} />)
  await settle()
  const h = viewer(view.container)
  expect(h.glows).toHaveLength(2)
  expect(h.glows[1].material.opacity).toBeCloseTo(0.38)

  view.rerender(<ViewerIsland glbUrl="/a.glb" findings={findings} highlight={1} />)
  await settle()
  expect(h.glows[1].material.opacity).toBeCloseTo(0.62)
  expect(h.glows[1].children).toHaveLength(1)
  expect(h.glows[0].children).toHaveLength(0)

  view.rerender(<ViewerIsland glbUrl="/a.glb" findings={[findings[0]]} />)
  await settle()
  expect(h.glows).toHaveLength(1)
})

it("plates a Y-up part on the bed and centers it", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" up={[0, 1, 0]} />)
  await settle()
  const h = viewer(view.container)
  const world = new Box3()
  for (const child of h.part!.children) world.expandByObject(child)
  // The 40x30x20 box with Y as print-up stands 30 tall on the bed, centered in X and Y.
  expect(world.min.z).toBeCloseTo(0)
  expect(world.max.z).toBeCloseTo(30)
  expect(world.min.x).toBeCloseTo(-20)
  expect(world.max.x).toBeCloseTo(20)
  expect(world.min.y).toBeCloseTo(-10)
  expect(world.max.y).toBeCloseTo(10)
  expect(h.box.min.z).toBeCloseTo(0)
  expect(h.box.max.z).toBeCloseTo(30)
})

it("holds new findings until the part they describe has loaded", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" findings={[findings[0]]} />)
  await settle()
  const h = viewer(view.container)
  expect(h.glows).toHaveLength(1)
  loads.hold = true
  view.rerender(<ViewerIsland glbUrl="/b.glb" findings={findings} />)
  expect(h.glows).toHaveLength(1) // still the old part's marks, not new marks on old geometry
  loads.hold = false
  await act(async () => {
    await new Promise((r) => setTimeout(r, 10)) // the held loader polls a real timer
  })
  expect(h.glows).toHaveLength(2)
})

it("keeps the old part in the scene until the new GLB is in it too", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const h = viewer(view.container)
  const parts = () => h.root.children.filter((c) => c.type === "Group" && c.children.length > 0)
  expect(parts()).toHaveLength(1)
  loads.hold = true
  view.rerender(<ViewerIsland glbUrl="/b.glb" />)
  await settle()
  expect(parts()).toHaveLength(1) // the old one, never a blank stage
  loads.hold = false
  await act(async () => {
    await new Promise((r) => setTimeout(r, 10))
  })
  expect(parts()).toHaveLength(2) // both, for the length of the dissolve
  await faded()
  expect(parts()).toHaveLength(1)
})

const fadeGroup = (opacity: number, transparent: boolean) => {
  const group = new Group()
  group.add(new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ opacity, transparent })))
  return group
}
const only = (group: Group) => (group.children[0] as Mesh).material as MeshStandardMaterial

it("crossfades one group into another and hands back the survivor's own sorting", () => {
  const from = fadeGroup(1, false)
  const to = fadeGroup(0.3, true) // a context mesh, which is translucent on purpose
  let clock = 0
  const steps: (() => void)[] = []
  const render = vi.fn()
  const onDone = vi.fn()
  crossfadeGroups(from, to, {
    seconds: 0.24,
    render,
    onDone,
    now: () => clock,
    schedule: (step) => {
      steps.push(step)
      return steps.length
    },
    unschedule: () => {},
  })
  expect(only(to).opacity).toBe(0)
  expect(only(from).depthWrite).toBe(false)

  clock = 120
  steps.pop()!()
  expect(only(to).opacity).toBeCloseTo(0.15)
  expect(only(from).opacity).toBeCloseTo(0.5)
  expect(onDone).not.toHaveBeenCalled()

  clock = 240
  steps.pop()!()
  expect(onDone).toHaveBeenCalledTimes(1)
  // The survivor goes back to what it was, so depth sorting is not degraded for good.
  expect(only(to).opacity).toBe(0.3)
  expect(only(to).transparent).toBe(true)
  expect(only(to).depthWrite).toBe(true)
  expect(render).toHaveBeenCalled()
})

it("cancels a crossfade without calling onDone and leaves the survivor whole", () => {
  const from = fadeGroup(1, false)
  const to = fadeGroup(1, false)
  const steps: (() => void)[] = []
  const onDone = vi.fn()
  const cancel = crossfadeGroups(from, to, {
    seconds: 0.24,
    render: () => {},
    onDone,
    now: () => 0,
    schedule: (step) => {
      steps.push(step)
      return steps.length
    },
    unschedule: () => {},
  })
  cancel()
  expect(onDone).not.toHaveBeenCalled()
  expect(only(to).opacity).toBe(1)
  expect(only(to).transparent).toBe(false)
  steps.pop()!() // a frame that lands after the cancel does nothing
  expect(only(to).opacity).toBe(1)
})

it("shows the gridfinity grid and its label for the length of the event", async () => {
  vi.useFakeTimers()
  const view = render(<ViewerIsland glbUrl="/a.glb" bed={[256, 256]} />)
  await act(async () => {
    await vi.runAllTimersAsync()
  })
  expect(view.container.textContent).not.toContain("Grid 42 mm")
  act(() => {
    window.dispatchEvent(new CustomEvent("nurb:gridfinity"))
  })
  expect(view.container.textContent).toContain("Grid 42 mm")
  act(() => {
    vi.advanceTimersByTime(4100)
  })
  expect(view.container.textContent).not.toContain("Grid 42 mm")
})

it("keeps the gridfinity grid while a gridfinity part is shown", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" bed={[256, 256]} gridfinity />)
  await settle()
  expect((viewer(view.container) as Holder & { pitch: number }).pitch).toBe(42)
  expect(view.container.textContent).toContain("Grid 42 mm")
  view.rerender(<ViewerIsland glbUrl="/b.glb" bed={[256, 256]} />)
  await settle()
  expect((viewer(view.container) as Holder & { pitch: number }).pitch).toBe(10)
  expect(view.container.textContent).not.toContain("Grid 42 mm")
})

it("nudges the azimuth a notch on a new settleKey and leaves the camera there", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" settleKey={1} />)
  await settle()
  const h = viewer(view.container)
  const angle = () => Math.atan2(h.camera.position.y, h.camera.position.x)
  const before = angle()
  view.rerender(<ViewerIsland glbUrl="/a.glb" settleKey={1} />)
  await settle()
  expect(angle()).toBeCloseTo(before) // the same key is not a request to move

  view.rerender(<ViewerIsland glbUrl="/a.glb" settleKey={2} />)
  await act(async () => {
    await new Promise((r) => setTimeout(r, 1600))
  })
  expect(angle() - before).toBeCloseTo(Math.PI / 12, 3)
  await act(async () => {
    await new Promise((r) => setTimeout(r, 120))
  })
  expect(angle() - before).toBeCloseTo(Math.PI / 12, 3) // no snap back
})

it("lays the purge line once the part lands, with no bed set", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" purge />)
  const h = viewer(view.container)
  // No bed and no geometry is no plate, so the greeting has nothing to wipe across yet.
  expect(h.purge).toBeNull()
  await settle()
  const drawn = h.purge
  expect(drawn).not.toBeNull()

  // And it is spent: the next build does not greet the user again.
  view.rerender(<ViewerIsland glbUrl="/b.glb" purge />)
  await settle()
  expect(h.purge).toBe(drawn)
})

it("says how many pieces landed, and pulls them apart without moving the bed or the markers' part", async () => {
  const counts: number[] = []
  const view = render(<ViewerIsland glbUrl="/a.glb" findings={findings} onPieces={(p) => counts.push(p.length)} />)
  await settle()
  view.rerender(<ViewerIsland glbUrl="/set.glb" findings={findings} onPieces={(p) => counts.push(p.length)} />)
  await settle()
  expect(counts).toEqual([0, 2])
  const h = viewer(view.container) as Holder & { marks: { visible: boolean } }
  const before = h.box.clone()
  const peg = h.part!.children.find((c) => c.userData.piece?.part === "peg")!

  view.rerender(<ViewerIsland glbUrl="/set.glb" findings={findings} explode={1} onPieces={(p) => counts.push(p.length)} />)
  await settle()
  expect(peg.position.z).toBeGreaterThan(0)
  expect(h.marks.visible).toBe(false)
  expect(h.box.equals(before)).toBe(true)

  view.rerender(<ViewerIsland glbUrl="/set.glb" findings={findings} explode={0} onPieces={(p) => counts.push(p.length)} />)
  await settle()
  expect(peg.position.z).toBe(0)
  expect(h.marks.visible).toBe(true)
})

it("keeps pulled-apart pieces in view, and gives the camera back at 0", async () => {
  const view = render(<ViewerIsland glbUrl="/set.glb" />)
  await settle()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera; controls: { target: Vector3 } }
  const before = h.camera.position.clone()
  const aim = h.controls.target.clone()

  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={1} />)
  await settle()
  // The peg lifts, so the camera's aim rises with the middle of the pieces, and every
  // corner of them is on screen.
  expect(h.controls.target.z).toBeGreaterThan(aim.z)
  h.camera.updateMatrixWorld()
  const seen = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(h.camera.projectionMatrix, h.camera.matrixWorldInverse))
  const apart = new Box3()
  for (const child of h.part!.children) apart.expandByObject(child)
  for (const x of [apart.min.x, apart.max.x])
    for (const y of [apart.min.y, apart.max.y])
      for (const z of [apart.min.z, apart.max.z]) expect(seen.containsPoint(new Vector3(x, y, z))).toBe(true)

  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0} />)
  await settle()
  expect(h.camera.position.distanceTo(before)).toBeLessThan(1e-6)
  expect(h.controls.target.distanceTo(aim)).toBeLessThan(1e-6)
})

it("rebuilds pulled apart on the bed it had assembled, and still gives the camera back", async () => {
  const view = render(<ViewerIsland glbUrl="/set.glb" />)
  await settle()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera; controls: { target: Vector3 }; marks: { visible: boolean } }
  const box = h.box.clone()
  const before = h.camera.position.clone()
  const aim = h.controls.target.clone()

  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={1} />)
  await settle()
  view.rerender(<ViewerIsland glbUrl="/set.glb?2" explode={1} />)
  await settle()
  const peg = h.part!.children.find((c) => c.userData.piece?.part === "peg")!
  expect(peg.position.z).toBeGreaterThan(0)
  expect(h.marks.visible).toBe(false)
  expect(h.box.equals(box)).toBe(true)

  view.rerender(<ViewerIsland glbUrl="/set.glb?2" explode={0} />)
  await settle()
  expect(peg.position.z).toBe(0)
  expect(h.camera.position.distanceTo(before)).toBeLessThan(1e-6)
  expect(h.controls.target.distanceTo(aim)).toBeLessThan(1e-6)
})

it("turns pulled-apart pieces with the part's up, plated as assembled", async () => {
  const view = render(<ViewerIsland glbUrl="/set.glb" />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl="/set.glb" up={[0, 1, 0]} />)
  await settle()
  const sideways = h.box.clone()
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={1} />)
  await settle()

  view.rerender(<ViewerIsland glbUrl="/set.glb" up={[0, 1, 0]} explode={1} />)
  await settle()
  const peg = h.part!.children.find((c) => c.userData.piece?.part === "peg")!
  expect(peg.position.length()).toBeGreaterThan(0)
  expect(h.box.equals(sideways)).toBe(true)

  view.rerender(<ViewerIsland glbUrl="/set.glb" up={[0, 1, 0]} explode={0} />)
  await settle()
  expect(peg.position.length()).toBe(0)
  expect(h.box.equals(sideways)).toBe(true)
})

it("keeps the floor and grid pitch label hidden through bed changes and rebuilds", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" gridfinity floorGrid={false} />)
  await settle()
  const h = viewer(view.container) as Holder & { plate: Group | null }
  expect(h.plate).toBeNull()
  view.rerender(<ViewerIsland glbUrl="/b.glb" gridfinity floorGrid={false} bed={[256, 256]} />)
  await settle()
  expect(h.plate).toBeNull()
  expect(view.container.textContent).not.toContain("Grid 42 mm")
  view.rerender(<ViewerIsland glbUrl="/b.glb" gridfinity bed={[256, 256]} />)
  expect(h.plate).toBeTruthy()
  expect(view.container.textContent).toContain("Grid 42 mm")
})

it("stops a drag at the poles, upright, and restores the view", async () => {
  vi.useFakeTimers()
  const report = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" viewCube onCamera={report} />)
  await settle()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera; controls: { rotateUp(angle: number): void } }
  act(() => view.getByLabelText("Front view").click())
  await act(async () => {
    h.controls.rotateUp(Math.PI)
    await vi.runAllTimersAsync()
  })
  expect(h.camera.position.y).toBeLessThanOrEqual(0)
  expect(h.camera.up.toArray()).toEqual([0, 0, 1])
  const under = matrix(h)
  const saved = report.mock.calls.at(-1)![0]
  view.unmount()
  const restored = render(<ViewerIsland glbUrl="/a.glb" viewCube camera={saved} />)
  await settle()
  matrix(viewer(restored.container)).forEach((value, i) => expect(value).toBeCloseTo(under[i], 5))
})

it.each(["Top", "Bottom"])("keeps the part's right side on the right in the %s view", async (name) => {
  const view = render(<ViewerIsland glbUrl="/a.glb" viewCube />)
  await settle()
  act(() => view.getByLabelText(`${name} view`).click())
  const h = viewer(view.container)
  h.camera.updateMatrixWorld()
  // The matrix's first column is the world direction that points right on screen.
  expect(h.camera.matrixWorld.elements[0]).toBeCloseTo(1, 4)
})

it("stops an orbit immediately to inspect the underside without picking a spot", async () => {
  vi.useFakeTimers()
  const onPick = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" viewCube onPick={onPick} />)
  await settle()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera; controls: { rotateUp(angle: number): void } }
  h.controls.rotateUp(1)
  await act(async () => {
    view.getByLabelText("Bottom view").click()
    await vi.runAllTimersAsync()
  })
  expect(h.camera.position.z).toBeLessThan(0)
  expect(h.camera.position.x).toBeCloseTo(0)
  expect(h.camera.position.y).toBeCloseTo(0)
  expect(onPick).not.toHaveBeenCalled()
})

it("snaps every patch of the cube to its face, edge or corner without changing zoom", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" viewCube />)
  await settle()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera; controls: { target: Vector3 } }
  const distance = h.camera.position.distanceTo(h.controls.target)
  const patches = view.getAllByLabelText(/ view$/)
  expect(patches).toHaveLength(54)
  const unique = new Set<string>()
  for (const patch of patches) {
    const label = patch.getAttribute("aria-label")!
    const normal = new Vector3(
      label.includes("Right") ? 1 : label.includes("Left") ? -1 : 0,
      label.includes("Back") ? 1 : label.includes("Front") ? -1 : 0,
      label.includes("Top") ? 1 : label.includes("Bottom") ? -1 : 0,
    )
    unique.add(normal.toArray().join())
    act(() => patch.click())
    const offset = h.camera.position.clone().sub(h.controls.target)
    // Straight down and straight up sit a hair off the pole, to keep a heading.
    expect(offset.distanceTo(normal.setLength(distance))).toBeLessThan(1e-3)
  }
  expect(unique.size).toBe(26)
})

function touchViewer() {
  const pick = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" onPick={pick} />)
  const canvas = view.container.querySelector("canvas")!
  const stage = canvas.parentElement!
  stage.getBoundingClientRect = canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600)
  Object.defineProperty(canvas, "clientHeight", { value: 600 })
  canvas.setPointerCapture = canvas.releasePointerCapture = vi.fn()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera; controls: { target: Vector3 } }
  const distance = () => h.camera.position.distanceTo(h.controls.target)
  const pointer = (type: string, id: number, x: number) =>
    canvas.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: 300 }), {
      pointerId: id, pointerType: "touch", isPrimary: id === 1,
    }))
  const touch = (type: string, ...xs: number[]) =>
    canvas.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
      targetTouches: xs.map((clientX) => ({ clientX, clientY: 300 })),
    }))
  const gesture = (type: string, scale: number, x = 400) =>
    canvas.dispatchEvent(Object.assign(new MouseEvent(type, { cancelable: true, clientX: x, clientY: 300 }), { scale }))
  return { ...view, pick, pointer, touch, gesture, distance, target: h.controls.target, camera: h.camera, canvas }
}

it.each(["WebKit pinch", "wheel"])("keeps the point under the cursor fixed during a %s", async (input) => {
  const { canvas, camera, target, gesture, distance } = touchViewer()
  await settle()
  canvas.getBoundingClientRect = () => new DOMRect(100, 75, 800, 600)
  camera.updateMatrixWorld()
  // Client (600, 300) on the offset canvas, at the depth of the orbit target.
  const point = new Vector3(0.25, 0.25, target.clone().project(camera).z).unproject(camera)
  const start = distance()
  if (input === "WebKit pinch") {
    gesture("gesturestart", 1, 600)
    gesture("gesturechange", 1.5, 600)
    gesture("gesturechange", 2, 600)
    gesture("gestureend", 2, 600)
  } else {
    canvas.dispatchEvent(new WheelEvent("wheel", { clientX: 600, clientY: 300, deltaY: -100, ctrlKey: true }))
  }
  expect(distance()).toBeLessThan(start)
  camera.updateMatrixWorld()
  point.project(camera)
  expect(point.x).toBeCloseTo(0.25)
  expect(point.y).toBeCloseTo(0.25)
})

it("pans and pinches from cumulative WebKit gestures, then releases the canvas", async () => {
  const { gesture, distance, target, unmount } = touchViewer()
  await settle()
  const start = distance()
  const aim = target.clone()
  expect(gesture("gesturestart", 1)).toBe(false)
  gesture("gesturechange", 1.25, 412)
  gesture("gesturechange", 2, 430)
  gesture("gestureend", 2, 430)
  expect(distance()).toBeCloseTo(start / 2)
  expect(target.distanceTo(aim)).toBeGreaterThan(0)
  gesture("gesturestart", 1)
  gesture("gesturechange", 0.5)
  expect(distance()).toBeCloseTo(start)
  unmount()
  expect(gesture("gesturechange", 3)).toBe(true)
})

it("uses touch contacts once even when WebKit also reports the pinch", async () => {
  const { touch, gesture, distance, target } = touchViewer()
  await settle()
  const start = distance()
  const aim = target.clone()
  touch("touchstart", 350, 450)
  gesture("gesturestart", 1)
  touch("touchmove", 330, 530)
  gesture("gesturechange", 2)
  expect(distance()).toBeCloseTo(start / 2)
  expect(target.distanceTo(aim)).toBeGreaterThan(0)
  touch("touchcancel")
  gesture("gestureend", 2)
  touch("touchstart", 200, 300)
  touch("touchmove", 225, 275)
  expect(distance()).toBeCloseTo(start)
})

it("leaves paired pointers to OrbitControls and never picks with the resting finger", async () => {
  const { pointer, touch, distance, pick } = touchViewer()
  await settle()
  const start = distance()
  pointer("pointerdown", 1, 300)
  pointer("pointerdown", 2, 400)
  touch("touchstart", 300, 400)
  pointer("pointermove", 1, 200)
  touch("touchmove", 200, 400)
  expect(distance()).toBeCloseTo(start / 2)
  pointer("pointerup", 2, 400)
  touch("touchend", 200)
  pointer("pointerup", 1, 200)
  touch("touchend")
  expect(pick).not.toHaveBeenCalled()

  // A pointer-only browser never sends a touchstart to cancel the tap.
  pointer("pointerdown", 1, 300)
  pointer("pointerdown", 2, 400)
  pointer("pointerup", 2, 400)
  pointer("pointerup", 1, 300)
  expect(pick).not.toHaveBeenCalled()
  pointer("pointerdown", 1, 400)
  pointer("pointerup", 1, 400)
  expect(pick).toHaveBeenCalledOnce()
})

it("uses Mac screen contacts over an emulated mouse drag and releases the camera afterward", async () => {
  const { container, pointer, gesture, distance, pick, target } = touchViewer()
  await settle()
  const canvas = container.querySelector("canvas")!
  const hit = vi.fn().mockReturnValue(canvas)
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: hit })
  const send = (start: boolean, points: number[][] | null) =>
    window.dispatchEvent(new CustomEvent("nurb-touch", { detail: { start, points } }))
  const home = distance()
  const aim = target.clone()
  try {
    hit.mockReturnValueOnce(document.body)
    send(true, [[0.1, 0.5], [0.5, 0.5]])
    send(false, [[0.3, 0.5], [0.5, 0.5]])
    expect(distance()).toBeCloseTo(home)
    send(true, [[0.4, 0.5], [0.6, 0.5]])
    pointer("pointerdown", 1, 400)
    pointer("pointerup", 1, 400)
    expect(pick).not.toHaveBeenCalled()
    send(false, [[0.45, 0.5], [0.65, 0.5]])
    expect(target.distanceTo(aim)).toBeGreaterThan(0)
    expect(distance()).toBeCloseTo(home)
    gesture("gesturestart", 1)
    gesture("gesturechange", 2)
    send(false, [[0.35, 0.5], [0.75, 0.5]])
    expect(distance()).toBeCloseTo(home / 2)
    send(false, null)
    gesture("gesturestart", 1)
    gesture("gesturechange", 0.5)
    expect(distance()).toBeCloseTo(home)
  } finally {
    Reflect.deleteProperty(document, "elementFromPoint")
  }
})

it("draws only the linked rims and clears them before the replacement mesh lands", async () => {
  const holes = [
    { param: "bore", center: [5, 0, 0], diameter: 8, depth: 20, axis: 2 },
    { param: "mount", center: [-5, 0, 0], diameter: 6, depth: 20, axis: 2 },
  ] satisfies import("../types").HoleControl[]
  const view = render(<ViewerIsland glbUrl="/a.glb" holes={holes} />)
  await settle()
  const h = viewer(view.container) as Holder & { rims: Group }
  const before = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/a.glb" holes={holes} activeSize="bore" />)
  expect(h.rims.children.map((rim) => rim.position.toArray())).toEqual([[5, 0, -10], [5, 0, 10]])
  expect(matrix(h)).toEqual(before)
  loads.hold = true
  view.rerender(<ViewerIsland glbUrl="/b.glb" holes={holes} activeSize="bore" />)
  expect(h.rims.children).toHaveLength(0)
  loads.hold = false
  view.rerender(<ViewerIsland glbUrl="/b.glb" />)
  await act(async () => { await new Promise((r) => setTimeout(r, 10)) })
  expect(h.rims.children).toHaveLength(0)
})

it("keeps focus on a touch-picked rim but lets the next canvas tap dismiss it", async () => {
  const holes = [{ param: "bore", center: [0, 0, 0], diameter: 8, depth: 20, axis: 2 }] satisfies import("../types").HoleControl[]
  const onFeature = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" holes={holes} onFeature={onFeature} />)
  await settle()
  const canvas = view.container.querySelector("canvas")!
  canvas.parentElement!.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600)
  canvas.setPointerCapture = canvas.releasePointerCapture = vi.fn()
  const h = viewer(view.container) as Holder & { camera: PerspectiveCamera }
  const tap = (x: number) => {
    const at = h.part!.getWorldPosition(new Vector3()).add(new Vector3(x, 0, 10)).project(h.camera)
    const init = { bubbles: true, cancelable: true, clientX: 400 * (1 + at.x), clientY: 300 * (1 - at.y) }
    for (const type of ["pointerdown", "pointerup"]) {
      canvas.dispatchEvent(Object.assign(new MouseEvent(type, init), { pointerId: 1, pointerType: "touch", isPrimary: true }))
    }
    return canvas.dispatchEvent(new MouseEvent("mousedown", init))
  }
  expect(tap(4.1)).toBe(false)
  expect(onFeature).toHaveBeenCalledWith(holes[0])
  expect(tap(12)).toBe(true)
  expect(onFeature).toHaveBeenLastCalledWith(null)
})

it("swings only the selected piece around its offset axis and restores it on exit", async () => {
  const track: import("./assemblyMotion").MotionTrack = {
    name: "peg", pieces: [1], at: 10, positions: [10, 100], states: ["clear", "overlap"],
    origin: [5, 0, 0], axis: [0, 0, 1],
  }
  const view = render(<ViewerIsland glbUrl="/set.glb" />)
  await settle()
  const h = viewer(view.container) as Holder & { marks: { visible: boolean } }
  const [board, peg] = h.part!.children
  const playback = { track, tracks: [track], frame: 1, seek: vi.fn() }
  view.rerender(<ViewerIsland glbUrl="/set.glb" playback={playback} />)
  expect(board.matrix.equals(new Matrix4())).toBe(true)
  expect(peg.position.distanceTo(new Vector3(5, -5, 0))).toBeLessThan(1e-6)
  expect(h.marks.visible).toBe(false)
  view.rerender(<ViewerIsland glbUrl="/set.glb" />)
  expect(peg.matrix.equals(new Matrix4())).toBe(true)
  expect(h.marks.visible).toBe(true)
})

it("scrubs a turn sideways and lets a crosswise drag on the same piece orbit", async () => {
  const track: import("./assemblyMotion").MotionTrack = {
    name: "peg", pieces: [1], at: 0, positions: [0, 90], states: ["clear", "clear"],
    origin: [0, 0, 0], axis: [0, 0, 1],
  }
  const playback = { track, tracks: [track], frame: 0, seek: vi.fn() }
  const view = render(<ViewerIsland glbUrl="/set.glb" playback={playback} />)
  await settle()
  const h = viewer(view.container)
  const before = matrix(h)
  const canvas = view.container.querySelector("canvas")!
  canvas.parentElement!.getBoundingClientRect = canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600)
  Object.defineProperty(canvas, "clientHeight", { value: 600 })
  canvas.setPointerCapture = canvas.releasePointerCapture = vi.fn()
  const pointer = (type: string, x: number, y: number) =>
    canvas.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }), {
      pointerId: 1, pointerType: "mouse", isPrimary: true,
    }))
  pointer("pointermove", 400, 300)
  expect(canvas.parentElement!.style.cursor).toBe("grab")
  pointer("pointerdown", 400, 300)
  pointer("pointermove", 560, 300)
  pointer("pointerup", 560, 300)
  expect(playback.seek).toHaveBeenCalledWith(track, 1, true)
  expect(matrix(h)).toEqual(before)
  pointer("pointerdown", 400, 300)
  pointer("pointermove", 400, 420)
  pointer("pointerup", 400, 420)
  expect(playback.seek).toHaveBeenCalledTimes(1)
  expect(matrix(h)).not.toEqual(before)
})

const cells: Sketch = {
  id: "s1",
  shapes: [
    { kind: "cylinder", label: "Battery", size: [14, 14, 50], at: [100, 0, 25], axis: "z", rotate: [0, 0, 0], inner: null,
      repeat: [{ count: 4, step: [16, 0, 0] }, { count: 2, step: [0, 16, 0] }] },
    { kind: "plate", label: "Lid", size: [64, 32, 2], at: [124, 8, 51], axis: "z", rotate: [0, 0, 0], inner: null, repeat: [] },
    { kind: "box", label: "Lid", size: [10, 2, 2], at: [124, 8, 51], axis: "z", rotate: [0, 0, 0], inner: null, repeat: [] },
  ],
  motion: { kind: "hinge", moves: ["Lid"], at: [124, 24, 51], axis: "x", angle: -90 },
}

it("draws a sketch with every repeat, standing in the middle of the bed", async () => {
  const view = render(<ViewerIsland glbUrl={null} sketch={cells} bed={[200, 200]} />)
  await faded()
  const h = viewer(view.container)
  const rest = h.sketch!.children[0]
  expect(rest.children.filter((o) => (o as Mesh).geometry.type !== "LineSegmentsGeometry")).toHaveLength(10)
  expect(h.box.min.z).toBeCloseTo(0)
  expect(h.box.getCenter(new Vector3()).x).toBeCloseTo(0)
  const said = [...view.container.querySelectorAll("div")].map((el) => el.textContent)
  expect(said).toContain("Battery × 8")
  expect(said).toContain("Lid")
  // The lid once more where it opens to: up on its back edge.
  const open = new Box3().setFromObject(h.sketch!.children[1]).getSize(new Vector3())
  expect(open.z).toBeCloseTo(32)
  expect(open.y).toBeCloseTo(2)
})

it("puts the first build where the sketch was without moving the camera", async () => {
  const view = render(<ViewerIsland glbUrl={null} sketch={cells} bed={[200, 200]} />)
  await act(async () => {
    await new Promise((r) => setTimeout(r, duration.arrive * 1000 + 120))
  })
  const h = viewer(view.container)
  act(() => {
    h.camera.position.set(-97.5, 82.25, 71.75)
    h.controls.update()
  })
  const before = matrix(h)
  const sketch = h.sketch!
  loads.hold = true
  view.rerender(<ViewerIsland glbUrl="/a.glb" sketch={null} bed={[200, 200]} />)
  await settle()
  expect(h.root.children, "the stage is never bare").toContain(sketch)
  loads.hold = false
  await faded()
  expect(h.part).toBeTruthy()
  expect(h.sketch).toBeNull()
  expect(h.root.children).not.toContain(sketch)
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(before[i], 6))
})

it("marks a part in its own coordinates, and lets the mark go with it", async () => {
  const mark = { ...cells, id: "s2", motion: null }
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl="/a.glb" sketch={mark} />)
  await faded()
  expect(h.sketch!.position).toEqual((h.part as unknown as Group).position)
  view.rerender(<ViewerIsland glbUrl="/a.glb" sketch={null} />)
  await faded()
  expect(h.sketch).toBeNull()
  expect(h.part).toBeTruthy()
})

it("waits for the part before it marks it, and keeps the view the person left", async () => {
  const camera = { position: [60, 70, 80] as [number, number, number], target: [0, 0, 10] as [number, number, number] }
  const view = render(<ViewerIsland glbUrl="/a.glb" sketch={{ ...cells, motion: null }} camera={camera} />)
  const h = viewer(view.container)
  expect(h.sketch).toBeNull()
  await faded()
  expect(h.sketch).toBeTruthy()
  expect(h.camera.position.x).toBeCloseTo(60)
  expect(h.camera.position.z).toBeCloseTo(80)
})

it("moves nothing for someone who asked for less motion", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }))
  const view = render(<ViewerIsland glbUrl={null} sketch={null} bed={[200, 200]} />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl={null} sketch={cells} bed={[200, 200]} />)
  await settle()
  const placed = matrix(h)
  const lines = h.sketch!.children[0].children[1] as unknown as { material: { opacity: number } }
  expect(lines.material.opacity).toBe(1)
  await faded()
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(placed[i], 6))
})

/** The see-through shapes over the part, as boxes in the part's own mm. */
const changeBoxes = (h: { change: Group | null }) => {
  const out: Box3[] = []
  h.change?.traverse((o) => {
    if ((o as Mesh).isMesh && (o as Mesh).material instanceof Object && !(o as { isLineSegments2?: boolean }).isLineSegments2) {
      const box = new Box3().setFromBufferAttribute((o as Mesh).geometry.attributes.position as never)
      out.push(box.translate(o.position))
    }
  })
  return out
}

it("draws a size where it is going, and keeps it until the new model is on the stage", async () => {
  const { container, rerender } = render(<ViewerIsland glbUrl="/a.glb" change={null} />)
  const h = (container.firstChild as HTMLElement & { __nurbViewer: { part: Group | null; change: Group | null } }).__nurbViewer
  await vi.waitFor(() => expect(h.part).not.toBeNull())
  expect(h.change).toBeNull()
  // 40 wide becomes 60: both ends move, and the box still stands on the bed.
  rerender(<ViewerIsland glbUrl="/a.glb" change={{ outline: { x: 60 } }} />)
  const [outline] = changeBoxes(h)
  expect([outline.min.x, outline.max.x, outline.min.z, outline.max.z]).toEqual([-30, 30, -10, 10])
  expect(h.change!.position).toEqual(h.part!.position)
  // Taller grows upward only.
  rerender(<ViewerIsland glbUrl="/a.glb" change={{ outline: { z: 30 } }} />)
  expect([changeBoxes(h)[0].min.z, changeBoxes(h)[0].max.z]).toEqual([-10, 20])
  // The new model is asked for and has not come: the preview stays over the old one.
  const first = h.part
  loads.hold = true
  rerender(<ViewerIsland glbUrl="/b.glb" change={null} instantSwap />)
  await new Promise((r) => setTimeout(r, 5))
  expect(h.part).toBe(first)
  expect(h.change).not.toBeNull()
  loads.hold = false
  await vi.waitFor(() => expect(h.part).not.toBe(first))
  expect(h.change).toBeNull()
})

it("moves only the flat side a size drives, and draws a hole at its next diameter", async () => {
  const face = { param: "wall", axis: 0 as const, center: [20, 0, 0] as [number, number, number], sign: 1, travel: -1, position: false }
  const hole = { param: "bore", axis: 2 as const, center: [5, 0, 0] as [number, number, number], diameter: 6, depth: 20 }
  const { container } = render(<ViewerIsland glbUrl="/a.glb" change={{ sides: [{ face, by: 3 }], holes: [{ hole, diameter: 8 }] }} />)
  const h = (container.firstChild as HTMLElement & { __nurbViewer: { change: Group | null } }).__nurbViewer
  await vi.waitFor(() => expect(h.change).not.toBeNull())
  const [rim, side] = changeBoxes(h)
  expect(rim.max.x - rim.min.x).toBeCloseTo(8)
  expect([side.min.x, side.max.x, side.min.y, side.max.y]).toEqual([17, 17, -15, 15])
})

const back = { name: "Far side", at: [0, 0, 0] as [number, number, number], from: [0, 1, 0.3] as [number, number, number], across: 90 }
const at = (p: object) => p as Vector3
const pickView = (view: ReturnType<typeof render>, name: string) => {
  fireEvent.click(view.getByRole("button", { name: "Camera views" }))
  fireEvent.click(view.getByText(name))
}

it("swings around the part to a saved view, never through it, and says where it came to rest", async () => {
  const onCamera = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" viewCube views={[back]} onCamera={onCamera} />)
  await settle()
  const h = viewer(view.container)
  const away = () => at(h.camera.position).distanceTo(at(h.controls.target))
  const start = away()
  pickView(view, "Far side")
  let nearest = Infinity
  await act(async () => {
    const until = performance.now() + duration.arrive * 1000 + 120
    while (performance.now() < until) {
      nearest = Math.min(nearest, away())
      await new Promise((r) => setTimeout(r, 8))
    }
  })
  expect(nearest).toBeGreaterThan(Math.min(start, away()) - 1)
  expect(h.camera.position.y).toBeGreaterThan(50)
  const said = onCamera.mock.lastCall![0].position as [number, number, number]
  expect(new Vector3(...said).distanceTo(at(h.camera.position))).toBeLessThan(1e-6)
})

it("gives the camera to a hand that takes it on the way to a saved view", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" viewCube views={[back]} />)
  await settle()
  const h = viewer(view.container)
  pickView(view, "Far side")
  await act(async () => { await new Promise((r) => setTimeout(r, 60)) })
  act(() => h.controls.dispatchEvent({ type: "start" }))
  const held = matrix(h)
  await act(async () => { await new Promise((r) => setTimeout(r, duration.arrive * 1000)) })
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(held[i], 6))
})

it("cuts the pieces where they stand once they are back together", async () => {
  const view = render(<ViewerIsland glbUrl="/set.glb" explode={1} />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0} section={{ axis: "z", t: 0.5 }} />)
  await settle()
  // The set is 18 mm tall, so the middle is 9 up and not somewhere in the gap that was there.
  expect(Math.abs(h.plane.constant)).toBeCloseTo(9)
})

it("draws the shadow again for a change on the bed, not for a turn of the camera", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  await act(async () => { await new Promise((r) => setTimeout(r, 60)) })
  const h = viewer(view.container)
  expect(h.shade).toBe(false)
  act(() => h.controls.dispatchEvent({ type: "change" }))
  expect(h.shade).toBe(false)
  view.rerender(<ViewerIsland glbUrl="/a.glb" seeThrough />)
  expect(h.shade).toBe(true)
})

const swing = {
  name: "hinge", pieces: [], bodies: [1], at: 0, positions: Array.from({ length: 19 }, (_, i) => i * 10),
  states: Array.from({ length: 19 }, (_, i) => (i === 17 ? "catch" : i === 18 ? "contact" : "clear")),
  origin: [20, 0, 10], axis: [0, -1, 0],
  marks: [{ kind: "catch", at: 170, where: [0, 0, 20], depth: 0.6 }],
} as unknown as import("./assemblyMotion").MotionTrack

/** A pointer on the stage, or on a handle over it. */
const pointer = (el: Element, type: string, x: number, y: number) =>
  act(() => {
    el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }), { pointerId: 1, pointerType: "mouse", isPrimary: true }))
  })

/** Lays the stage out at 800 x 600, which jsdom leaves at nothing. */
function laidOut(view: ReturnType<typeof render>) {
  const canvas = view.container.querySelector("canvas")!
  const box = () => new DOMRect(0, 0, 800, 600)
  canvas.parentElement!.getBoundingClientRect = canvas.getBoundingClientRect = box
  canvas.setPointerCapture = canvas.releasePointerCapture = vi.fn()
  return canvas
}

function onScreen(h: Holder, x: number, y: number, z: number): [number, number] {
  const camera = (h as Holder & { camera: PerspectiveCamera }).camera
  const at = (h.part as unknown as Group).localToWorld(new Vector3(x, y, z)).project(camera)
  return [400 * (1 + at.x), 300 * (1 - at.y)]
}

it("swings a hinged body along its own path by the handle on it", async () => {
  const seek = vi.fn()
  const props = (frame: number) => ({ glbUrl: "/box.glb", playback: { track: swing, tracks: [swing], frame, seek } })
  const view = render(<ViewerIsland {...props(0)} />)
  await settle()
  laidOut(view)
  const h = viewer(view.container)
  const [base, lid] = h.part!.children
  const handle = view.container.querySelector("[data-motion=hinge]") as HTMLElement
  Object.defineProperty(handle, "offsetParent", { value: handle.parentElement })
  handle.setPointerCapture = vi.fn()
  // The far edge of the lid, 40 out from the hinge, and where it stands at a right angle.
  const start = onScreen(h, 20 + 44, 0, 10)
  pointer(handle, "pointerdown", ...start)
  pointer(handle, "pointermove", ...onScreen(h, 20 + 44 * Math.SQRT1_2, 0, 10 + 44 * Math.SQRT1_2))
  pointer(handle, "pointermove", ...onScreen(h, 20, 0, 10 + 44))
  pointer(handle, "pointerup", ...start)
  const [, frame, dragged] = seek.mock.lastCall!
  // The path is worked out from the lid's own corners, so it is near the arc above and not on it.
  expect(Math.abs(swing.positions[frame])).toBeGreaterThanOrEqual(70)
  expect(Math.abs(swing.positions[frame])).toBeLessThanOrEqual(110)
  expect(dragged).toBe(true)
  view.rerender(<ViewerIsland {...props(9)} />)
  expect(base.matrix.equals(new Matrix4())).toBe(true)
  expect(lid.matrix.equals(new Matrix4())).toBe(false)
  expect(view.container.querySelector("[data-motion-at]")!.textContent).toBe("90°")
})

it("sends a click on the handle on to the part under it, but not a drag, and draws none when they are off", async () => {
  const onSelect = vi.fn()
  const seek = vi.fn()
  const props = { glbUrl: "/box.glb", onSelect, playback: { track: swing, tracks: [swing], frame: 0, seek } }
  const view = render(<ViewerIsland {...props} />)
  await settle()
  laidOut(view)
  const h = viewer(view.container)
  const handle = view.container.querySelector("[data-motion=hinge]") as HTMLElement
  Object.defineProperty(handle, "offsetParent", { value: handle.parentElement })
  handle.setPointerCapture = vi.fn()
  const on = onScreen(h, -5, 2, 10)
  pointer(handle, "pointerdown", ...on)
  pointer(handle, "pointerup", ...on)
  expect(seek).not.toHaveBeenCalled()
  expect(onSelect.mock.lastCall![0]).toMatchObject({ kind: "face", on: "part" })
  onSelect.mockClear()
  pointer(handle, "pointerdown", ...onScreen(h, 64, 0, 10))
  pointer(handle, "pointermove", ...onScreen(h, 20, 0, 54))
  pointer(handle, "pointerup", ...onScreen(h, 20, 0, 54))
  expect(seek).toHaveBeenCalled()
  expect(onSelect).not.toHaveBeenCalled()
  view.rerender(<ViewerIsland {...props} motionHandles={false} />)
  expect(view.container.querySelector("[data-motion]")).toBeNull()
  view.rerender(<ViewerIsland {...props} motionHandles />)
  await waitFor(() => expect((view.container.querySelector("[data-motion]") as HTMLElement).style.visibility).toBe("visible"))
})

it("hides what a part is shown with while its pieces are apart, and only then", async () => {
  const view = render(<ViewerIsland glbUrl="/set.glb" />)
  await settle()
  const h = viewer(view.container)
  const thing = new Mesh()
  thing.name = "context"
  ;(h.part as unknown as Group).add(thing)
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0.5} />)
  expect(thing.visible).toBe(false)
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0} />)
  expect(thing.visible).toBe(true)
  // Someone who had them off keeps them off when the pieces come back.
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0.5} scenery={false} />)
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0} scenery={false} />)
  expect(thing.visible).toBe(false)
})

it("measures what is clicked, says when a piece it is on has moved, and lets go when one moves again", async () => {
  const onMeasure = vi.fn()
  const seek = vi.fn()
  const props = (frame: number, more = {}) => ({ glbUrl: "/box.glb", measuring: true, onMeasure, playback: { track: swing, tracks: [swing], frame, seek }, ...more })
  const view = render(<ViewerIsland {...props(18)} />)
  await settle()
  const canvas = laidOut(view)
  const h = viewer(view.container) as Holder & { ruler: Group }
  const click = (at: [number, number]) => {
    pointer(canvas, "pointerdown", ...at)
    pointer(canvas, "pointerup", ...at)
  }
  click(onScreen(h, -10, 0, 20)) // the lid, folded over onto the base
  expect(onMeasure.mock.lastCall![0].first).toMatchObject({ kind: "face", piece: 1 })
  click(onScreen(h, 20, -5, 5)) // the base's right side
  const found = onMeasure.mock.lastCall![0]
  expect(found.second).toMatchObject({ kind: "face", piece: 0 })
  expect(found.moved).toBe(true)
  view.rerender(<ViewerIsland {...props(18, { measurement: found })} />)
  expect(h.ruler.children).toHaveLength(3) // both faces, and the gap between them
  view.rerender(<ViewerIsland {...props(10, { measurement: found })} />)
  expect(onMeasure).toHaveBeenLastCalledWith(null)
})

it("keeps a cut where it stands while a lid swings through it", async () => {
  const onSection = vi.fn()
  const section = { axis: "z" as const, t: 0.5 }
  const props = (frame: number) => ({ glbUrl: "/box.glb", section, onSection, playback: { track: swing, tracks: [swing], frame, seek: vi.fn() } })
  const view = render(<ViewerIsland {...props(0)} />)
  await settle()
  const h = viewer(view.container) as Holder & { plane: { constant: number } }
  const stood = Math.abs(h.plane.constant)
  view.rerender(<ViewerIsland {...props(9)} />)
  // Upright, the lid makes the part five times as tall, and the cut is still 5 mm up.
  expect(Math.abs(h.plane.constant)).toBeCloseTo(stood, 3)
  expect(onSection.mock.lastCall![0].t).toBeLessThan(0.2)
})

it("reports a clicked face with the ones like it, and nothing for empty ground", async () => {
  const onSelect = vi.fn()
  const view = render(<ViewerIsland glbUrl="/box.glb" onSelect={onSelect} />)
  await settle()
  const canvas = laidOut(view)
  const h = viewer(view.container) as Holder & { picks: Group }
  const at = onScreen(h, -5, 2, 10)
  pointer(canvas, "pointerdown", ...at)
  pointer(canvas, "pointerup", ...at)
  const feature = onSelect.mock.lastCall![0]
  expect(feature).toMatchObject({ kind: "face", normal: [0, 0, 1], piece: 0, count: 1 })
  view.rerender(<ViewerIsland glbUrl="/box.glb" onSelect={onSelect} selected={feature.id} />)
  expect(h.picks.children).toHaveLength(1)
  pointer(canvas, "pointerdown", 5, 5)
  pointer(canvas, "pointerup", 5, 5)
  expect(onSelect).toHaveBeenLastCalledWith(null, false)
  view.rerender(<ViewerIsland glbUrl="/box.glb" onSelect={onSelect} selected={null} />)
  expect(h.picks.children).toHaveLength(0)
})

it("takes the spot itself on a surface with no features and on the object beside the part", async () => {
  const onSelect = vi.fn()
  const view = render(<ViewerIsland glbUrl="/box.glb" onSelect={onSelect} />)
  await settle()
  const canvas = laidOut(view)
  const h = viewer(view.container) as Holder & { part: Group }
  const mesh = h.part.children.find((o) => (o as Mesh).isMesh) as Mesh
  const at = onScreen(h, -5, 2, 10)
  const click = () => {
    pointer(canvas, "pointerdown", ...at)
    pointer(canvas, "pointerup", ...at)
    return onSelect.mock.lastCall![0]
  }
  const name = mesh.name
  mesh.name = "context"
  const beside = click()
  expect(beside).toMatchObject({ kind: "spot", on: "object", count: 1 })
  beside.at.forEach((v: number, i: number) => expect(v).toBeCloseTo([-5, 2, 10][i], 1))
  mesh.name = name
  expect(click()).toMatchObject({ kind: "face", on: "part" })
})

const detail = { id: "s1", at: [5, 0, 0] as [number, number, number], from: [0, 1, 0.3] as [number, number, number], across: 30 }
const arrived = () => act(async () => { await new Promise((r) => setTimeout(r, duration.arrive * 1000 + 60)) })

it("follows to what is shown, and gives the person's own view back after", async () => {
  const onCamera = vi.fn()
  const onTurned = vi.fn()
  const props = (follow: typeof detail | null) => ({ glbUrl: "/a.glb", follow, onCamera, onTurned })
  const view = render(<ViewerIsland {...props(null)} />)
  await settle()
  const h = viewer(view.container)
  act(() => {
    h.camera.position.set(60, -50, 40)
    h.controls.target.set(1, 2, 3)
    h.controls.update()
  })
  const mine = matrix(h)
  view.rerender(<ViewerIsland {...props(detail)} />)
  await arrived()
  expect(at(h.controls.target).x).toBeCloseTo(5)
  expect(h.camera.position.y).toBeGreaterThan(20)
  // Their view was told once as it was, and never the one they were taken to.
  expect(onCamera.mock.calls.every(([said]) => Math.abs(said.position[0] - 60) < 1e-6)).toBe(true)
  view.rerender(<ViewerIsland {...props({ ...detail, id: "s2", from: [1, 0, 0.3] })} />)
  await arrived()
  view.rerender(<ViewerIsland {...props(null)} />)
  await arrived()
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(mine[i], 5))
  expect(onTurned).not.toHaveBeenCalled()
})

it("leaves the camera with a person who turns the part while following", async () => {
  const onTurned = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" follow={null} onTurned={onTurned} />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={detail} onTurned={onTurned} />)
  await arrived()
  act(() => {
    h.controls.dispatchEvent({ type: "start" })
    h.camera.position.set(-60, -50, 40)
    h.controls.update()
    h.controls.dispatchEvent({ type: "end" })
  })
  expect(onTurned).toHaveBeenCalledTimes(1)
  const theirs = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={null} onTurned={onTurned} />)
  await arrived()
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(theirs[i], 5))
})

it("gives the view to a person who turns the part with a 3D mouse while following", async () => {
  const onTurned = vi.fn()
  const onCamera = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" follow={null} onTurned={onTurned} onCamera={onCamera} />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={detail} onTurned={onTurned} onCamera={onCamera} />)
  await arrived()
  onCamera.mockClear()
  await act(async () => {
    steer({ axes: [0, 0, 0, 0, 0, 1], buttons: 0 })
    await new Promise((r) => setTimeout(r, 100))
    steer({ axes: [0, 0, 0, 0, 0, 0], buttons: 0 })
    await new Promise((r) => setTimeout(r, 1200))
  })
  expect(onTurned).toHaveBeenCalledTimes(1)
  expect(onCamera).toHaveBeenCalledTimes(1) // kept with the part, like any other view of theirs
  const theirs = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={null} onTurned={onTurned} onCamera={onCamera} />)
  await arrived()
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(theirs[i], 5))
})

it("keeps the view with a held cap when the mouse clicks meanwhile", async () => {
  const onTurned = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" follow={null} onTurned={onTurned} />)
  await settle()
  const h = viewer(view.container) as Holder & { hand: boolean }
  await act(async () => {
    steer({ axes: [0, 0, 0, 0, 0, 0.5], buttons: 0 })
    await new Promise((r) => setTimeout(r, 60))
  })
  act(() => {
    h.controls.dispatchEvent({ type: "start" })
    h.controls.dispatchEvent({ type: "end" })
  })
  expect(h.hand).toBe(true)
  await act(async () => {
    steer({ axes: [0, 0, 0, 0, 0, 0], buttons: 0 })
    await new Promise((r) => setTimeout(r, 100))
  })
  expect(h.hand).toBe(false)
})

it("fits the part from the side it is seen from, and goes back to the starting view", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  const view = render(<ViewerIsland glbUrl="/a.glb" />)
  await settle()
  const h = viewer(view.container)
  const opened = matrix(h)
  act(() => {
    h.camera.position.set(500, 500, 100)
    h.controls.target.set(60, 60, 0)
    h.controls.update()
  })
  const side = matrix(h).slice(8, 11)
  act(() => steer({ axes: [0, 0, 0, 0, 0, 0], buttons: 0b10 }))
  matrix(h).slice(8, 11).forEach((v, i) => expect(v).toBeCloseTo(side[i], 5))
  const { x, y, z } = h.box.getCenter(new Vector3())
  const { target } = h.controls as unknown as { target: Vector3 }
  target.toArray().forEach((v, i) => expect(v).toBeCloseTo([x, y, z][i], 5))
  act(() => {
    steer({ axes: [0, 0, 0, 0, 0, 0], buttons: 0 })
    steer({ axes: [0, 0, 0, 0, 0, 0], buttons: 0b01 })
    steer({ axes: [0, 0, 0, 0, 0, 0], buttons: 0 })
  })
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(opened[i], 5))
})

it("never pulls the view out of a hand that is turning it", async () => {
  const onTurned = vi.fn()
  const view = render(<ViewerIsland glbUrl="/a.glb" follow={null} onTurned={onTurned} />)
  await settle()
  const h = viewer(view.container)
  act(() => h.controls.dispatchEvent({ type: "start" }))
  const held = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={detail} onTurned={onTurned} />)
  await arrived()
  expect(onTurned).toHaveBeenCalledTimes(1)
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(held[i], 5))
})

it("jumps to what is shown when motion is turned down", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  const view = render(<ViewerIsland glbUrl="/a.glb" follow={null} />)
  await settle()
  const h = viewer(view.container)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={detail} />)
  expect(at(h.controls.target).x).toBeCloseTo(5)
  expect(h.camera.position.y).toBeGreaterThan(20)
})

it("cuts where somebody else says, then gives the person's own cut and pose back as they were", async () => {
  const onSection = vi.fn()
  const mine = { axis: "x" as const, t: 0.25 }
  const hinge = (frame: number) => ({ track: swing, tracks: [swing], frame, seek: vi.fn() })
  const view = render(<ViewerIsland glbUrl="/box.glb" section={mine} onSection={onSection} playback={hinge(9)} />)
  await settle()
  const h = viewer(view.container)
  const [normal, constant] = [h.plane.normal.toArray(), h.plane.constant]
  const lid = () => h.part!.children[1].matrix.toArray()
  const stood = lid()
  const shown = { axis: "x" as const, t: 0.5, mm: 10, away: -1 as const }
  view.rerender(<ViewerIsland glbUrl="/box.glb" posedBy="s1" follow={{ ...detail, from: [-1, 0, 0.2] }} section={shown} playback={hinge(18)} />)
  await arrived()
  // 10 mm along the part's own x, which the bed has moved, with the low side taken away.
  expect(h.plane.normal.x).toBe(1)
  expect(h.plane.distanceToPoint((h.part as unknown as Group).localToWorld(new Vector3(10, 0, 0)))).toBeCloseTo(0)
  view.rerender(<ViewerIsland glbUrl="/box.glb" section={mine} onSection={onSection} playback={hinge(9)} />)
  await arrived()
  expect(h.plane.normal.toArray()).toEqual(normal)
  expect(h.plane.constant).toBeCloseTo(constant)
  expect(lid()).toEqual(stood)
  expect(onSection).not.toHaveBeenCalled()
})

it("poses a hinge that is shown while the pieces are pulled apart, and pulls them apart again after", async () => {
  const slide = { name: "peg", pieces: [1], at: 0, positions: [0, 5], states: ["clear", "clear"], origin: [0, 0, 0], axis: [0, 0, 1] } as unknown as import("./assemblyMotion").MotionTrack
  const view = render(<ViewerIsland glbUrl="/set.glb" explode={1} />)
  await settle()
  const h = viewer(view.container)
  const before = matrix(h)
  const peg = () => h.part!.children[1].matrix.toArray()
  const apart = h.part!.children[1].position.toArray()
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={0} posedBy="s1" follow={detail} playback={{ track: slide, tracks: [slide], frame: 1, seek: vi.fn() }} />)
  await arrived()
  expect(peg()).not.toEqual(new Matrix4().toArray())
  view.rerender(<ViewerIsland glbUrl="/set.glb" explode={1} />)
  await arrived()
  expect(h.part!.children[1].position.toArray()).toEqual(apart)
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(before[i], 5))
})

it("still knows the person's view when more is shown on the way back to it", async () => {
  const view = render(<ViewerIsland glbUrl="/a.glb" follow={null} />)
  await settle()
  const h = viewer(view.container)
  const mine = matrix(h)
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={detail} />)
  await arrived()
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={null} />)
  await act(async () => { await new Promise((r) => setTimeout(r, 100)) })
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={{ ...detail, id: "s2" }} />)
  await arrived()
  view.rerender(<ViewerIsland glbUrl="/a.glb" follow={null} />)
  await arrived()
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(mine[i], 5))
})

it("leaves the camera under a hand that takes the hinge from what is shown", async () => {
  const onTurned = vi.fn()
  const seek = vi.fn()
  const props = (follow: typeof detail | null) => ({ glbUrl: "/box.glb", follow, onTurned, playback: { track: swing, tracks: [swing], frame: 9, seek } })
  const view = render(<ViewerIsland {...props(null)} />)
  await settle()
  laidOut(view)
  const h = viewer(view.container)
  view.rerender(<ViewerIsland {...props(detail)} />)
  await arrived()
  const handle = view.container.querySelector("[data-motion=hinge]") as HTMLElement
  Object.defineProperty(handle, "offsetParent", { value: handle.parentElement })
  handle.setPointerCapture = vi.fn()
  pointer(handle, "pointerdown", ...onScreen(h, 20, 0, 54))
  pointer(handle, "pointermove", ...onScreen(h, 20 + 44 * Math.SQRT1_2, 0, 10 + 44 * Math.SQRT1_2))
  expect(seek).toHaveBeenCalled()
  expect(onTurned).toHaveBeenCalledTimes(1)
  const held = matrix(h)
  view.rerender(<ViewerIsland {...props(null)} />)
  await arrived()
  matrix(h).forEach((v, i) => expect(v).toBeCloseTo(held[i], 5))
})

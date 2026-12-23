import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { PerspectiveCamera, Vector3 } from "three"
import { PartControls } from "./PartControls"
import { capMoves, steer, step } from "./spaceMouse"

const rest = [0, 0, 0, 0, 0, 0]
const cap = (axes: Partial<Record<"right" | "toward" | "sink" | "tip" | "lean" | "twist", number>>, buttons = 0) => ({
  axes: ["right", "toward", "sink", "tip", "lean", "twist"].map((way) => axes[way as "right"] ?? 0), buttons,
})

let clock = 1000
const tick = (ms = 16) => { clock += ms }

function stage(root: HTMLElement = document.createElement("div")) {
  const canvas = document.createElement("canvas")
  Object.defineProperties(canvas, { clientHeight: { value: 600 }, clientWidth: { value: 800 } })
  root.append(canvas)
  document.body.append(root)
  const camera = new PerspectiveCamera(45, 800 / 600, 0.1, 10000)
  camera.up.set(0, 0, 1)
  camera.position.set(0, -100, 40)
  const controls = new PartControls(camera, canvas)
  controls.update()
  const does = { wake: vi.fn(), whole: vi.fn() }
  const moves = capMoves(root, controls, does)
  /** Frames while the cap says the same thing, as the viewer draws them. Answers how many asked for another. */
  const frames = (n: number, held?: ReturnType<typeof cap>, speed?: number) => {
    let more = 0
    for (let i = 0; i < n; i++) {
      tick()
      if (held) steer(held, speed)
      const pushed = moves.push()
      if (controls.update() || pushed) more++
    }
    return more
  }
  return { root, camera, controls, moves, frames, ...does }
}
let open: ReturnType<typeof stage>[] = []
const show = (root?: HTMLElement) => { const s = stage(root); open.push(s); return s }

beforeEach(() => {
  clock += 10_000
  vi.spyOn(performance, "now").mockImplementation(() => clock)
})
afterEach(() => {
  steer({ axes: rest, buttons: 0 })
  for (const { moves, controls } of open) { moves.leave(); controls.dispose() }
  open = []
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

/** Where a spot on the part shows on screen: right and up. */
const seen = (camera: PerspectiveCamera, x: number, y: number, z: number) => {
  camera.updateMatrixWorld()
  return new Vector3(x, y, z).project(camera)
}

it("moves the part the way the hand goes", () => {
  const right = show()
  right.frames(20, cap({ right: 1 }))
  expect(seen(right.camera, 0, 0, 0).x).toBeGreaterThan(0.1)

  const lift = show()
  lift.frames(20, cap({ sink: -1 }))
  expect(seen(lift.camera, 0, 0, 0).y).toBeGreaterThan(0.1)

  const pull = show()
  const far = pull.controls.getDistance()
  pull.frames(20, cap({ toward: 1 }))
  expect(pull.controls.getDistance()).toBeLessThan(far * 0.8)
})

it("turns the part with the cap", () => {
  // Clockwise from above: the side nearest the person goes to their left.
  const twist = show()
  twist.frames(20, cap({ twist: 1 }))
  expect(seen(twist.camera, 0, -10, 0).x).toBeLessThan(-0.01)
  expect(twist.controls.target.length()).toBeCloseTo(0, 6)

  // Tipped toward the person, its top comes into view.
  const tip = show()
  const before = tip.camera.position.z
  tip.frames(20, cap({ tip: 1 }))
  expect(tip.camera.position.z).toBeGreaterThan(before + 5)
})

it("keeps the bed level when the cap leans to the side", () => {
  const s = show()
  const before = s.camera.quaternion.clone()
  s.frames(20, cap({ lean: 1 }))
  expect(s.camera.quaternion.angleTo(before)).toBeCloseTo(0, 6)
})

it("reverses, and goes slower, when asked to", () => {
  const [normal, slow, back] = [1, 0.5, -1].map((speed) => {
    const s = show()
    s.frames(20, cap({ twist: 1 }), speed)
    return s.controls.getAzimuthalAngle()
  })
  expect(slow).toBeCloseTo(normal / 2, 2)
  expect(back).toBeCloseTo(-normal, 6)
})

it("goes as far on a slow screen as on a quick one", () => {
  const turned = (ms: number) => {
    const s = show()
    for (let at = 0; at < 480; at += ms) {
      tick(ms)
      steer(cap({ twist: 1 }))
      s.moves.push()
      s.controls.update()
    }
    s.frames(60, cap({}))
    return s.controls.getAzimuthalAngle()
  }
  expect(turned(32) / turned(8)).toBeCloseTo(1, 1)
})

it("moves by the steps the maker's software works out, each once", () => {
  const still = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 }
  const s = show()
  const far = s.controls.getDistance()
  // Two between frames count as both, and a frame with none does not repeat the last.
  step({ ...still, twist: 0.1, closer: 0.1 })
  step({ ...still, twist: 0.1, closer: 0.1 })
  s.frames(60)
  expect(s.controls.getAzimuthalAngle()).toBeCloseTo(0.2, 3)
  expect(s.controls.getDistance()).toBeCloseTo(far * Math.exp(-0.2), 3)
  expect(s.frames(20)).toBe(0)

  const back = show()
  step({ ...still, right: 0.1 }, -2)
  back.frames(60)
  // A fifth of the view's height to the left, which on screen runs from -1 to 1.
  expect(seen(back.camera, 0, 0, 0).x * (800 / 600)).toBeCloseTo(-0.4, 2)
})

it("forgets a step that came while the person typed", () => {
  const s = show()
  const box = document.createElement("textarea")
  document.body.append(box)
  box.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }))
  step({ right: 0, sink: 0, closer: 0, tip: 0, twist: 0.4 })
  tick(1100)
  s.frames(30)
  expect(s.controls.getAzimuthalAngle()).toBeCloseTo(0, 6)
})

it("draws nothing once the cap is let go", () => {
  const s = show()
  s.frames(20, cap({ right: 1 }))
  s.frames(1, cap({}))
  // The same short coast a mouse drag has, and then no frame asks for another.
  expect(s.frames(120)).toBeLessThan(90)
  expect(s.frames(20)).toBe(0)
  s.wake.mockClear()
  steer(cap({}))
  expect(s.wake).not.toHaveBeenCalled()
})

it("stops by itself when a held cap goes silent", () => {
  const s = show()
  s.frames(5, cap({ twist: 1 }))
  expect(s.frames(10)).toBe(10)
  tick(400)
  expect(s.moves.push()).toBe(false)
})

it("is a hand on the view from the first push to the last", () => {
  const s = show()
  const said: string[] = []
  s.controls.addEventListener("start", () => said.push("start"))
  s.controls.addEventListener("end", () => said.push("end"))
  s.frames(5, cap({ twist: 0.5 }))
  s.frames(5, cap({}))
  expect(said).toEqual(["start", "end"])
})

it("waits while the person types, and moves with a box only in focus", () => {
  const s = show()
  const box = document.createElement("textarea")
  document.body.append(box)
  box.focus()
  expect(s.frames(3, cap({ twist: 1 }))).toBe(3)
  box.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }))
  s.frames(1)
  expect(s.moves.push()).toBe(false)
  steer(cap({ twist: 1 }, 0b10))
  expect(s.whole).not.toHaveBeenCalled()
  tick(1100)
  steer(cap({ twist: 1 }))
  expect(s.moves.push()).toBe(true)
})

it("does not zoom by the driver's made-up scrolling either while the person types", () => {
  const s = show()
  const box = document.createElement("textarea")
  document.body.append(box)
  box.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }))
  steer(cap({ toward: 0.5 }))
  const distance = s.controls.getDistance()
  s.root.firstElementChild!.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 100 }))
  s.controls.update()
  expect(s.controls.getDistance()).toBeCloseTo(distance, 6)
})

it("leaves the view alone behind a dialog", () => {
  const s = show()
  const dialog = document.createElement("dialog")
  dialog.setAttribute("open", "")
  document.body.append(dialog)
  steer(cap({ twist: 1 }, 0b10))
  expect(s.moves.push()).toBe(false)
  expect(s.whole).not.toHaveBeenCalled()
})

it("moves the stage on screen, not one left behind another screen", () => {
  const front = show()
  const screen = document.createElement("div")
  screen.hidden = true
  document.body.append(screen)
  const behind = document.createElement("div")
  const hidden = show(behind)
  screen.append(behind)
  steer(cap({ twist: 1 }))
  expect(hidden.wake).not.toHaveBeenCalled()
  expect(hidden.moves.push()).toBe(false)
  expect(front.moves.push()).toBe(true)
})

it("leaves the part alone while Settings lies over it", () => {
  const workspace = document.createElement("div")
  const settings = document.createElement("div")
  workspace.dataset.screen = "workspace"
  settings.dataset.screen = "settings"
  const s = show()
  workspace.append(s.root)
  document.body.append(workspace, settings)
  steer(cap({ twist: 1 }))
  step({ right: 0, sink: 0, closer: 0, tip: 0, twist: 0.1 })
  expect(s.moves.push()).toBe(false)
  settings.remove()
  steer(cap({ twist: 1 }))
  expect(s.moves.push()).toBe(true)
})

it("answers each button once, when it goes down", () => {
  const s = show()
  steer(cap({}, 0b10))
  steer(cap({}, 0b10))
  expect(s.whole.mock.calls).toEqual([[true]])
  steer(cap({}, 0))
  steer(cap({}, 0b01))
  expect(s.whole.mock.calls).toEqual([[true], [false]])
})

it("keeps the driver's made-up scrolling from zooming too", () => {
  const s = show()
  const wheel = () => {
    const event = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 100 })
    s.root.firstElementChild!.dispatchEvent(event)
    return s.controls
  }
  s.frames(1, cap({ right: 0.2 }))
  const distance = s.controls.getDistance()
  wheel().update()
  expect(s.controls.getDistance()).toBeCloseTo(distance, 6)
  s.frames(60, cap({}))
  wheel()
  expect(s.controls.getDistance()).not.toBeCloseTo(distance, 3)
})

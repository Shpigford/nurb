import type { PartControls } from "./PartControls"

type Gesture = MouseEvent & { scale: number }
type TwoFingers = { x: number; y: number; span: number }

type Contacts = { start: boolean; points: [number, number][] | null }
type Point = { clientX: number; clientY: number }

function fingers(a: Point, b: Point): TwoFingers {
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
    span: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  }
}

// WebKit can send a gesture instead of two pointers. Prefer the actual
// contacts when available, and never apply the same pinch twice.
export function bindTouch(canvas: HTMLCanvasElement, controls: PartControls, cancelPick: () => void) {
  const listeners = new AbortController()
  const options = { passive: false, signal: listeners.signal }
  let touches: TwoFingers | null = null
  let gesture: TwoFingers | null = null
  let native: TwoFingers | null = null

  function move(from: TwoFingers, to: TwoFingers) {
    if (from.x !== to.x || from.y !== to.y) controls.pan(to.x - from.x, to.y - from.y)
    const ratio = to.span / from.span
    if (ratio > 0 && Number.isFinite(ratio) && ratio !== 1) controls.pinchAt(to.x, to.y, ratio)
  }

  // macOS may deliver a mouse drag alongside the two real contacts. Let
  // the contacts own the camera only if both started on this canvas.
  function direct(event: Event) {
    const { start, points } = (event as CustomEvent<Contacts>).detail
    if (!points) {
      if (native) controls.enabled = true
      native = null
      return
    }
    if (!start && !native) return
    const [a, b] = points.map(([x, y]) => ({ clientX: x * innerWidth, clientY: y * innerHeight }))
    if (start) {
      if (![a, b].every((p) => document.elementFromPoint(p.clientX, p.clientY) === canvas)) return
      gesture = touches = null
      controls.enabled = false
      controls.stopMotion()
      cancelPick()
    }
    const next = fingers(a, b)
    if (native && !start) move(native, next)
    native = next
  }

  window.addEventListener("nurb-touch", direct, options)

  function touch(event: TouchEvent) {
    if (!controls.enabled || controls.hasTouchPair()) return
    const contacts = event.targetTouches
    if (contacts.length !== 2) {
      touches = null
      return
    }
    event.preventDefault()
    cancelPick()
    const next = fingers(contacts[0], contacts[1])
    if (touches && event.type === "touchmove") move(touches, next)
    touches = next
  }

  function pinch(event: Event) {
    event.preventDefault()
    cancelPick()
    if (!controls.enabled || controls.hasTouchPair()) {
      gesture = null
      return
    }
    const { clientX, clientY, scale } = event as Gesture
    const next = { x: clientX, y: clientY, span: scale }
    if (event.type === "gesturechange" && gesture && !touches) move(gesture, next)
    gesture = event.type === "gestureend" ? null : next
  }

  for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"] as const)
    canvas.addEventListener(type, touch, options)
  for (const type of ["gesturestart", "gesturechange", "gestureend"])
    canvas.addEventListener(type, pinch, options)
  return () => listeners.abort()
}

import type { PartControls } from "./PartControls"

/** Where a 3D mouse's cap stands, as desktop/src-tauri/src/spacemouse.rs tells it: right, toward the person
 * and down, then the turn about each of those by the right hand, all -1 to 1. Bit 0 of the buttons is the left one. */
export interface Cap {
  axes: number[]
  buttons: number
}

/** What the cap did to the view since the last of these, where the maker's own software works that out: the part
 * right and down as shares of the view's height, closer as a power of e, and its turns in radians. */
export interface Step {
  right: number
  sink: number
  closer: number
  tip: number
  twist: number
}

// What a cap pushed all the way does in a second.
/** Of the view's height. */
const PAN = 0.9
/** In radians. */
const TURN = 2.4
/** As a power of e: this comes about five times closer. */
const ZOOM = 1.6
/** Above 1, a light touch is slower than its share, which is where a face gets lined up. */
const CURVE = 1.5

/** A cap held off its middle keeps saying so. One not heard from for this long is gone: its battery, or its radio. */
const SILENT_MS = 300
/** A hand that brushes the cap while the other types should not turn the view away. */
const TYPING_MS = 1000

interface Stage {
  root: HTMLElement
  /** Draw a frame, which asks for the next push. */
  wake: () => void
  /** All of the part, from the same side or the one it opened on. */
  whole: (sameSide: boolean) => void
}

const stages: Stage[] = []
const REST = [0, 0, 0, 0, 0, 0]
const NOTHING: Step = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 }
/** A cap off its middle: how far it is pushed, or the steps not drawn yet, by which of the two tells of it. */
let held: { axes: number[]; steps: Step; at: number } | null = null
/** When a cap off its middle was last heard, whether or not it was let move anything. */
let heardAt = -Infinity
let down = 0
let typedAt = -Infinity

/** The stage on screen. One stays as it was behind another screen, whether that hides it or lies over it, as Settings does. */
const front = () => {
  const screens = [...document.querySelectorAll("[data-screen]:not([hidden])")]
  return stages.filter(({ root }) => !root.closest("[hidden]") && screens.every((screen) => screen.contains(root))).pop()
}

/** The person is busy with something the cap should not move behind. */
const busy = () => performance.now() - typedAt < TYPING_MS || !!document.querySelector("dialog[open], [aria-modal='true']")

function onKey(event: KeyboardEvent) {
  if ((event.target as Element | null)?.closest?.("input, textarea, [contenteditable='true']")) typedAt = performance.now()
}

/** What the cap says now. `speed` is 1 as made, and below zero moves the camera rather than the part. */
export function steer({ axes, buttons }: Cap, speed = 1): void {
  const pressed = buttons & ~down
  down = buttons
  if (axes.some((way) => way)) heardAt = performance.now()
  const stage = front()
  if (!stage || busy()) {
    held = null
    return
  }
  held = axes.some((way) => way)
    ? { axes: axes.map((way) => Math.sign(way) * Math.abs(way) ** CURVE * speed), steps: NOTHING, at: performance.now() }
    : null
  if (held) stage.wake()
  // The larger models print Fit on the second one.
  if (pressed & 0b10) stage.whole(true)
  else if (pressed & 0b01) stage.whole(false)
}

/** The maker's software moved its view by this much. */
export function step(by: Step, speed = 1): void {
  heardAt = performance.now()
  const stage = front()
  if (!stage || busy()) return
  const add = (way: keyof Step) => (held?.steps[way] ?? 0) + by[way] * speed
  const steps = { right: add("right"), sink: add("sink"), closer: add("closer"), tip: add("tip"), twist: add("twist") }
  held = { axes: REST, steps, at: performance.now() }
  stage.wake()
}

/** Lets the cap move this stage's camera, by the controls a hand on the mouse uses. */
export function capMoves(root: HTMLElement, controls: PartControls, does: Omit<Stage, "root">) {
  const stage: Stage = { root, ...does }
  let last = 0
  if (!stages.length) window.addEventListener("keydown", onKey, true)
  stages.push(stage)

  // For an app it does not know, the maker's own software can also turn the cap into scrolling, which would zoom twice.
  const wheel = (event: Event) => {
    if (performance.now() - heardAt > SILENT_MS) return
    event.preventDefault()
    event.stopPropagation()
  }
  root.addEventListener("wheel", wheel, { capture: true, passive: false })

  return {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push(): boolean {
      if (!held && !last) return false
      const now = performance.now()
      if (held && (now - held.at > SILENT_MS || busy())) held = null
      if (!held || !controls.enabled || front() !== stage) {
        const held = !!last
        last = 0
        if (held) controls.dispatchEvent({ type: "end" })
        return false
      }
      if (!last) controls.dispatchEvent({ type: "start" })
      // A slow frame moves no further than a quick one would have by then, up to a point.
      const seconds = last ? Math.min(now - last, 50) / 1000 : 1 / 60
      last = now
      // The part goes the way the hand does. A lean to the side is left out, because the bed stays level.
      const { axes: [right, toward, sink, tip, , twist], steps } = held
      held = { ...held, steps: NOTHING }
      const tall = controls.domElement!.clientHeight
      controls.push(
        (right * PAN * seconds + steps.right) * tall,
        (sink * PAN * seconds + steps.sink) * tall,
        -(twist * TURN * seconds + steps.twist),
        tip * TURN * seconds + steps.tip,
        Math.exp(toward * ZOOM * seconds + steps.closer),
      )
      return true
    },
    holds: () => !!last,
    leave() {
      root.removeEventListener("wheel", wheel, { capture: true })
      stages.splice(stages.indexOf(stage), 1)
      if (stages.length) return
      window.removeEventListener("keydown", onKey, true)
      held = null
    },
  }
}

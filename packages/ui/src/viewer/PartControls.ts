import type { Spherical, Vector3 } from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

/** How much of the coast is used up in a sixtieth of a second. */
const COAST = 0.22

// OrbitControls has no public inertia reset and no public way to aim a zoom.
export class PartControls extends OrbitControls {
  private declare _sphericalDelta: Spherical
  private declare _panOffset: Vector3
  private declare _scale: number
  private declare _pointers: number[]
  private declare _pan: (x: number, y: number) => void
  private declare _rotateLeft: (angle: number) => void
  private declare _rotateUp: (angle: number) => void
  private declare _dollyOut: (ratio: number) => void
  private declare _updateZoomParameters: (x: number, y: number) => void
  private declare _interceptControlDown: (event: Event) => void
  private declare _interceptControlUp: (event: Event) => void
  // Declared, because connect() runs inside the constructor and an initializer would undo it.
  private declare page?: Node
  override zoomToCursor = true
  override enableDamping = true
  // A short coast makes it easier to line up a face by hand.
  override dampingFactor = COAST

  override connect(element: HTMLElement) {
    super.connect(element)
    this.page = element.getRootNode()
  }

  // Three listens for keys on the page, and asks the canvas for that page again to stop. A stage that
  // closes has left the page by then, so the listener stayed, and kept the canvas and all it drew.
  override disconnect() {
    super.disconnect()
    this.page?.removeEventListener("keydown", this._interceptControlDown, { capture: true })
    this.page?.removeEventListener("keyup", this._interceptControlUp, { capture: true })
  }

  // WebKit gestures bypass Three's wheel and pointer handlers, which normally set the zoom ray.
  pinchAt(x: number, y: number, ratio: number) {
    this._updateZoomParameters(x, y)
    this.dollyOut(ratio)
  }

  // A 3D mouse does all of it at once. Three's own calls for each settle the camera every time,
  // which would run the coast down three times a frame, so this leaves that to the next update().
  push(x: number, y: number, left: number, up: number, ratio: number) {
    this._pan(x, y)
    this._rotateLeft(left)
    this._rotateUp(up)
    this._dollyOut(ratio)
  }

  /** Before the update of a frame that comes this many ms after the last. Three takes the same share of the coast in each
   * frame, so on a screen with 120 of them it would last half as long. */
  settle(ms: number) {
    this.dampingFactor = 1 - (1 - COAST) ** ((ms * 60) / 1000)
  }

  hasPointer() {
    return this._pointers.length > 0
  }

  hasTouchPair() {
    return this._pointers.length >= 2
  }

  stopMotion() {
    this._sphericalDelta.set(0, 0, 0)
    this._panOffset.set(0, 0, 0)
    this._scale = 1
  }
}

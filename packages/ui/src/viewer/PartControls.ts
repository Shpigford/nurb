import type { Spherical, Vector3 } from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

// OrbitControls has no public inertia reset and no public way to aim a zoom.
export class PartControls extends OrbitControls {
  private declare _sphericalDelta: Spherical
  private declare _panOffset: Vector3
  private declare _scale: number
  private declare _pointers: number[]
  private declare _updateZoomParameters: (x: number, y: number) => void
  override zoomToCursor = true
  override enableDamping = true
  // A short coast makes it easier to line up a face by hand.
  override dampingFactor = 0.22

  // WebKit gestures bypass Three's wheel and pointer handlers, which normally set the zoom ray.
  pinchAt(x: number, y: number, ratio: number) {
    this._updateZoomParameters(x, y)
    this.dollyOut(ratio)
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

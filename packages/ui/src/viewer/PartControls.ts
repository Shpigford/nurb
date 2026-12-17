import { Vector3, type Quaternion, type Spherical } from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

const vertical = new Vector3(0, 1, 0)

// Keep Three's pointer, touch, pan and zoom handling in both modes. OrbitControls
// caches its up-axis transform at construction and has no public inertia reset.
export class PartControls extends OrbitControls {
  private declare _quat: Quaternion
  private declare _quatInverse: Quaternion
  private declare _sphericalDelta: Spherical
  private declare _panOffset: Vector3
  private declare _scale: number
  private declare _pointers: number[]
  private declare _updateZoomParameters: (x: number, y: number) => void
  override zoomToCursor = true
  free = false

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

  setFree(free: boolean) {
    this.stopMotion()
    this.free = free
    // A shorter coast makes it easier to line up a face by hand.
    this.enableDamping = true
    this.dampingFactor = free ? 0.22 : 0.0533
    if (!free) this.object.up.set(0, 0, 1)
    this.update()
  }

  override update(deltaTime?: number | null) {
    // Orbit about screen up on every step. This keeps the poles ahead of
    // the drag, so it can continue straight through the top or bottom.
    this._quat.setFromUnitVectors(this.object.up, vertical)
    this._quatInverse.copy(this._quat).invert()
    const changed = super.update(deltaTime)
    if (this.free) this.object.up.copy(vertical).applyQuaternion(this.object.quaternion)
    return changed
  }
}

import { Float32BufferAttribute } from "three"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"

/**
 * Three's wide lines, each as two triangles and not six. A part has tens of thousands of short edges, and on those the
 * graphics chip spent more than on the part itself. Three cuts a line in three to round its ends. Here the whole line is
 * one rectangle, and each pixel works out itself how far it is from the line, which draws the same ends.
 */
export class EdgeGeometry extends LineSegmentsGeometry {
  constructor() {
    super()
    this.setIndex([0, 2, 1, 2, 3, 1])
    this.setAttribute("position", new Float32BufferAttribute([-1, 2, 0, 1, 2, 0, -1, -1, 0, 1, -1, 0], 3))
    this.deleteAttribute("uv")
  }
}

const swap = (code: string, was: string, now: string) => {
  if (!code.includes(was)) throw new Error(`three's line shader has no ${was}`)
  return code.split(was).join(now)
}

/** For an `EdgeGeometry` and nothing else. */
export class EdgeMaterial extends LineMaterial {
  constructor(parameters?: ConstructorParameters<typeof LineMaterial>[0]) {
    super(parameters)
    // `at` is a point beside the line in half widths, across and along it, and `span` the line's length in them. Times w,
    // because w is what perspective divides by again on the way to the pixel.
    let vertex = swap(this.vertexShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;")
    vertex = swap(vertex, "vUv = uv;", "")
    vertex = swap(vertex, "dir = normalize( dir );", "span = length( dir ) * resolution.y / linewidth; dir = normalize( dir );")
    this.vertexShader = swap(vertex, "gl_Position = clip;", "clip.z += ( position.y < 0.5 ? ndcStart.z - ndcEnd.z : ndcEnd.z - ndcStart.z ) / max( span, 1.0 ) * clip.w; gl_Position = clip; at = vec3( position.x, position.y < 0.5 ? position.y : position.y - 1.0 + span, 1.0 ) * clip.w;")
    // The ends reach past the line, and so does its depth, or the line between them would lie a little deeper than it is.
    let fragment = swap(this.fragmentShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;")
    fragment = swap(fragment, "if ( abs( vUv.y ) > 1.0 ) {", "vec2 off = at.xy / at.z; off.y -= clamp( off.y, 0.0, span ); if ( dot( off, off ) > 1.0 && off.y != 0.0 ) discard; if ( false ) {")
    this.fragmentShader = swap(fragment, "vUv.", "at.")
  }
}

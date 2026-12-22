import {
  Color,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type PerspectiveCamera,
  type WebGLRenderer,
} from "three"

/** How far the line reaches past the piece, in CSS pixels. */
const WIDTH = 2.25

/**
 * The line around the piece that was clicked. The piece is drawn flat into a mask, and the
 * line is every pixel near the mask that is not in it, so it follows the silhouette, holes
 * included, shows through whatever stands in front, and keeps its width at any zoom.
 */
export class PieceOutline {
  private mask = new WebGLRenderTarget(1, 1, { samples: 4 })
  private flat = new MeshBasicMaterial({ color: 0xffffff })
  private pieces = new Scene()
  private screen = new Scene()
  private eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private ink = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { mask: { value: this.mask.texture }, reach: { value: new Vector2() }, color: { value: new Color() } },
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      uniform sampler2D mask; uniform vec2 reach; uniform vec3 color; varying vec2 at;
      void main() {
        float near = 0.0;
        for (int i = 0; i < 16; i++) {
          float turn = float(i) * 0.3926991;
          near = max(near, texture2D(mask, at + vec2(cos(turn), sin(turn)) * reach).r);
        }
        float line = near * (1.0 - texture2D(mask, at).r);
        if (line < 0.01) discard;
        gl_FragColor = vec4(color, line);
        #include <colorspace_fragment>
      }`,
  })

  constructor() {
    this.screen.add(new Mesh(new PlaneGeometry(2, 2), this.ink))
  }

  /** Over a frame that has just been drawn. */
  draw(renderer: WebGLRenderer, camera: PerspectiveCamera, meshes: Mesh[], color: number) {
    if (!meshes.length) return
    const size = renderer.getDrawingBufferSize(new Vector2())
    this.mask.setSize(size.x, size.y)
    this.ink.uniforms.reach.value.set((WIDTH * renderer.getPixelRatio()) / size.x, (WIDTH * renderer.getPixelRatio()) / size.y)
    this.ink.uniforms.color.value.set(color)
    this.pieces.clear()
    for (const mesh of meshes) {
      const copy = new Mesh(mesh.geometry, this.flat)
      copy.matrixAutoUpdate = false
      copy.matrix.copy(mesh.matrixWorld)
      this.pieces.add(copy)
    }
    renderer.setRenderTarget(this.mask)
    renderer.setClearColor(0x000000, 0)
    renderer.clear()
    renderer.render(this.pieces, camera)
    renderer.setRenderTarget(null)
    renderer.autoClear = false
    renderer.render(this.screen, this.eye)
    renderer.autoClear = true
    this.pieces.clear()
  }

  dispose() {
    this.mask.dispose()
    this.flat.dispose()
    this.ink.dispose()
    ;(this.screen.children[0] as Mesh).geometry.dispose()
  }
}

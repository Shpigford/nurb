import { WebGLRenderer } from "three"

/**
 * The renderer a closed stage left for the next one. WebKit frees a WebGL context only once its
 * canvas is garbage-collected, lost or not, and a page can go many minutes without that. A new
 * context for every part opened added about 250 MB each time until then.
 */
let spare: WebGLRenderer | null = null
/** The ones that draw without smoothing. A canvas keeps for good what it was made with. */
const rough = new WeakSet<WebGLRenderer>()

/** A renderer on a canvas nobody else draws to. Throws where there is no WebGL. */
export function takeRenderer(smooth = true): WebGLRenderer {
  const kept = spare
  spare = null
  if (kept && rough.has(kept) !== smooth && !kept.getContext().isContextLost()) return kept
  if (kept) end(kept)
  const canvas = document.createElement("canvas")
  // Listened on before three's own handler is added, so this runs first. WebKit can deliver a
  // restore after the context was lost again, and three's handler then reads a null precision
  // and throws (NURB-DESKTOP-9). Skip that restore; the next one rebuilds. WebKit learns of a loss
  // only from a call that has to wait for the graphics process, so one comes before the question.
  canvas.addEventListener("webglcontextrestored", (event) => {
    const gl = renderer.getContext()
    const answer = gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT)
    if (!answer || gl.isContextLost()) event.stopImmediatePropagation()
  })
  // stencil: the section cap is a stencil pass and the buffer is off by default since
  // r163. Without it the cap silently never draws.
  const renderer = new WebGLRenderer({ canvas, antialias: smooth, stencil: true })
  if (!smooth) rough.add(renderer)
  return renderer
}

/** Give a renderer back, once everything drawn with it is disposed of. */
export function leaveRenderer(renderer: WebGLRenderer): void {
  renderer.domElement.remove()
  // The drawing buffers are most of what it holds, 200 MB and more on a sharp screen.
  renderer.setSize(1, 1, false)
  if (spare) end(renderer)
  else spare = renderer
}

function end(renderer: WebGLRenderer): void {
  renderer.forceContextLoss()
  renderer.dispose()
}

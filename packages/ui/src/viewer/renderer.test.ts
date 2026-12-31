import { expect, it, vi } from "vitest"

const gl = { VERTEX_SHADER: 1, HIGH_FLOAT: 2, lost: false, dead: false, isContextLost: () => gl.lost, getShaderPrecisionFormat: () => (gl.lost ? null : ((gl.lost = gl.dead), { precision: gl.dead ? 0 : 23 })) }
vi.mock("three", () => ({
  WebGLRenderer: class {
    domElement: HTMLCanvasElement
    constructor({ canvas }: { canvas: HTMLCanvasElement }) {
      this.domElement = canvas
      canvas.addEventListener("webglcontextrestored", () => rebuilt())
    }
    getContext = () => gl
  },
}))
const rebuilt = vi.fn()

it("leaves out a restore that came after the context was lost again, also when WebKit doesn't know that yet", async () => {
  const { takeRenderer } = await import("./renderer")
  const canvas = takeRenderer().domElement
  gl.dead = true // the first call finds out
  canvas.dispatchEvent(new Event("webglcontextrestored"))
  expect(rebuilt).not.toHaveBeenCalled()
  gl.dead = gl.lost = false
  canvas.dispatchEvent(new Event("webglcontextrestored"))
  expect(rebuilt).toHaveBeenCalledOnce()
})

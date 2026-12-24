import { Box3 } from "three"
import { expect, it } from "vitest"
import { floor } from "./scene"

it("runs well past what stands on it, from a coaster to a cart, in squares that grow with it", () => {
  for (const reach of [50, 300, 900, 2500]) {
    const grid = floor(reach)
    const { min, max } = new Box3().setFromObject(grid)
    for (const edge of [-min.x, max.x, -min.y, max.y]) expect(edge).toBeGreaterThan(reach * 2)
    // Few enough lines to stay quiet: each one is drawn as short pieces.
    const points = grid.children.reduce((sum, lines) => sum + (lines as never as { geometry: { attributes: { position: { count: number } } } }).geometry.attributes.position.count, 0)
    expect(points).toBeLessThan(40_000)
  }
})

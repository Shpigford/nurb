import { describe, expect, it } from "vitest"
import { beside } from "./beside"

const view = { width: 1200, height: 640 }
const button = (left: number, top: number, width = 150, height = 22) => ({ left, top, right: left + width, bottom: top + height })

/** Where the panel ends up on screen. */
function box(put: ReturnType<typeof beside>, panel: { width: number; height: number }, within = view) {
  const width = Math.min(panel.width, put.maxWidth)
  const height = Math.min(panel.height, put.maxHeight)
  const left = put.left ?? within.width - put.right! - width
  const top = put.top ?? within.height - put.bottom! - height
  return { left, top, right: left + width, bottom: top + height }
}

describe("beside", () => {
  it("leaves a panel with room exactly where it was asked for", () => {
    const at = button(600, 100)
    expect(box(beside(at, { width: 360, height: 300 }, view), { width: 360, height: 300 })).toEqual({ left: 390, right: 750, top: 126, bottom: 426 })
    expect(box(beside(at, { width: 360, height: 300 }, view, { align: "left" }), { width: 360, height: 300 })).toEqual({ left: 600, right: 960, top: 126, bottom: 426 })
    const low = button(600, 500)
    expect(box(beside(low, { width: 360, height: 300 }, view, { above: true, gap: 8 }), { width: 360, height: 300 })).toEqual({ left: 390, right: 750, top: 192, bottom: 492 })
  })

  it("keeps the model menu whole when the chat is narrower than it is", () => {
    const menu = { width: 360, height: 520 }
    const at = box(beside(button(160, 91), menu, view), menu)
    expect(at).toMatchObject({ left: 8, right: 368, top: 117 })
    expect(at.bottom).toBeLessThanOrEqual(632)
  })

  it("scrolls inside rather than running past the bottom", () => {
    expect(beside(button(600, 100), { width: 360, height: 900 }, view).maxHeight).toBe(640 - 126 - 8)
  })

  it("opens the other way only when that side has more room", () => {
    const menu = { width: 200, height: 200 }
    expect(box(beside(button(600, 560), menu, view), menu)).toMatchObject({ top: 356, bottom: 556 })
    expect(beside(button(600, 300), { width: 200, height: 900 }, view).top).toBe(326)
  })

  it("stays inside at any anchor, side and size", () => {
    for (const within of [view, { width: 320, height: 300 }])
      for (const left of [-40, 0, 5, 600, 1180])
        for (const top of [-60, 0, 300, 625, 700])
          for (const width of [168, 360, 1400])
            for (const height of [60, 500, 2000])
              for (const align of ["left", "right"] as const)
                for (const above of [false, true]) {
                  const panel = { width, height }
                  const at = box(beside(button(left, top, 30), panel, within, { align, above }), panel, within)
                  expect(at.left).toBeGreaterThanOrEqual(8)
                  expect(at.top).toBeGreaterThanOrEqual(8)
                  expect(at.right).toBeLessThanOrEqual(within.width - 8)
                  expect(at.bottom).toBeLessThanOrEqual(within.height - 8)
                }
  })
})

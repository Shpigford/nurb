import { useLayoutEffect, type RefObject } from "react"

export interface Beside {
  /** Which edge of the anchor the panel lines its own edge up with. */
  align?: "left" | "right"
  /** Open upward, for an anchor near the bottom of the window. */
  above?: boolean
  /** Clear space between the anchor and the panel. */
  gap?: number
}

/** Room every panel keeps from the window's edge. */
export const EDGE = 8

/**
 * Where a panel goes beside its anchor, whole and inside the window. It takes the place it
 * asked for when it fits there, slides along the anchor no further than the window's edge, and
 * opens the other way only when that side has more room. What still does not fit is `maxHeight`.
 */
export function beside(
  anchor: { left: number; right: number; top: number; bottom: number },
  panel: { width: number; height: number },
  view: { width: number; height: number },
  { align = "right", above = false, gap = 4 }: Beside = {}
): { left?: number; right?: number; top?: number; bottom?: number; maxWidth: number; maxHeight: number } {
  // Measured from the edge that is lined up, so a panel that grows does so away from it.
  const inside = (inset: number) => Math.max(EDGE, Math.min(inset, view.width - EDGE - panel.width))
  const over = anchor.top - gap - EDGE
  const under = view.height - anchor.bottom - gap - EDGE
  const [asked, other] = above ? [over, under] : [under, over]
  const up = panel.height > asked && other > asked ? !above : above
  const room = up ? over : under
  return {
    ...(align === "right" ? { right: inside(view.width - anchor.right) } : { left: inside(anchor.left) }),
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...(up ? { bottom: Math.max(EDGE, view.height - anchor.top + gap) } : { top: Math.max(EDGE, anchor.bottom + gap) }),
    maxWidth: view.width - 2 * EDGE,
    maxHeight: Math.max(0, Math.min(room, view.height - 2 * EDGE)),
  }
}

/**
 * Keep an open panel beside its anchor. Every menu and popover is placed here. The panel is
 * drawn on the body with the class `fixed`, and scrolls inside when the window is short.
 * `again` places it once more when it changes, for a panel that changes size while it is open.
 */
export function useBeside(
  panel: RefObject<HTMLElement | null>,
  anchor: RefObject<HTMLElement | null>,
  open: boolean,
  { align, above, gap }: Beside = {},
  again?: unknown
) {
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const el = panel.current
      const at = anchor.current?.getBoundingClientRect()
      if (!el || !at) return
      // Its own size first: what an earlier, smaller window left it with is not it.
      Object.assign(el.style, { maxWidth: "", maxHeight: "" })
      const own = getComputedStyle(el)
      const [ownWidth, ownHeight] = [own.maxWidth, own.maxHeight].map((v) => parseFloat(v) || Infinity)
      const put = beside(
        at,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: el.offsetWidth, height: el.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align, above, gap }
      )
      const px = (v?: number) => (v === undefined ? "auto" : `${v}px`)
      Object.assign(el.style, {
        left: px(put.left),
        right: px(put.right),
        top: px(put.top),
        bottom: px(put.bottom),
        maxWidth: px(Math.min(ownWidth, put.maxWidth)),
        maxHeight: px(Math.min(ownHeight, put.maxHeight)),
      })
    }
    // A panel left behind when the page scrolls or the window resizes would point at nothing.
    // Its own scrolling moves nothing, and placing it then would lose the row it is on.
    const onScroll = (event: Event) => {
      if (!panel.current?.contains(event.target as Node)) place()
    }
    place()
    window.addEventListener("resize", place)
    // Capture, so a nested scroller is heard too.
    window.addEventListener("scroll", onScroll, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", onScroll, true)
    }
  }, [panel, anchor, open, align, above, gap, again])
}

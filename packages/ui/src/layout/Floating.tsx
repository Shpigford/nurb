import { forwardRef, useImperativeHandle, useRef, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { useBeside } from "./beside"

export interface FloatingProps {
  /** The control the panel belongs to. Its box is where the panel is placed. */
  anchor: RefObject<HTMLElement | null>
  /** Fixed width, so the lane the panel sits in never depends on its contents. */
  width: number
  /** Which edge of the anchor the panel lines its own edge up with. */
  align?: "left" | "right"
  /** Clear space between the anchor's top and the panel's bottom. */
  gap?: number
  role?: string
  "aria-label"?: string
  className?: string
  children: ReactNode
}

// The rail's menus open upward from a control that sits inside a scroller inside a
// panel that clips, so an absolutely placed menu is cut to a few pixels. This draws
// the panel on the body instead and places it from the anchor's own box.
const Floating = forwardRef<HTMLDivElement, FloatingProps>(function Floating(
  { anchor, width, align = "right", gap = 6, className, children, ...rest },
  ref
) {
  const panel = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => panel.current!)
  useBeside(panel, anchor, true, { align, above: true, gap })

  if (typeof document === "undefined") return null

  return createPortal(
    <div
      ref={panel}
      style={{ width }}
      className={clsx("fixed overflow-y-auto", className)}
      {...rest}
    >
      {children}
    </div>,
    document.body
  )
})

export default Floating

import type { CSSProperties, MouseEventHandler, ReactNode } from "react"
import clsx from "clsx"

export interface StageProps {
  header?: ReactNode
  children: ReactNode
  className?: string
  style?: CSSProperties
  /** Pad the top for a window titlebar. The design's 16 comes from `p-4`, so this only ever grows it. */
  topInset?: number
  /** The desktop drags its window by the top of the page, and by the bare ground where no
   * part fills it. Tauri reads the attribute off the element under the pointer only, so a
   * panel or a part is unaffected. */
  dragRegion?: boolean
}

// The page frame: flat stage ground, 16 of air on every side, the floating header
// above a single row of columns. Nothing here is a panel, so nothing touches an edge.
export default function Stage({ header, children, className, style, topInset, dragRegion }: StageProps) {
  return (
    <div
      className={clsx("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", className)}
      style={topInset == null ? style : { ...style, paddingTop: topInset }}
      {...(dragRegion ? { "data-tauri-drag-region": true } : {})}
    >
      {/* The 3D view fills the window, so without this the air around the header would turn
          the part. 84 is the 16 above the header, its 52 and the 16 below. */}
      {dragRegion ? <div className="fixed inset-x-0 top-0 z-[1] h-[84px]" data-tauri-drag-region /> : null}
      {header}
      {/* The desktop has a bar on the left of every page and says here how much room it takes. */}
      <div className="relative ml-[var(--side-bar,0px)] flex min-h-0 flex-1 gap-4">{children}</div>
    </div>
  )
}

// The viewer column. It fills whatever the chat panel and the rail leave and is
// never a panel itself: the viewer paints the plate and the part straight onto the stage.
export function StageColumn({
  children,
  className,
  onContextMenu,
}: {
  children: ReactNode
  className?: string
  onContextMenu?: MouseEventHandler
}) {
  return (
    <div
      onContextMenu={onContextMenu}
      className={clsx("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", className)}
    >
      {children}
    </div>
  )
}

// Centring for the stage's empty states, which are ordinary content on the ground.
export function StageEmpty({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <StageColumn className={clsx("items-center justify-center", className)}>{children}</StageColumn>
  )
}

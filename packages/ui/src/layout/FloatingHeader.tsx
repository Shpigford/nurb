import type { ReactNode } from "react"
import clsx from "clsx"

export interface FloatingHeaderProps {
  /** The lockup end. */
  start?: ReactNode
  /** The identity and status cells between the lockup and the tabs. */
  cells?: ReactNode
  /** Tabs, icons and the avatar, pushed right. */
  end?: ReactNode
  children?: ReactNode
  /** The desktop drags its window by everything in the header that is not a control. */
  dragRegion?: boolean
}

// The 52px floating header. One row of cells divided by hairlines, never an edge-to-edge bar.
export default function FloatingHeader({ start, cells, end, children, dragRegion }: FloatingHeaderProps) {
  return (
    <header
      className="panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden"
      {...(dragRegion ? { "data-tauri-drag-region": "deep" } : {})}
    >
      {start}
      {cells}
      {children}
      {end ? (
        <>
          {/* However many tabs are open, some of the bar is left to hold the window by. */}
          <div className={dragRegion ? "min-w-12 flex-1" : "flex-1"} />
          {end}
        </>
      ) : null}
    </header>
  )
}

export function HeaderDivider() {
  return <div className="h-full w-px bg-line" />
}

export function HeaderCell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("flex h-full items-center px-4", className)}>{children}</div>
}

// The Asimov stacked pair: a 9px mono label over the value it names.
export function HeaderStack({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <HeaderCell className={className}>
      <div className="flex flex-col gap-[3px]">
        <span className="text-caption text-faint">{label}</span>
        <span className="text-label whitespace-nowrap text-ink">{value}</span>
      </div>
    </HeaderCell>
  )
}

// The icon cluster. The consumer drops IconButtons in; the cell only spaces them.
export function HeaderIcons({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("flex h-full items-center gap-1 px-3", className)}>{children}</div>
}

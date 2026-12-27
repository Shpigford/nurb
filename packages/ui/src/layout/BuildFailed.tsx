import type { ReactNode } from "react"

/** One change to a setting: where it stood in the last build that worked, and where it is now. */
export interface ValueChange {
  name: string
  from: number | boolean | string
  to: number | boolean | string
}

// A notice over the stage. The viewer column is not a panel, so the notice is.
/** `plain` is for what is no trouble: it has no red dot. */
export function StageNotice({ children, plain }: { children: ReactNode; plain?: boolean }) {
  return (
    <div className="panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1">
      {plain ? null : <span className="size-1.5 shrink-0 rounded-full bg-fail" />}
      <span className="text-label text-ink">{children}</span>
    </div>
  )
}

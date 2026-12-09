import { brand, maskOf } from "./brand"

// A project with nothing in it yet. The outline mark stands on the plate where
// the part will.
export default function EmptyProject({
  title = "No part yet",
  caption = "It appears here, live, as soon as the plan is set.",
  compact = false,
}: {
  title?: string
  caption?: string
  /** Only as tall as its words, for a stage that shows more under it. */
  compact?: boolean
}) {
  return (
    <div className={`relative flex flex-col items-center justify-center gap-5 text-center ${compact ? "" : "min-h-[320px] flex-1"}`}>
      <span aria-hidden="true" style={maskOf(brand.markOutline)} className="size-14 bg-ink" />
      <div className="flex flex-col items-center gap-2">
        <p className="mono-label text-on-stage-muted">{title}</p>
        <p className="max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft">{caption}</p>
      </div>
    </div>
  )
}

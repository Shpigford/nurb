import type { ReactNode } from "react"

// The 40px header strip every floating panel opens with: a label on the
// left, a count or status on the right, a soft rule beneath.
export default function PanelStrip({
  label,
  trailing,
  inset = 18,
}: {
  label: ReactNode
  trailing?: ReactNode
  inset?: 14 | 18
}) {
  return (
    <div
      className={`chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${
        inset === 14 ? "px-3.5" : "px-[18px]"
      }`}
    >
      <div className="text-label shrink-0 font-semibold text-ink">{label}</div>
      {trailing ? (
        <div className="text-caption min-w-0 text-muted tabular-nums">
          {trailing}
        </div>
      ) : null}
    </div>
  )
}

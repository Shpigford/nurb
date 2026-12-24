import type { ReactNode } from "react"
import Button from "./Button"
import type { IconName } from "./Icon"
import { brand, maskOf } from "./brand"

// The shelf before anything is on it. The bracket is the ghost of a part.
export default function EmptyShelf({
  title = "Empty shelf. What’s rattling around your bench?",
  caption = "Describe a part and it builds here, live.",
  firstRun = false,
  primary,
  secondary,
  children,
}: {
  /** For a shelf that is empty for another reason than a bench nobody has started on. */
  title?: string
  caption?: string
  /** The library has never held a part. Said once, and never again after the first one. */
  firstRun?: boolean
  primary?: { label: string; onClick: () => void; icon?: IconName }
  /** The quieter way in, under the primary: importing a folder you already have. */
  secondary?: { label: string; icon?: IconName; onClick: () => void; disabled?: boolean }
  /** Ways in that show what can go on it, under the buttons. They stand in for the ghost bracket. */
  children?: ReactNode
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 pb-16">
      {children ? null : <span aria-hidden="true" style={maskOf(brand.ghostBracket)} className="h-[300px] w-[231px] bg-panel-edge" />}
      <div className="flex flex-col items-center gap-2">
        <h2 className="font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink">
          {title}
        </h2>
        <p className="text-caption text-on-stage-muted">{caption}</p>
        {firstRun ? (
          <p className="mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted">
            Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters.
          </p>
        ) : null}
      </div>
      {primary || secondary ? (
        <div className="flex flex-col items-center gap-3">
          {primary ? (
            <Button variant="accent" size="lg" icon={primary.icon} onClick={primary.onClick}>
              {primary.label}
            </Button>
          ) : null}
          {secondary ? (
            <Button variant="outline" size="md" icon={secondary.icon} onClick={secondary.onClick} disabled={secondary.disabled}>
              {secondary.label}
            </Button>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  )
}

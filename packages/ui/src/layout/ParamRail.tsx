import type { ReactNode, Ref } from "react"
import Icon from "../Icon"
import { words } from "../format"
import PanelStrip from "../PanelStrip"

export interface PinnedParam {
  name: string
  value: string
}

export interface ParamRailProps {
  /** How many sizes the part has, said while they are folded away. */
  count: number
  /** How many of them are changed and not saved. */
  unsaved?: number
  /** Sits in the title, for a part with saved variants. */
  variantPicker?: ReactNode
  /** What the spec fixed. These carry a lock and never get a slider. */
  pinned?: PinnedParam[]
  /** Where the consumer drops <ParamsPanel/>. */
  params: ReactNode
  /** Rows about the part itself: its sharp edges, its hardware. */
  notes?: ReactNode
  /** What is wrong with the part, for the print card to say while the sizes are folded. */
  problem?: { text: string; onShow: () => void } | null
  /** The print card's rows, over its button. */
  print?: ReactNode
  actions: ReactNode
  /** The print card, for the stage to keep clear of. */
  printRef?: Ref<HTMLElement>
  folded?: boolean
  onFold?: (folded: boolean) => void
}

function Rule({ children }: { children: string }) {
  return (
    <div className="chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2">
      <span className="text-caption text-faint">{children}</span>
      <span className="h-px flex-1 bg-line-soft" />
    </div>
  )
}

// The right side of the stage, as two cards: the sizes, which fold to a button, and what
// it takes to print the part, which stays. Each is only as tall as what is in it, and the
// stage shows and answers the pointer between them. Folded, neither takes room from the stage.
export default function ParamRail({
  count,
  unsaved = 0,
  variantPicker,
  pinned,
  params,
  notes,
  problem,
  print,
  actions,
  printRef,
  folded = false,
  onFold,
}: ParamRailProps) {
  return (
    <aside
      aria-label="Sizes and printing"
      className={`pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end justify-between gap-4 *:pointer-events-auto ${folded ? "absolute inset-y-0 right-0" : ""}`}
    >
      {folded ? (
        <button
          type="button"
          aria-expanded={false}
          title="Show the sizes"
          onClick={() => onFold?.(false)}
          className="panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="text-label font-semibold">Sizes</span>
          <span className={`text-label ${unsaved ? "text-accent-ink" : "font-normal text-muted"}`}>{unsaved ? `${unsaved} unsaved` : count}</span>
          <Icon name="chevron-down" className="text-ink-soft" />
        </button>
      ) : null}
      {/* Hidden, not unmounted: what was opened in here is still open when it comes back. */}
      <section aria-label="Sizes" hidden={folded} className={folded ? undefined : "panel flex min-h-0 w-full flex-col overflow-hidden"}>
        <PanelStrip
          label="Sizes"
          inset={14}
          trailing={
            <span className="flex min-w-0 items-center gap-1">
              {variantPicker}
              {onFold ? (
                <button
                  type="button"
                  aria-expanded={true}
                  aria-label="Fold the sizes"
                  title="Fold the sizes"
                  onClick={() => onFold(true)}
                  className="-mr-2 flex size-7 shrink-0 items-center justify-center rounded-[4px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                >
                  <Icon name="chevron-up" />
                </button>
              ) : null}
            </span>
          }
        />
        <div className="flex min-h-0 scroll-pb-20 flex-col overflow-y-auto">
          {pinned && pinned.length > 0 ? (
            <>
              <Rule>Set by the plan</Rule>
              <ul className="flex flex-col gap-1.5 px-3.5 pb-1">
                {pinned.map((row) => (
                  <li key={row.name} className="flex items-center gap-2">
                    <span className="shrink-0 text-faint">
                      <Icon name="lock" />
                    </span>
                    <span className="text-label truncate font-normal text-muted">{words(row.name)}</span>
                    <span className="flex-1" />
                    <span className="mono-value text-right text-ink">{row.value}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {params}
          {notes}
        </div>
      </section>

      <section ref={printRef} aria-label="Print" className="panel flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden">
        <div className="min-h-0 overflow-y-auto">
          {folded && problem ? (
            <div className="flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5">
              <Icon name="warning" className="text-fail" />
              <span className="text-label min-w-0 flex-1 truncate font-semibold text-ink">{problem.text}</span>
              <button
                type="button"
                onClick={problem.onShow}
                className="text-label rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Show
              </button>
            </div>
          ) : null}
          {print}
        </div>
        <div className="flex shrink-0 gap-2 px-3 pt-1.5 pb-3">{actions}</div>
      </section>
    </aside>
  )
}

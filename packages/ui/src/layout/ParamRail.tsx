import type { ReactNode, Ref } from "react"
import clsx from "clsx"
import Icon from "../Icon"
import { words } from "../format"

export interface PinnedParam {
  name: string
  value: string
}

export interface ParamRailProps {
  /** The part has nothing to set, so there is no card and no button for one. */
  empty?: boolean
  /** Something in the folded card still has to be read or answered: changes that are not saved, or what saving them said. */
  pending?: boolean
  /** The saved variant the part stands on, which the folded button names. */
  variant?: string | null
  /** The part's saved variants, a choice like any other. */
  variantPicker?: ReactNode
  /** What the spec fixed. These carry a lock and are never offered as a control. */
  pinned?: PinnedParam[]
  /** Rows about the part itself: its sharp edges, its hardware. */
  notes?: ReactNode
  /** Draws <ParamsPanel/>, which puts `top` over the choices and `details` under the sizes. Folded, it draws only what is pending. */
  params: (rows: { top: ReactNode; details: ReactNode }) => ReactNode
  /** A change being made by hand on the part. It takes the settings' place while its size is chosen. */
  hand?: ReactNode
  /** The change is made and only says so, above the settings. */
  handDone?: boolean
  /** What is wrong with the part, for the print card to say while the card that explains it is folded. */
  problem?: { text: string; onShow: () => void } | null
  /** The print card's rows, over its button. */
  print?: ReactNode
  actions: ReactNode
  /** The print card, for the stage to keep clear of. */
  printRef?: Ref<HTMLElement>
  cardRef?: Ref<HTMLElement>
  handRef?: Ref<HTMLElement>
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

function PlannedSizes({ rows }: { rows: PinnedParam[] }) {
  return (
    <>
      <Rule>Set by the plan</Rule>
      <ul className="flex flex-col gap-1.5 px-3.5 pb-3">
        {rows.map((row) => (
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
  )
}

// A shade along the bottom while there is more to scroll to. The first layer moves with the
// rows, and covers the shade once the last of them is in view.
const MORE_BELOW = {
  background:
    "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll",
}

// The right side of the stage, as two cards: what can be set on the part, and what it takes
// to print it. The first folds to a button, choices and all, because most changes are asked
// for in the chat. Each is only as tall as what is in it, and the stage shows and answers the
// pointer between them. Folded, neither takes room from the stage. Open, the card does, so
// the part is never drawn under it.
export default function ParamRail({
  empty = false,
  pending = false,
  variant,
  variantPicker,
  pinned,
  notes,
  params,
  hand,
  handDone = false,
  problem,
  print,
  actions,
  printRef,
  cardRef,
  handRef,
  folded = false,
  onFold,
}: ParamRailProps) {
  const away = !!hand && !handDone
  const small = folded && !pending
  const top = variantPicker ? (
    <div className="flex h-10 items-center gap-2 border-b border-line-soft px-3.5">
      <span className="text-label flex-1 font-normal text-ink-soft">Variant</span>
      {variantPicker}
    </div>
  ) : null
  const details = (
    <>
      {pinned?.length ? <PlannedSizes rows={pinned} /> : null}
      {notes}
    </>
  )
  return (
    <aside
      aria-label="Part settings and printing"
      className={`pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end gap-4 *:pointer-events-auto ${folded || empty ? "absolute inset-y-0 right-0" : ""}`}
    >
      {hand ? (
        <section ref={handRef} aria-label="Change by hand" className="panel flex w-full shrink-0 flex-col overflow-hidden">{hand}</section>
      ) : null}
      <section
        ref={cardRef}
        aria-label="Part settings"
        hidden={empty || away}
        className={empty || away ? undefined : clsx("panel flex min-h-0 flex-col overflow-hidden", small ? "max-w-full shrink-0" : "w-full")}
      >
        <button
          type="button"
          aria-expanded={!folded}
          title={folded ? "Show what can be changed on this part" : "Fold the settings away"}
          onClick={() => onFold?.(!folded)}
          className="chrome flex h-10 w-full shrink-0 items-center gap-2.5 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        >
          <span className={clsx("text-label shrink-0 font-semibold", folded ? "text-ink-soft" : "text-ink")}>Part settings</span>
          {folded && variant ? <span className="text-label min-w-0 truncate font-normal text-muted">{variant}</span> : null}
          <Icon name={folded ? "chevron-down" : "chevron-up"} className="ml-auto text-ink-soft" />
        </button>
        <div className={small ? undefined : "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto border-t border-line-soft"} style={small ? undefined : MORE_BELOW}>{params({ top, details })}</div>
      </section>

      {/* Before the first build there is nothing to print and nothing to say about it. */}
      <section ref={printRef} aria-label="Print" className={`panel mt-auto max-h-[70%] w-full shrink-0 flex-col overflow-hidden ${actions || (folded && problem) ? "flex" : "hidden"}`}>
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
        {actions ? <div className="flex shrink-0 gap-2 px-3 pt-1.5 pb-3">{actions}</div> : null}
      </section>
    </aside>
  )
}

import type { ReactNode, Ref } from "react"
import Icon from "../Icon"
import { words } from "../format"

export interface PinnedParam {
  name: string
  value: string
}

export interface ParamRailProps {
  /** What the closed button calls what is behind it, such as "6 sizes". Left out where there is nothing to open. */
  label?: string
  /** The part has settings to pick, so its card stays while the sizes in it are closed. */
  choices?: boolean
  /** How many of them are changed and not saved. */
  unsaved?: number
  /** The part's saved variants, a choice like any other. */
  variantPicker?: ReactNode
  /** What the spec fixed. These carry a lock and are never offered as a control. */
  pinned?: PinnedParam[]
  /** Rows about the part itself: its sharp edges, its hardware. */
  notes?: ReactNode
  /** Draws <ParamsPanel/>, which puts `top` over the choices and `details` under the sizes. */
  params: (rows: { top: ReactNode; details: ReactNode }) => ReactNode
  /** A change being made by hand on the part. It takes the settings' place while its size is chosen. */
  hand?: ReactNode
  /** The change is made and only says so, above the settings. */
  handDone?: boolean
  /** What is wrong with the part, for the print card to say while the sizes that explain it are closed. */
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

// The right side of the stage, as two cards: what a person picks about the part, with its
// plain sizes behind one row, and what it takes to print it. A part with nothing to pick
// shows a button for its sizes instead of a card. Each is only as tall as what is in it, and
// the stage shows and answers the pointer between them. Behind the button, neither takes room
// from the stage. A card that shows does, so the part is never drawn under it.
export default function ParamRail({
  label,
  choices = false,
  unsaved = 0,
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
  const button = folded && !choices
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
      aria-label="Settings and printing"
      className={`pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end gap-4 *:pointer-events-auto ${button ? "absolute inset-y-0 right-0" : ""}`}
    >
      {hand ? (
        <section ref={handRef} aria-label="Change by hand" className="panel flex w-full shrink-0 flex-col overflow-hidden">{hand}</section>
      ) : null}
      {button && label && (!hand || handDone) ? (
        <button
          type="button"
          aria-expanded={false}
          title="Show the sizes"
          onClick={() => onFold?.(false)}
          className="panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="text-label font-medium text-ink-soft">{label}</span>
          {unsaved ? <span className="text-label text-accent-ink">{unsaved} unsaved</span> : null}
          <Icon name="chevron-down" className="text-ink-soft" />
        </button>
      ) : null}
      {/* Hidden, not unmounted: what was opened in here is still open when it comes back. */}
      <section ref={cardRef} aria-label="Settings" hidden={button || (!!hand && !handDone)} className={button || (hand && !handDone) ? undefined : "panel flex min-h-0 w-full flex-col overflow-hidden"}>
        <div className="flex min-h-0 scroll-pb-20 flex-col overflow-y-auto">{params({ top, details })}</div>
      </section>

      <section ref={printRef} aria-label="Print" className="panel mt-auto flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden">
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

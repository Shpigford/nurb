import type { ReactNode, Ref } from "react"

export interface PartRailProps {
  /** A change being made by hand on the part, over the print card. */
  hand?: ReactNode
  /** What is wrong with the part, at the top of the print card. */
  problem?: ReactNode
  /** The print card's rows, over its button. */
  print?: ReactNode
  actions: ReactNode
  /** Under the button: what can be done with it once it is finished. */
  after?: ReactNode
  /** Cards of their own over the print card: what nurb asks or has to say once. */
  beside?: ReactNode
  /** The cards, for the stage to keep clear of. */
  printRef?: Ref<HTMLElement>
  handRef?: Ref<HTMLElement>
  besideRef?: Ref<HTMLDivElement>
}

// A shade along the bottom while there is more to scroll to. The first layer moves with the
// rows, and covers the shade once the last of them is in view.
const MORE_BELOW = {
  background:
    "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll",
}

// The right side of the stage: what can be picked and typed on the part and what it takes to
// make it, in one card at the bottom. The stage runs on beside it and answers the pointer there.
export default function PartRail({ hand, problem, print, actions, after, beside, printRef, handRef, besideRef }: PartRailProps) {
  return (
    <aside aria-label="Size and printing" className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col justify-end gap-4 *:pointer-events-auto">
      {hand ? (
        <section ref={handRef} aria-label="Change by hand" className="panel mb-auto flex w-full shrink-0 flex-col overflow-hidden">{hand}</section>
      ) : null}
      {beside ? <div ref={besideRef} className="flex w-full shrink-0 flex-col gap-4 empty:hidden">{beside}</div> : null}
      {/* Before the first build there is nothing to print and nothing to say about it. */}
      <section ref={printRef} aria-label="Print" className={`panel min-h-0 w-full flex-col overflow-hidden ${actions || problem ? "flex" : "hidden"}`}>
        <div className="min-h-0 overflow-y-auto" style={MORE_BELOW}>
          {problem}
          {print}
        </div>
        {actions ? <div className="flex shrink-0 gap-2 px-3 pt-1.5 pb-3">{actions}</div> : null}
        {actions ? after : null}
      </section>
    </aside>
  )
}

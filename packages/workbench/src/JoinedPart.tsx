import { useState, type ReactNode } from "react"
import { Button, Icon } from "@nurb/ui"
import { dayOf, reasonSaid, type SiteProject } from "./publishing"
import { possessive, type SystemPublication } from "./systemPublishing"

export type Joined =
  | { is: "wrong"; why: string; ask: string | null }
  | { is: "behind"; there: boolean }
  | { is: "sending" | "checking" | "held" }
  | { is: "refused"; why: string }
  | { is: "same"; address: string }
  | { is: "there"; on: string | null; address: string | null }
  | { is: "changed" }
  | { is: "offer" }

/** Where one's own part stands with somebody else's system, or null when there is nothing to say: it goes on nothing there, or that system
 *  can't be seen any more. What keeps it from the page comes before what is there already. */
export function joinedPart(at: SystemPublication | null, part: string): Joined | null {
  if (!at?.theirs || at.theirs.gone) return null
  const wrong = at.wrong?.[part]
  if (wrong) return { is: "wrong", ...wrong }
  const project: SiteProject | undefined = at.parts[part]
  const row = at.going?.rows.find((one) => one.part === part)
  if (row?.state === "next") return { is: "sending" }
  const state = project?.waiting?.state ?? row?.state
  if (state === "checking") return { is: state }
  const same = project?.same_as && !project.refused && !at.changed.includes(part) && !at.theirs.behind?.length ? project.same_as : null
  if (same) return { is: "same", address: same.address }
  if (state === "held") return { is: state }
  if (at.theirs.behind?.length) return { is: "behind", there: !!project?.latest }
  if (project && !project.latest && (project.refused || row?.state === "refused")) return { is: "refused", why: row?.why || reasonSaid(project.refused?.reason, true) }
  if (at.changed.includes(part)) return { is: "changed" }
  if (project?.shown) return { is: "there", on: project.on ?? null, address: project.address }
  return at.new.includes(part) || at.rest.includes(part) ? { is: "offer" } : null
}

const quiet = "chrome self-center rounded-[2px] text-[13px] leading-5 font-medium text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"

/** Under a finished part for somebody else's system: the way onto its page, and afterwards how it went. */
export default function JoinedPart({ joined, title, license, by, page, busy, trouble, onAdd, onLook, onVisit, onCopy, onFix, onRenew }: {
  joined: Joined
  /** The system's. */
  title: string
  license: string | null
  /** The name that stands under it, once somebody has one. */
  by: string | null
  /** The system's page. */
  page: string | null
  /** What the last press is busy with. */
  busy: string | null
  trouble: string | null
  onAdd: () => void
  onLook: () => void
  onVisit: (address: string) => void
  onCopy: (address: string) => Promise<void>
  onFix?: (ask: string) => void
  onRenew: () => void
}) {
  const [copied, setCopied] = useState(false)
  const its = `${possessive(title)} page`
  const said = (icon: ReactNode, head: string, text: string | null, actions?: ReactNode) => (
    <>
      <div className="flex items-start gap-2">
        {icon ? <span className="mt-0.5 shrink-0">{icon}</span> : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-[13px] leading-[18px] font-semibold text-pretty text-ink">{head}</h2>
          {text ? <p className="text-[13px] leading-[18px] text-pretty wrap-anywhere text-ink-soft">{text}</p> : null}
        </div>
      </div>
      {actions}
    </>
  )
  const press = (label: string) => (
    <>
      <Button variant="accent" size="md" className="w-full" disabled={!!busy} onClick={onAdd}>{busy ? <><Icon name="loader" className="motion-safe:animate-spin" />{busy}</> : label}</Button>
      <button type="button" className={quiet} disabled={!!busy} onClick={onLook}>Look at it first</button>
    </>
  )
  const body = () => {
    switch (joined.is) {
      case "wrong":
        return said(<Icon name="warning" className="text-warn" />, "It doesn’t fit yet", joined.why, joined.ask && onFix ? <Button variant="ink" className="self-start" onClick={() => onFix(joined.ask!)}>Fix it</Button> : null)
      case "behind":
        return said(null, `${title} has changed how its parts hold`, joined.there ? "Yours stands on its page for the earlier version." : "Check that this one still goes on.", <Button variant="ink" size="md" className="w-full" disabled={!!busy} onClick={onRenew}>{busy ? <><Icon name="loader" className="motion-safe:animate-spin" />{busy}</> : "Check it again"}</Button>)
      case "sending":
      case "checking":
        return said(<Icon name="loader" className="text-muted motion-safe:animate-spin" />, joined.is === "sending" ? "On its way" : "Being checked", joined.is === "sending" ? "You can close nurb. It goes on when you open it again." : "Usually less than a minute. You can close nurb.")
      case "held":
        return said(<Icon name="eye" className="text-muted" />, "A person looks first", "You get an email.")
      case "refused":
        return said(<Icon name="warning" className="text-warn" />, `It isn’t on ${its}`, joined.why, <Button variant="ink" className="self-start" onClick={onLook}>Change it</Button>)
      case "same":
        return said(<Icon name="check" className="text-pass" />, `This part is already on ${its}`, "Yours has a page of its own.", <Button variant="ink" className="self-start" onClick={() => onVisit(joined.address)}>Open the part</Button>)
      case "there":
        return said(<Icon name="check" className="text-pass" />, `On ${its}`, `${joined.on ? `Since ${dayOf(joined.on)}, with` : "With"} your name.`, page ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="ink" onClick={() => onVisit(page)}>Open the page</Button>
            <Button aria-live="polite" onClick={() => void onCopy(joined.address ?? page).then(() => setCopied(true))}>{copied ? "Copied" : "Copy the address"}</Button>
          </div>
        ) : null)
      case "changed":
        return said(null, "Changed since you added it", `Everybody still sees the old one on ${its}.`, press(`Update it on ${its}`))
      case "offer":
        return said(null, `Put it on ${its}`, `Others can print it and change it, ${license === "CC-BY-NC-4.0" ? "but not sell it, " : ""}on the same terms as ${title}. Your name stands under it${by ? `: ${by}` : ""}.`, press(`Add it to ${its}`))
    }
  }
  return (
    <section aria-label={its} className="flex shrink-0 flex-col gap-2.5 border-t border-line px-3.5 pt-3 pb-3.5">
      {body()}
      {trouble ? <p role="alert" className="text-[13px] leading-[18px] text-pretty text-fail">{trouble}</p> : null}
    </section>
  )
}

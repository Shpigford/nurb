import { useEffect, useId, useRef, type ReactNode } from "react"
import clsx from "clsx"
import { Icon, useUnit } from "@nurb/ui"
import type { BendingReport, Part, Project } from "./api"
import Bending, { bendingSaid } from "./Bending"
import ChannelList, { channelSize } from "./ChannelList"
import { FitMeasurements, fitGaps } from "./FitMeasurements"
import PegboardList, { placesUsed } from "./PegboardList"
import SnapList, { snapState } from "./SnapList"
import SpringList from "./SpringList"

export type AboutRow = "fits" | "snaps" | "springs" | "bending" | "pegboard" | "channel"

const row = "chrome flex h-8 w-full items-center gap-2 px-4 text-left"
const name = "text-label shrink-0 font-normal text-ink-soft"

/** One fact about the part: what it comes to, and all of it once it is opened. */
function Fact({ label, said, tone, open, onOpen, children }: { label: string; said: string; tone?: "warn" | "fail" | "pass"; open: boolean; onOpen: (open: boolean) => void; children: ReactNode }) {
  const body = useId()
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open) root.current?.scrollIntoView?.({ block: "nearest" })
  }, [open])
  return (
    <div ref={root}>
      <button type="button" aria-expanded={open} aria-controls={body} onClick={() => onOpen(!open)} className={`${row} transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent`}>
        <span className={name}>{label}</span>
        <span className={clsx("text-label min-w-0 flex-1 truncate text-right font-normal tabular-nums", tone === "fail" ? "text-fail" : tone === "warn" ? "text-warn" : "text-muted")}>
          {tone === "fail" || tone === "warn" ? <><Icon name="warning" className="mr-1.5 inline-block align-[-2px]" /><span className="sr-only">Needs a look, </span></> : null}
          {said}
        </span>
        <Icon name={open ? "chevron-up" : "chevron-down"} className="shrink-0 text-muted" />
      </button>
      <div id={body} hidden={!open} className="px-4 pt-0.5 pb-3">{open ? children : null}</div>
    </div>
  )
}

/** The hardest bend of them all, and whether that is too much or goes across the printed layers. */
function bend(rows: { strain: number; limit: number; often: boolean }[], split: boolean) {
  const worst = rows.reduce((most, one) => (one.strain / one.limit > most.strain / most.limit ? one : most))
  const tone = snapState(worst)
  return { said: `bend to ${Math.round((worst.strain / worst.limit) * 100)}%`, tone: split && tone === "pass" ? "warn" as const : tone }
}

/** The checks only tell the agent, and a person can turn the part to another side. */
const Across = ({ what }: { what: "snap" | "spring" }) => (
  <p className="pb-1.5 text-[13px] leading-[18px] text-warn">A {what} here bends across the printed layers and can split along them. Print the part so the {what} lies flat.</p>
)

/** What there is to know about a part before making it. What is wrong with it is said in Design too. */
export default function AboutPart({ part, project, bending, open, onOpen, onShowSharp, onAsk, onError }: {
  part: Part
  project: Project
  /** Only while it is about the sizes on the page. */
  bending?: BendingReport
  open: AboutRow | null
  onOpen: (row: AboutRow | null) => void
  /** Goes to the design, with the sharp edges marked. */
  onShowSharp: () => void
  onAsk?: (text: string) => void
  onError: (error: unknown) => void
}) {
  const unit = useUnit()
  const { snaps = [], springs = [], pegboard = [], channel = [], polish } = part.build?.stats ?? {}
  const fits = part.archived ? [] : fitGaps(project, part)
  const { asked = 0, kept = 0 } = (polish ?? {}) as { asked?: number; kept?: number }
  const sharp = asked - kept
  const across = (what: "snap" | "spring") => !!part.build?.findings.some((f) => f.rule === `${what}_layers`)
  const fact = (id: AboutRow) => ({ open: open === id, onOpen: (on: boolean) => onOpen(on ? id : null) })
  const { origin } = part
  if (!origin && !fits.length && !snaps.length && !springs.length && !pegboard.length && !channel.length && !bending && sharp <= 0) return null
  return (
    <section aria-label="About this part" className="shrink-0 border-b border-line-soft pt-3.5 pb-2 last:border-b-0">
      <h2 className="text-label px-4 pb-1 font-semibold text-ink">About this part</h2>
      {origin ? (
        <div className={row}>
          <span className={`${name} min-w-0 flex-1 truncate`}>{cameFrom(origin)}</span>
          {origin.license ? <span className="text-label shrink-0 font-normal text-muted">{origin.license.replace(/^CC-(BY.*)-(?=\d)/, "CC $1 ")}</span> : null}
        </div>
      ) : null}
      {pegboard.length ? <Fact label="Pegboard" said={placesUsed(pegboard)} {...fact("pegboard")}><PegboardList boards={pegboard} /></Fact> : null}
      {channel.length ? <Fact label="Cable channel" said={channelSize(channel, unit)} {...fact("channel")}><ChannelList channels={channel} /></Fact> : null}
      {snaps.length ? <Fact label="Snaps" {...bend(snaps, across("snap"))} {...fact("snaps")}>{across("snap") ? <Across what="snap" /> : null}<SnapList snaps={snaps} /></Fact> : null}
      {springs.length ? <Fact label="Springs" {...bend(springs, across("spring"))} {...fact("springs")}>{across("spring") ? <Across what="spring" /> : null}<SpringList springs={springs} /></Fact> : null}
      {bending ? <Fact label="Bending" said={bendingSaid(bending, unit)} {...fact("bending")}><Bending report={bending} onAsk={part.archived ? undefined : onAsk} /></Fact> : null}
      {fits.length ? <Fact label="Fit gaps" said={String(fits.length)} {...fact("fits")}><FitMeasurements projectId={project.id} fits={fits} onError={onError} /></Fact> : null}
      {sharp > 0 ? (
        <div className={row}>
          <span className={`${name} flex-1`}>{sharp} sharp {sharp === 1 ? "edge" : "edges"}</span>
          <button type="button" title="See them on the design" onClick={onShowSharp} className="text-label shrink-0 rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Show</button>
        </div>
      ) : null}
    </section>
  )
}

/** "From Tom’s Shelf", or what can be said without a name. */
export function cameFrom({ name, title }: NonNullable<Part["origin"]>): string {
  return name ? `From ${name}’s ${title || "project"}` : "From a shared link"
}

/** In Design, while those edges are marked: why they are sharp. */
export function sharpSaid(asked: number, kept: number, placed: number, unprinted: boolean): string {
  const sharp = asked - kept
  const one = sharp === 1
  const away = sharp - placed
  return `${one ? "This edge" : `These ${sharp} edges`} had no room for a chamfer, so ${one ? "it" : "they"} ${unprinted ? "stay" : "print"}${one ? "s" : ""} sharp.${away > 0 ? ` ${away} of them can’t be marked here.` : ""}`
}

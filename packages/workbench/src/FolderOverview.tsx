import { useState } from "react"
import { PartCard, SegmentedControl } from "@nurb/ui"
import ApproveBuild from "./ApproveBuild"
import AssembleHint from "./AssembleHint"
import type { Part } from "./api"
import { partTree } from "./AssemblyStrip"
import { partCard, priced, printTime, spokenName } from "./cards"
import { verdictOf } from "./verdict"

// A folder's home: every part at a glance, and what printing all of them takes.
// The numbers are only the ones the parts have: a part the slicer has not priced
// yet is counted as such, never guessed at.
export default function FolderOverview({
  folder,
  projectId,
  needsApproval,
  parts,
  onOpen,
  onAsk,
}: {
  folder: string
  projectId?: string
  /** Someone else's code waiting for a yes before anything builds. */
  needsApproval?: boolean
  /** Every part in the project, the ones inside assemblies included. */
  parts: Part[]
  onOpen: (name: string) => void
  onAsk?: (text: string) => void
}) {
  // The top level is what gets made: an assembly prints as its parts, so the totals
  // count it once and never its parts again.
  const top = parts.filter((p) => !p.assembly)
  const nested = parts.length > top.length
  const [view, setView] = useState<"top" | "all">("top")
  const all = nested && view === "all"
  // In outline order, so an assembly's parts follow it and each card says whose it is.
  const cards = all ? partTree(parts) : top.map((part) => ({ part, parent: null }))
  const prices = top.map(priced)
  const seconds = prices.reduce((sum, p) => sum + (p?.seconds ?? 0), 0)
  const grams = prices.reduce((sum, p) => sum + (p?.grams ?? 0), 0)
  const unpriced = prices.filter((p) => p === null).length
  const needs = cards.filter(({ part }) => ["warn", "fail"].includes(verdictOf(part.build))).length
  const summary = [
    nested ? null : `${parts.length} ${parts.length === 1 ? "part" : "parts"}`,
    seconds > 0 ? `${printTime(seconds)} to print one of each` : null,
    grams > 0 ? `${Math.round(grams)} g` : null,
    unpriced > 0 && seconds > 0 ? `${unpriced} not sliced yet` : null,
  ].filter(Boolean)
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pt-6 pb-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 className="text-[20px] leading-7 font-semibold text-ink">{folder}</h2>
        {nested ? (
          <SegmentedControl
            label="Which parts to show"
            options={[
              { value: "top", label: `Top level · ${top.length}` },
              { value: "all", label: `All parts · ${parts.length}` },
            ]}
            value={view}
            onValueChange={(next) => setView(next as "top" | "all")}
          />
        ) : null}
        {summary.length ? <span className="mono-caption text-on-stage-muted">{summary.join(" · ")}</span> : null}
        {needs > 0 ? (
          <span className="mono-caption flex items-center gap-1.5 text-ink-soft">
            <span className="size-1.5 rounded-full bg-warn" />
            {needs} {needs === 1 ? "part needs" : "parts need"} a look
          </span>
        ) : null}
      </div>
      {parts.length === 0 ? (
        <p className="mono-caption pt-8 text-center text-on-stage-muted">
          Nothing in {folder} yet. Ask for a part in the conversation and it appears here.
        </p>
      ) : (
        <>
          {needsApproval && projectId ? <ApproveBuild projectId={projectId} what={`the parts in ${folder}`} /> : null}
          <AssembleHint folder={folder} parts={parts} onAsk={onAsk} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {cards.map(({ part, parent }) => (
              <PartCard
                key={part.id}
                part={partCard(part, {
                  folder: parent ? `In ${spokenName(parent)}` : null,
                  // An assembly at the top stands for everything inside it, nested ones included.
                  pieces: part.assembly ? 0 : parts.filter((p) => p.assembly === part.name).length,
                })}
                onOpen={() => onOpen(part.name)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

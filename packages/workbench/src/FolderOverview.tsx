import { PartCard } from "@nurb/ui"
import AssembleHint from "./AssembleHint"
import type { Part } from "./api"
import { partCard, priced, printTime } from "./cards"
import { verdictOf } from "./verdict"

// A folder's home: every part at a glance, and what printing all of them takes.
// The numbers are only the ones the parts have: a part the slicer has not priced
// yet is counted as such, never guessed at.
export default function FolderOverview({
  folder,
  parts,
  onOpen,
  onAsk,
}: {
  folder: string
  parts: Part[]
  onOpen: (name: string) => void
  onAsk?: (text: string) => void
}) {
  const prices = parts.map(priced)
  const seconds = prices.reduce((sum, p) => sum + (p?.seconds ?? 0), 0)
  const grams = prices.reduce((sum, p) => sum + (p?.grams ?? 0), 0)
  const unpriced = prices.filter((p) => p === null).length
  const needs = parts.filter((p) => ["warn", "fail"].includes(verdictOf(p.build))).length
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pt-6 pb-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 className="text-[20px] leading-7 font-semibold text-ink">{folder}</h2>
        <span className="mono-caption text-on-stage-muted">
          {parts.length} {parts.length === 1 ? "part" : "parts"}
          {seconds > 0 ? ` · ${printTime(seconds)} to print one of each` : ""}
          {grams > 0 ? ` · ${Math.round(grams)} g` : ""}
          {unpriced > 0 && seconds > 0 ? ` · ${unpriced} not sliced yet` : ""}
        </span>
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
          <AssembleHint folder={folder} parts={parts} onAsk={onAsk} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {parts.map((part) => (
              <PartCard
                key={part.id}
                part={partCard(part)}
                onOpen={() => onOpen(part.name)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

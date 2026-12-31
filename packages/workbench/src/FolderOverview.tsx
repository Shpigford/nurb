import { useRef, useState } from "react"
import clsx from "clsx"
import { Button, Icon, Menu, PartCard, SegmentedControl, type HardwareItem } from "@nurb/ui"
import ProjectExport, { type ExportActions } from "./ProjectExport"
import ApproveBuild from "./ApproveBuild"
import AssembleHint from "./AssembleHint"
import DeletePartDialog from "./DeletePartDialog"
import { archivePart, deletePart, nothingPrints, renamePart, type Part } from "./api"
import { partTree } from "./partTree"
import type { Mark } from "./mine"
import { partCard, spokenName } from "./cards"
import type { Way } from "./made"
import MakeProject, { brokenOf } from "./MakeProject"

// The library's sort, under the library's key, so a project reads the same in both places.
type Sort = "built" | "name"
const SORTS: Record<Sort, string> = { built: "Last built", name: "Name" }
const SORT_KEY = "nurb.librarySort"

function readSort(): Sort {
  try {
    if (localStorage.getItem(SORT_KEY) === "name") return "name"
  } catch {
    // Storage can be off; the default is the right answer then.
  }
  return "built"
}

// As the library sorts: drafts first, then the newest build or the name on the card.
function sortParts(parts: Part[], sort: Sort): Part[] {
  const draft = (p: Part) => p.source === null
  const built = (p: Part) => p.build?.finished_at ?? ""
  return [...parts].sort((a, b) =>
    draft(a) !== draft(b)
      ? Number(draft(b)) - Number(draft(a))
      : sort === "built" && built(a) !== built(b)
        ? built(b).localeCompare(built(a))
        : spokenName(a).localeCompare(spokenName(b)),
  )
}

// A folder's home: every part at a glance, beside how to make all of them.
export default function FolderOverview({
  folder,
  exportProps,
  projectId,
  needsApproval,
  walled,
  parts,
  onOpen,
  onNewPart,
  onMovePart,
  onAsk,
  canBeSystem = false,
  onRenamed,
  saved,
  onManageHardware,
  onPlate,
  onMake,
  onOrderBoard,
  counts,
  onCopy,
  printer = false,
  plateKey = "",
  onSettings,
  marks,
}: {
  folder: string
  exportProps?: ExportActions
  projectId?: string
  /** Someone else's code waiting for a yes before anything builds. */
  needsApproval?: boolean
  walled?: boolean
  /** Every part in the project, the ones inside assemblies included. */
  parts: Part[]
  /** Which of them others can see on nurb.app, by id. */
  marks?: Record<string, Mark>
  onOpen: (name: string) => void
  onNewPart?: () => void
  onMovePart?: (part: Part) => void
  onAsk?: (text: string) => void
  /** Systems are open, so these parts can become one. */
  canBeSystem?: boolean
  onRenamed?: (was: string, name: string) => void
  /** The hardware saved in Settings, so the list marks what the person has none of. */
  saved?: HardwareItem[] | null
  onManageHardware?: () => void
  /** Opens the project's print plate. */
  onPlate?: () => void
  /** Opens a design where one of its tools has its files: the saw's sheets, the laser's, or what is ordered. */
  onMake?: (name: string, way: Way) => void
  /** Goes to the step in which this design's circuit board is ordered. */
  onOrderBoard?: (name: string) => void
  /** What is on the print plate, by part. */
  counts?: Record<string, { count?: number; on?: boolean }>
  onCopy?: (text: string) => Promise<unknown> | void
  /** Has the project a printer to print on? */
  printer?: boolean
  /** Changes with whatever the print plate is laid out from. */
  plateKey?: string
  /** Opens the project's settings. Left out where the page has none. */
  onSettings?: () => void
}) {
  const [exporting, setExporting] = useState(false)
  const active = parts.filter((p) => !p.archived)
  const archived = parts.filter((p) => p.archived)
  // The top level is what gets made: an assembly prints as its parts, so the totals
  // count it once and never its parts again.
  const top = active.filter((p) => !p.assembly)
  const nested = active.length > top.length
  const [view, setView] = useState<"top" | "all">("top")
  const all = nested && view === "all"
  const [archivedOpen, setArchivedOpen] = useState(false)
  const showArchived = archivedOpen || active.length === 0
  const [sort, setSort] = useState<Sort>(readSort)
  const chooseSort = (next: Sort) => {
    setSort(next)
    try {
      localStorage.setItem(SORT_KEY, next)
    } catch {
      // Remembered for this session only.
    }
  }
  const [renaming, setRenaming] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Part | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const fail = (e: unknown) => setFailure(e instanceof Error ? e.message : String(e))
  // The project redraws from its live event, so nothing here is updated by hand.
  const endRename = (part: Part, name: string | null) => {
    setRenaming(null)
    if (!name) return
    setFailure(null)
    renamePart(part.id, name)
      .then((renamed) => onRenamed?.(renamed.was, renamed.name))
      .catch(fail)
  }
  const remove = (part: Part) => {
    setDeleting(null)
    setFailure(null)
    deletePart(part.id).catch(fail)
  }
  const toggleArchive = (part: Part, next: boolean) => {
    setFailure(null)
    archivePart(part.id, next).catch(fail)
  }
  // In outline order, so an assembly's parts follow it and each card says whose it is.
  const sorted = sortParts(active, sort)
  const sortedArchived = sortParts(archived, sort)
  const cards = all ? partTree(sorted) : sorted.filter((p) => !p.assembly).map((part) => ({ part, parent: null }))
  const [marked, setMarked] = useState(false)
  const broken = marked ? new Set(brokenOf(parts).map((p) => p.id)) : null
  const page = useRef<HTMLDivElement>(null)
  const mark = () => {
    setMarked(!marked)
    if (marked) return
    // One inside an assembly has a card only with all of them showing.
    if (brokenOf(parts).some((p) => p.assembly)) setView("all")
    requestAnimationFrame(() => page.current?.querySelector("[data-broken]")?.scrollIntoView({ block: "nearest", behavior: "smooth" }))
  }
  // Someone else's design has to be looked at first, and until a part is built there is nothing to say.
  const makes = !needsApproval && active.some((p) => p.build?.glb_url)
  return (
    <div ref={page} className="@container flex min-h-0 flex-1 flex-col pt-[9px] pl-2">
      <div className="flex min-h-7 shrink-0 flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex grow basis-56 flex-wrap items-center gap-x-6 gap-y-1">
          <h2 className="text-[20px] leading-7 font-semibold text-ink">{folder}</h2>
          {nested ? (
            <SegmentedControl
              label="Which parts to show"
              // Equal segments shrink under the long label when the header runs short of room.
              fit
              options={[
                // The cards an assembly stands for are its pieces; this hides them.
                { value: "top", label: `Without assembly pieces · ${top.length}` },
                { value: "all", label: `All parts · ${active.length}` },
              ]}
              value={view}
              onValueChange={(next) => setView(next as "top" | "all")}
            />
          ) : null}
          {nested ? null : <span className="text-caption text-on-stage-muted">{active.length} {active.length === 1 ? "part" : "parts"}</span>}
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2 empty:hidden">
          {active.length > 1 || archived.length > 1 ? (
            <Menu
              label="Sort parts"
              triggerClassName="h-6 rounded-control px-1.5"
              trigger={() => (
                <span className="text-caption flex items-center gap-1 text-on-stage-muted transition-colors hover:text-ink">
                  Sort · {SORTS[sort]}
                  <Icon name="chevron-down" />
                </span>
              )}
              items={(Object.keys(SORTS) as Sort[]).map((key) => ({
                label: SORTS[key],
                checked: key === sort,
                onSelect: () => chooseSort(key),
              }))}
            />
          ) : null}
          {canBeSystem && onAsk && top.length > 1 ? <Button onClick={() => onAsk("Make a system out of these parts.")}>Make a system</Button> : null}
          {onSettings ? <Button onClick={onSettings}>Project settings</Button> : null}
          {onNewPart ? (
            <Button variant="accent" icon="plus" onClick={onNewPart}>
              New part
            </Button>
          ) : null}
        </div>
      </div>
      {failure ? (
        <p className="text-caption shrink-0 pt-3 text-fail" role="alert">
          {failure}
        </p>
      ) : null}
      {active.length === 0 && archived.length === 0 ? (
        <p className="text-caption pt-8 text-center text-on-stage-muted">
          Nothing in {folder} yet. {onNewPart ? "Choose New part to get started." : "Ask for a part in the conversation and it appears here."}
        </p>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pt-[18px] @min-[560px]:flex-row @min-[560px]:gap-0 @min-[560px]:overflow-visible @min-[560px]:pt-0">
          {/* Before the cards, so Tab gets here without going through all of them. */}
          {makes ? (
            <div className="flex min-h-0 shrink-0 flex-col @min-[560px]:order-last @min-[560px]:pt-[18px] @min-[560px]:pb-2">
              <MakeProject
                projectId={projectId}
                parts={parts}
                plateKey={plateKey}
                printer={printer}
                saved={saved ?? null}
                marked={marked}
                onMark={mark}
                onOpen={(part) => onOpen(part.name)}
                onMake={(part, way) => (onMake ? onMake(part.name, way) : onOpen(part.name))}
                onOrder={onOrderBoard && ((part) => onOrderBoard(part.name))}
                counts={counts}
                onPlate={onPlate && !nothingPrints(parts) ? onPlate : undefined}
                onAddPrinter={exportProps?.manage}
                onManageHardware={onManageHardware}
                onCopy={onCopy}
                onExport={exportProps && projectId && active.some((p) => p.revision_id) ? () => setExporting(true) : undefined}
              />
            </div>
          ) : null}
          {/* The room at the sides is for a card's shadow and the ring of the one with the focus. */}
          <div className={clsx("flex min-w-0 flex-col gap-4 pb-6 @min-[560px]:-ml-2 @min-[560px]:min-h-0 @min-[560px]:flex-1 @min-[560px]:overflow-y-auto @min-[560px]:pt-[18px] @min-[560px]:pl-2", makes ? "@min-[560px]:pr-6" : "@min-[560px]:-mr-2 @min-[560px]:pr-2")}>
            {needsApproval && projectId ? <ApproveBuild projectId={projectId} walled={walled} what={`the parts in ${folder}`} /> : null}
            {active.length > 0 ? (
              <>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
                  {cards.map(({ part, parent }) => (
                    <div key={part.id} data-broken={broken?.has(part.id) || undefined} className="flex scroll-my-6 flex-col rounded-[6px] *:flex-1 data-broken:outline-2 data-broken:outline-offset-2 data-broken:outline-warn">
                      <PartCard
                        part={partCard(part, {
                          folder: parent ? `In ${spokenName(parent)}` : null,
                          mark: marks?.[part.id],
                          // An assembly at the top stands for everything inside it, nested ones included.
                          pieces: part.assembly ? 0 : active.filter((p) => p.assembly === part.name).length,
                        })}
                        menu={[
                          { label: "Rename", onSelect: () => setRenaming(part.id) },
                          ...(onMovePart ? [{ label: "Move to another project", onSelect: () => onMovePart(part) }] : []),
                          { label: "Archive", onSelect: () => toggleArchive(part, true) },
                          { label: "Delete part", tone: "danger", separated: true, onSelect: () => setDeleting(part) },
                        ]}
                        renaming={renaming === part.id}
                        onRename={(name) => endRename(part, name)}
                        onOpen={() => onOpen(part.name)}
                      />
                    </div>
                  ))}
                </div>
                <AssembleHint folder={folder} parts={active} onAsk={onAsk} />
              </>
            ) : (
              <p className="text-caption pt-2 text-on-stage-muted">
                All parts in {folder} are archived. Unarchive one below, or ask for a new part in the conversation.
              </p>
            )}
            {archived.length > 0 ? (
              <section className={clsx("flex flex-col gap-3", active.length > 0 && "border-t border-line-soft pt-4")}>
                {active.length > 0 ? (
                  <button
                    type="button"
                    aria-expanded={showArchived}
                    onClick={() => setArchivedOpen((open) => !open)}
                    className="text-caption flex w-fit items-center gap-1.5 rounded-control px-1 py-0.5 text-on-stage-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                  >
                    <span className={clsx("transition-transform", !showArchived && "-rotate-90")}>
                      <Icon name="chevron-down" />
                    </span>
                    Archived · {archived.length}
                  </button>
                ) : (
                  <h3 className="text-caption text-on-stage-muted">Archived · {archived.length}</h3>
                )}
                {showArchived ? (
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
                    {sortedArchived.map((part) => (
                      <div key={part.id} className="opacity-75 transition-opacity hover:opacity-100 focus-within:opacity-100">
                        <PartCard
                          part={partCard(part)}
                          menu={[
                            { label: "Unarchive", onSelect: () => toggleArchive(part, false) },
                            { label: "Rename", onSelect: () => setRenaming(part.id) },
                            ...(onMovePart ? [{ label: "Move to another project", onSelect: () => onMovePart(part) }] : []),
                            { label: "Delete part", tone: "danger", separated: true, onSelect: () => setDeleting(part) },
                          ]}
                          renaming={renaming === part.id}
                          onRename={(name) => endRename(part, name)}
                          onOpen={() => onOpen(part.name)}
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>
      )}
      {exporting && exportProps && projectId ? <ProjectExport {...exportProps} id={projectId} folder={folder} parts={active} includePieces={all} close={() => setExporting(false)} /> : null}
      {deleting ? (
        <DeletePartDialog part={deleting} parts={parts} onConfirm={() => remove(deleting)} onCancel={() => setDeleting(null)} />
      ) : null}
    </div>
  )
}

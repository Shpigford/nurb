import { useState } from "react"
import clsx from "clsx"
import { Button, HardwareList, Icon, Menu, PartCard, SegmentedControl, totalHardware, type HardwareItem } from "@nurb/ui"
import { SettingsDialog } from "./SharedSettings"
import ProjectExport, { type ExportActions } from "./ProjectExport"
import ApproveBuild from "./ApproveBuild"
import AssembleHint from "./AssembleHint"
import DeletePartDialog from "./DeletePartDialog"
import { archivePart, deletePart, makingOf, nothingPrints, renamePart, type Part, unprinted } from "./api"
import { partTree } from "./partTree"
import { partCard, priced, printTime, spokenName } from "./cards"
import { verdictOf } from "./verdict"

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

// A folder's home: every part at a glance, and what printing all of them takes.
// The numbers are only the ones the parts have: a part the slicer has not priced
// yet is counted as such, never guessed at.
export default function FolderOverview({
  folder,
  exportProps,
  sharedSettings,
  projectId,
  needsApproval,
  parts,
  onOpen,
  onNewPart,
  onMovePart,
  onAsk,
  onRenamed,
  saved,
  onManageHardware,
  onPlate,
  onSettings,
}: {
  folder: string
  exportProps?: ExportActions
  sharedSettings?: boolean
  projectId?: string
  /** Someone else's code waiting for a yes before anything builds. */
  needsApproval?: boolean
  /** Every part in the project, the ones inside assemblies included. */
  parts: Part[]
  onOpen: (name: string) => void
  onNewPart?: () => void
  onMovePart?: (part: Part) => void
  onAsk?: (text: string) => void
  onRenamed?: (was: string, name: string) => void
  /** The hardware saved in Settings, so the list marks what the person has none of. */
  saved?: HardwareItem[] | null
  onManageHardware?: () => void
  /** Opens the project's print plate. */
  onPlate?: () => void
  /** Opens the project's settings. Left out where the page has none. */
  onSettings?: () => void
}) {
  const [settings, setSettings] = useState(false)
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
  // Plywood and casters have no print time to wait for.
  const prices = top.filter((p) => !unprinted(p)).map(priced)
  const seconds = prices.reduce((sum, p) => sum + (p?.seconds ?? 0), 0)
  const grams = prices.reduce((sum, p) => sum + (p?.grams ?? 0), 0)
  const unpriced = prices.filter((p) => p === null).length
  // Counted like the print time: an assembly's list already covers every copy it places.
  const hardware = totalHardware(top.map((p) => p.build?.stats?.hardware))
  const broken = cards.filter(({ part }) => verdictOf(part.build) === "fail")
  const needs = broken.length
  const summary = [
    nested ? null : `${active.length} ${active.length === 1 ? "part" : "parts"}`,
    seconds > 0 ? `${printTime(seconds)} to print one of each` : null,
    grams > 0 ? `${Math.round(grams)} g` : null,
    unpriced > 0 && seconds > 0 ? `${unpriced} not sliced yet` : null,
  ].filter(Boolean)
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pt-6 pb-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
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
          {summary.length ? <span className="text-caption text-on-stage-muted">{summary.join(" · ")}</span> : null}
          {needs > 0 ? (
            <span className="text-caption flex items-center gap-1.5 text-ink-soft">
              <span className="size-1.5 rounded-full bg-fail" />
              {needs} {needs === 1 ? "part needs" : "parts need"} a fix{broken.some(({ part }) => makingOf(part)) ? "" : " before printing"}
            </span>
          ) : null}
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-3 empty:hidden">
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
          {sharedSettings && projectId && !needsApproval && <>
            <Button size="md" onClick={() => setSettings(true)}>Shared settings</Button>
            {settings && <SettingsDialog projectId={projectId} close={() => setSettings(false)} />}
          </>}
          {onSettings ? <Button size="md" onClick={onSettings}>Project settings</Button> : null}
          {onPlate && active.length > 0 && !nothingPrints(parts) ? <Button size="md" icon="box" onClick={onPlate}>Print plate</Button> : null}
          {exportProps && projectId && !needsApproval && active.some(p => p.revision_id) ? (
            <>
              <Button size="md" icon="download" onClick={() => setExporting(true)}>Export</Button>
              {exporting && <ProjectExport {...exportProps} id={projectId} folder={folder} parts={active}
                includePieces={all} close={() => setExporting(false)} />}
            </>
          ) : null}
          {onNewPart ? (
            <Button variant="accent" size="md" icon="plus" onClick={onNewPart}>
              New part
            </Button>
          ) : null}
        </div>
      </div>
      {failure ? (
        <p className="text-caption text-fail" role="alert">
          {failure}
        </p>
      ) : null}
      {active.length === 0 && archived.length === 0 ? (
        <p className="text-caption pt-8 text-center text-on-stage-muted">
          Nothing in {folder} yet. {onNewPart ? "Choose New part to get started." : "Ask for a part in the conversation and it appears here."}
        </p>
      ) : (
        <>
          {needsApproval && projectId ? <ApproveBuild projectId={projectId} what={`the parts in ${folder}`} /> : null}
          {active.length > 0 ? (
            <>
              <AssembleHint folder={folder} parts={active} onAsk={onAsk} />
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
                {cards.map(({ part, parent }) => (
                  <PartCard
                    key={part.id}
                    part={partCard(part, {
                      folder: parent ? `In ${spokenName(parent)}` : null,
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
                ))}
              </div>
              {hardware.length > 0 ? <ProjectHardware items={hardware} saved={saved ?? null} onManage={onManageHardware} /> : null}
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
        </>
      )}
      {deleting ? (
        <DeletePartDialog part={deleting} parts={parts} onConfirm={() => remove(deleting)} onCancel={() => setDeleting(null)} />
      ) : null}
    </div>
  )
}

/** What to buy to put one of each part together. */
function ProjectHardware({ items, saved, onManage }: { items: HardwareItem[]; saved: HardwareItem[] | null; onManage?: () => void }) {
  const count = items.reduce((n, item) => n + item.count, 0)
  return (
    <section className="flex max-w-[420px] flex-col rounded-[6px] border border-line bg-surface">
      <h3 className="text-caption flex h-8 items-center gap-2 px-4 text-ink">
        Hardware <span className="text-muted">{count} {count === 1 ? "piece" : "pieces"} for one of each</span>
      </h3>
      <HardwareList items={items} saved={saved} onManage={onManage} />
    </section>
  )
}

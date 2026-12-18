import { useState } from "react"
import { HeaderCell, HeaderStack, Icon, Menu, type MenuItem } from "@nurb/ui"
import type { Part } from "./api"
import { partTree } from "./AssemblyStrip"
import { spokenName } from "./cards"
import DeletePartDialog from "./DeletePartDialog"
import NameField from "./NameField"

/** What a project's tab shows: the whole project, its print plate, or one of its parts. */
export type FolderView = { kind: "overview" } | { kind: "plate" } | { kind: "new" } | { kind: "part"; name: string }

// Inside a project the header's breadcrumb is also how to move about it: the project's
// name goes to its overview, and the second step names what is on screen, with a menu
// of everything else in the project beside it. One place says where you are and takes
// you elsewhere, and it holds thirty parts as well as three.
export default function ProjectNav({
  project,
  parts,
  view,
  onView,
  onRename,
  onArchive,
  onDelete,
  plate,
  onNewPart,
  onSettings,
  added,
  onMenuOpen,
  showProject = true,
}: {
  project: string
  /** Every part in the project; the menu nests each under the assembly that places it. */
  parts: Part[]
  view: FolderView
  onView: (view: FolderView) => void
  /** Renames the part on screen, from the menu's Rename part. */
  onRename?: (name: string) => void
  /** Archives or unarchives the part on screen, from the menu. */
  onArchive?: (archived: boolean) => void
  /** Deletes the part on screen, once the menu's Delete part has been confirmed. */
  onDelete?: () => void
  /** What the print plate last came to, once laid out: "3 plates", or that it does not fit. */
  plate?: { text: string; warn: boolean } | null
  onNewPart?: () => void
  onSettings?: () => void
  /** A part arrived since the menu was last opened: the agent added one. */
  added?: boolean
  onMenuOpen?: () => void
  /** False where the host's own tab already names the project, so only the second step shows. */
  showProject?: boolean
}) {
  const [renaming, setRenaming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const activeParts = parts.filter((p) => !p.archived)
  const current = view.kind === "part" ? parts.find((p) => p.name === view.name) : undefined
  const plateNote = plate ? <span className={plate.warn ? "text-warn" : undefined}>{plate.text}</span> : undefined
  // Clicking the name opens the menu, so what can be done to the part on screen is in
  // it too, above the places to go. The field opens once the menu has closed, or the
  // menu's going would blur it shut.
  const actions: MenuItem[] = [
    ...(current && onRename ? [{ label: "Rename part…", onSelect: () => setTimeout(() => setRenaming(true)) }] : []),
    ...(current && onArchive
      ? [{ label: current.archived ? "Unarchive part" : "Archive part", onSelect: () => onArchive(!current.archived) }]
      : []),
    ...(current && onDelete ? [{ label: "Delete part…", tone: "danger" as const, onSelect: () => setDeleting(true) }] : []),
  ]
  const items: MenuItem[] = [
    ...actions,
    { label: "Overview", icon: "folder", separated: actions.length > 0, checked: view.kind === "overview", onSelect: () => onView({ kind: "overview" }) },
    { label: "Print plate", icon: "box", checked: view.kind === "plate", trailing: plateNote, onSelect: () => onView({ kind: "plate" }) },
    ...(onNewPart ? [{ label: "New part", icon: "plus" as const, separated: true, checked: view.kind === "new", onSelect: onNewPart }] : []),
    ...partTree(activeParts).map(({ part, depth }, i) => ({
      label: spokenName(part),
      depth,
      section: i === 0 ? `${activeParts.length} ${activeParts.length === 1 ? "part" : "parts"}` : undefined,
      separated: !onNewPart && i === 0,
      checked: view.kind === "part" && view.name === part.name,
      onSelect: () => onView({ kind: "part", name: part.name }),
    })),
    ...(current?.archived
      ? [{
          label: spokenName(current),
          section: "Archived",
          checked: true,
          onSelect: () => onView({ kind: "part", name: current.name }),
        }]
      : []),
    ...(onSettings ? [{ label: "Project settings", separated: true, onSelect: onSettings }] : []),
  ]
  const here = view.kind === "overview"
  return (
    <>
      {showProject ? (
        <>
          <HeaderStack
            className="max-sm:hidden!"
            label="PROJECT"
            value={
              <button
                type="button"
                title={here ? undefined : `Back to ${project}`}
                aria-current={here ? "page" : undefined}
                onClick={() => onView({ kind: "overview" })}
                className="chrome -mx-1 flex max-w-[220px] items-center gap-1.5 rounded-[2px] px-1 text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <Icon name="folder" />
                <span className="truncate">{project}</span>
              </button>
            }
          />
          <span aria-hidden="true" className="mono-value self-center text-faint max-sm:hidden">/</span>
        </>
      ) : null}
      {/* The whole step is the menu's button: what is on screen, and everything else. */}
      {renaming && current ? (
        <HeaderStack
          label="PART"
          value={
            <NameField
              name={spokenName(current)}
              onDone={(next) => {
                setRenaming(false)
                if (next) onRename?.(next)
              }}
            />
          }
        />
      ) : (
        <HeaderCell className="p-0!">
          <Menu
            label={`Everything in ${project}`}
            portal
            align="left"
            filter={activeParts.length > 8 ? "Find a part" : undefined}
            menuClassName="w-[260px] max-h-[min(460px,70vh)] overflow-y-auto!"
            className="h-full"
            triggerClassName="h-full rounded-none px-4 max-sm:px-2 hover:bg-raised"
            onOpenChange={(open) => open && onMenuOpen?.()}
            trigger={() => (
              <span className="flex items-center gap-2 text-left">
                <span className="flex flex-col gap-[3px]">
                  <span className="mono-label text-[9px] leading-[10px] text-faint">{view.kind === "part" || view.kind === "new" ? "PART" : "VIEW"}</span>
                  <span className="mono-value flex items-center gap-1 text-ink">
                    <span className="max-sm:max-w-[22vw] max-sm:truncate">{current ? spokenName(current) : view.kind === "new" ? "New part" : view.kind === "plate" ? "Print plate" : "Overview"}</span>
                    {current?.archived ? <span className="text-muted">· Archived</span> : null}
                    {view.kind === "plate" && plateNote ? <span className="text-muted">· {plateNote}</span> : null}
                  </span>
                </span>
                {added ? (
                  <span className="size-1.5 rounded-full bg-accent" title="A part was added" aria-label="A part was added" />
                ) : null}
                <span className="text-muted"><Icon name="chevron-down" /></span>
              </span>
            )}
            items={items}
          />
        </HeaderCell>
      )}
      {deleting && current ? (
        <DeletePartDialog
          part={current}
          parts={parts}
          onConfirm={() => {
            setDeleting(false)
            onDelete?.()
          }}
          onCancel={() => setDeleting(false)}
        />
      ) : null}
    </>
  )
}

import EmptyLibrary from "./EmptyLibrary";
import { libraryIdeas, type LibraryIdeas } from "@nurb/workbench/libraryIdeas";
import { ConnectDialog } from "./Printers";
import Tools from "./Tools";
import { useOwned } from "@nurb/workbench/useOwned";
import { isMac, shortcut } from "./platform";
import WindowControls, { TrafficLights } from "./WindowControls";
import { haveOf, knownOf, reachOf, tickedOf, tickedReach } from "@nurb/workbench/starterPicks";
import { usePrinters } from "@nurb/workbench/printerStatus";
import { answered, NOTHING, saveTools, unsaved } from "@nurb/workbench/toolsDraft";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Ticked } from "./StarterLinkDialog";
import { save as saveDialog } from "@tauri-apps/plugin-dialog";
import { openPath, revealItemInDir } from "@tauri-apps/plugin-opener";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import {
  Button,
  ConfirmDialog,
  cue,
  duration,
  ease,
  EmptyShelf,
  NothingMatches,
  FloatingHeader,
  HeaderCell,
  HeaderDivider,
  Icon,
  IconButton,
  Menu,
  useContextMenu,
  PanelStrip,
  PartCard,
  ProjectCard,
  ProgressBar,
  Stage,
  StageColumn,
  StageWaiting,
  type MenuItem,
  Lockup,
} from "@nurb/ui";
import {
  archivePart,
  deletePart,
  deleteProject,
  exportProject,
  renamePart,
  renameProject,
  type LibraryPart,
  type ProjectSummary,
} from "@nurb/workbench/api";
import {
  activeParts,
  archivedParts,
  folderNamed,
  folders,
  libraryCards,
  matchesSearch,
  titleCase,
  type LibrarySort,
} from "./parts";
import { projectMark, type Mark } from "@nurb/workbench/mine";
import type { OtherProject } from "./others";
import { cardPicture, partCard } from "@nurb/workbench/cards";

const SORTS: Record<LibrarySort, string> = { built: "Last built", name: "Name" };
const SORT_KEY = "nurb.librarySort";

function readSort(): LibrarySort {
  try {
    const saved = localStorage.getItem(SORT_KEY);
    if (saved === "built" || saved === "name") return saved;
  } catch {
    // Storage can be off; the default is the right answer then.
  }
  return "built";
}

// motion's types want a tuple; ease.out is a plain number[].
const OUT = ease.out as [number, number, number, number];
const CHAT_KEY = "nurb-library-chat";

type Removal = { project: ProjectSummary } | { part: LibraryPart };

type Props = {
  /** Another screen is over the library, which stays mounted. */
  hidden: boolean;
  /** Gets the tools ticked here and not saved yet, for a starter a link opens. */
  tickedRef: RefObject<Ticked | null>;
  /** Which designs others can see, by the design's id. */
  marks: Record<string, Mark>;
  /** Opens other people's projects, or one of them. Absent while there is no site with projects. */
  onFind?: (project?: OtherProject) => void;
  /** The library's conversation, handed the way to put its column away and what it says before anybody wrote in it. `seed` goes in its box, ready to send. */
  chat: (onClose: () => void, ideas: LibraryIdeas, onSend: () => void, seed: string | null, onSeed: () => void) => ReactNode;
  projects: ProjectSummary[];
  /** Every part in the library. Everything shows the loose ones and a card per project. */
  allParts: LibraryPart[];
  /** The ids of the parts, and of the projects, whose conversation has a turn running. */
  designing: Set<string>;
  /** The engine has not said yet what there is. */
  loading?: boolean;
  /** Whether the rail is on Archived. */
  showArchived: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  onHome: () => void;
  /** Bumped by Find Parts in the menu bar, which focuses the search. */
  findKey: number;
  updateReady: boolean;
  /** The sheet-28 card, anchored over the rail footer by this screen. */
  updateCard?: ReactNode;
  /** Brings the card back after Later, so the chip is never a dead end. */
  onShowUpdate: () => void;
  importing: "folder" | "file" | null;
  error: string | null;
  onSelectAll: () => void;
  onSelectArchived: () => void;
  /** Opens a part, or with no name a project on its overview. */
  onOpenPart: (projectId: string, name: string | null) => void;
  /** Starts a part, inside the folder when one is named. */
  onNewPart: (folderId?: string) => void;
  /** Opens a starter as a new part of its own, set up for somebody without some of its tools. */
  onStartFrom: (name: string, without: string[]) => Promise<void>;
  /** Makes an empty folder with this name and opens it. */
  onCreateProject: (name: string) => Promise<void>;
  /** Opens the picker that puts this part in a folder. */
  onAddToProject: (part: LibraryPart) => void;
  /** Absent while this computer uses another one's engine, which can't read or write a folder here. Export as folder goes with it. */
  onImportFolder?: () => void;
  onImportFile?: () => void;
  /** The project that went, or null when only a part inside one did. */
  onRemoved: (id: string | null) => void;
  /** The shell moves the part's conversation and its selection to the new name. */
  onPartRenamed: (projectId: string, was: string, name: string) => void;
  /** The project panel: its measurements and shared pieces. */
  onOpenProject: (id: string, name: string) => void;
  /** The library and the open parts, the same cells the workspace header carries. */
  tabs: ReactNode;
  /** Opens Settings on the printers. */
  onPrinters: () => void;
};

export default function Library({
  hidden,
  tickedRef,
  marks,
  onFind,
  chat,
  projects,
  allParts,
  loading = false,
  designing,
  showArchived,
  query,
  onQueryChange,
  onHome,
  findKey,
  updateReady,
  updateCard,
  onShowUpdate,
  importing,
  error,
  onSelectAll,
  onSelectArchived,
  onOpenPart,
  onNewPart,
  onStartFrom,
  onCreateProject,
  onAddToProject,
  onImportFolder,
  onImportFile,
  onRemoved,
  onPartRenamed,
  onOpenProject,
  tabs,
  onPrinters,
}: Props) {
  const [confirm, setConfirm] = useState<Removal | null>(null);
  const context = useContextMenu();
  const [failure, setFailure] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const reduced = useReducedMotion() === true;
  const [chatOpen, setChatOpen] = useState(() => {
    try {
      return localStorage.getItem(CHAT_KEY) !== "closed";
    } catch {
      return true;
    }
  });
  const showChat = (open: boolean) => {
    setChatOpen(open);
    try {
      localStorage.setItem(CHAT_KEY, open ? "open" : "closed");
    } catch {
      // Locked storage only means the column opens again next launch.
    }
  };
  // Enter and Escape both take the input away, and its blur would ask a second time.
  const settled = useRef(false);
  const listRef = useRef<HTMLUListElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  // The screen is unhidden in the same commit, so the input can take focus now.
  useEffect(() => {
    if (!findKey) return;
    searchRef.current?.focus();
    searchRef.current?.select();
  }, [findKey]);

  // The rail names folders only; a part's own container has no name to show.
  const rail = useMemo(() => folders(projects), [projects]);

  // An import that landed is the parts arriving, so it is worth a sound. A
  // refused one already has the engine's sentence on screen.
  const wasImporting = useRef(importing);
  useEffect(() => {
    const landed = wasImporting.current && !importing;
    wasImporting.current = importing;
    if (landed && !error) cue("ready");
  }, [importing, error]);

  const selectProject = (id: string) => onOpenPart(id, null);

  const activeAll = useMemo(() => activeParts(allParts), [allParts]);
  const archivedAll = useMemo(() => archivedParts(allParts), [allParts]);
  const parts = showArchived ? archivedAll : activeAll;

  const bare = !loading && activeAll.length === 0 && archivedAll.length === 0 && rail.length === 0;
  const blank = bare && !showArchived;
  const [owned, setOwned] = useOwned();
  const { printers } = usePrinters();
  const [ticks, setTicks] = useState(NOTHING);
  const [finding, setFinding] = useState(false);
  const printer = Boolean(owned?.has_printer || owned?.printers.length);
  // A printer found from the question doesn't close it. Tools saved somewhere else do, because those are the answer.
  const asking = blank && Boolean(owned) && !owned!.tools.length && (!printer || answered(ticks));
  const ticked = ticks.ticked.length ? tickedOf(ticks, [owned!.printer, ...owned!.common]) : null;
  const have = asking ? ticked : knownOf(owned ?? null);
  tickedRef.current = asking && ticked && answered(ticks) ? { have: ticked, reach: tickedReach(ticks, owned!) } : null;
  const connected = printers.some((one) => one.id && one.status);
  const savingTicks = useRef(false);
  const saveTicks = async () => {
    if (!owned || owned.tools.length || !answered(ticks) || savingTicks.current) return;
    savingTicks.current = true;
    try {
      setOwned(await saveTools(ticks, owned));
      setTicks(NOTHING);
    } catch (e) {
      throw new Error(unsaved(e));
    } finally {
      savingTicks.current = false;
    }
  };
  // Somebody who starts a part without Done has still said what they have, however it started. A chat reads the
  // tools as it begins, so those are saved with the message.
  const keepTicks = () => void saveTicks().catch(() => {});
  useEffect(() => { if (hidden || !bare) keepTicks(); }, [hidden, bare]);
  const chatColumn = useRef<HTMLDivElement>(null);
  const describe = () => {
    showChat(true);
    requestAnimationFrame(() => chatColumn.current?.querySelector("textarea")?.focus());
  };

  // A search that found nothing, on its way to the chat's box.
  const [seed, setSeed] = useState<string | null>(null);
  const seeded = useCallback(() => setSeed(null), []);
  const ask = (word: string) => {
    showChat(true);
    setSeed(word);
  };

  const [sort, setSort] = useState<LibrarySort>(readSort);
  const chooseSort = (next: LibrarySort) => {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {
      // Remembered for this session only.
    }
  };

  // How many parts each assembly's card stands for, nested ones included.
  const inside = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of activeAll) {
      if (!p.assembly) continue;
      const key = `${p.project_id}/${p.assembly}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [activeAll]);

  // A search also finds parts inside projects and assemblies.
  const grouped = !showArchived && !query.trim();
  const shown = useMemo(() => {
    // A part inside an assembly lives in the assembly's card, but a search still finds it.
    const found = query.trim()
      ? parts.filter((p) => matchesSearch(p, query))
      : showArchived
        ? parts
        : parts.filter((p) => !p.assembly);
    return libraryCards(found, grouped ? rail : null, activeAll, sort);
  }, [parts, activeAll, rail, grouped, query, sort, showArchived]);
  const projectCount = shown.filter((item) => item.kind === "project").length;
  const partCount = shown.length - projectCount;

  // One tab stop for the whole list; the arrows walk it from there.
  const move = (from: HTMLElement, delta: number) => {
    const rows = Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-row]") ?? []);
    rows[rows.indexOf(from) + delta]?.focus();
  };

  // The database is the project; files are something you take out of it. The save
  // panel names the new folder, the engine writes the 0.x layout there, and Finder
  // shows the result.
  const exportFolder = async (summary: ProjectSummary) => {
    try {
      const target = await saveDialog({ title: "Export as folder", defaultPath: summary.name, canCreateDirectories: true });
      if (!target) return;
      const written = await exportProject(summary.id, target);
      await revealItemInDir(written.directory).catch(() => openPath(written.directory));
    } catch (e) {
      setFailure(e instanceof Error ? e.message : String(e));
    }
  };

  const [renamingPart, setRenamingPart] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const endPartRename = (part: LibraryPart, name: string | null) => {
    setRenamingPart(null);
    if (!name) return;
    renamePart(part.id, name)
      .then((renamed) => onPartRenamed(part.project_id, renamed.was, renamed.name))
      .catch((e) => setFailure(e instanceof Error ? e.message : String(e)));
  };

  // A new folder is named where it will be listed, in the same field a rename uses.
  const [creating, setCreating] = useState(false);
  const startCreate = () => {
    settled.current = false;
    setRenaming(null);
    setDraft("");
    setCreating(true);
  };
  // Only Enter makes the folder: a click elsewhere or a switch to another app drops a
  // half-typed name instead of creating it. A name the rail already has opens that folder.
  const endCreate = (save: boolean) => {
    if (settled.current) return;
    settled.current = true;
    setCreating(false);
    const name = draft.trim();
    if (!save || !name) return;
    const existing = folderNamed(projects, name);
    if (existing) selectProject(existing.id);
    else onCreateProject(name).catch((e) => setFailure(e instanceof Error ? e.message : String(e)));
  };

  const startRename = (summary: ProjectSummary) => {
    settled.current = false;
    setCreating(false);
    setDraft(summary.name);
    setRenaming(summary.id);
  };

  // The list redraws itself from the live project event, so nothing is set here.
  const endRename = (summary: ProjectSummary, save: boolean) => {
    if (settled.current) return;
    settled.current = true;
    const name = draft.trim();
    setRenaming(null);
    if (!save || !name || name === summary.name) return;
    renameProject(summary.id, name).catch((e) => {
      setFailure(e instanceof Error ? e.message : String(e));
    });
  };

  const projectMenu = (summary: ProjectSummary): MenuItem[] => [
    { label: "New part in this project", onSelect: () => onNewPart(summary.id) },
    { label: "Project settings", onSelect: () => onOpenProject(summary.id, summary.name) },
    { label: "Rename", onSelect: () => startRename(summary) },
    ...(onImportFolder ? [{ label: "Export as folder…", onSelect: () => void exportFolder(summary) }] : []),
    { label: "Remove from library", tone: "danger", separated: true, onSelect: () => setConfirm({ project: summary }) },
  ];

  const toggleArchive = async (part: LibraryPart) => {
    setFailure(null);
    try {
      await archivePart(part.id, !part.archived);
    } catch (e) {
      setFailure(e instanceof Error ? e.message : String(e));
    }
  };

  // A part in a folder can move to another one; a loose part joins its first.
  const partMenu = (part: LibraryPart): MenuItem[] => [
    { label: "Rename", onSelect: () => setRenamingPart(part.id) },
    {
      label: part.folder ? "Move to another project" : "Add to project",
      onSelect: () => onAddToProject(part),
    },
    { label: part.archived ? "Unarchive" : "Archive", onSelect: () => void toggleArchive(part) },
    { label: "Delete part", tone: "danger", separated: true, onSelect: () => setConfirm({ part }) },
  ];

  // A part alone in its container takes the container with it, so the engine's
  // answer says whether a project went too.
  const remove = async (removal: Removal) => {
    setConfirm(null);
    try {
      if ("project" in removal) {
        await deleteProject(removal.project.id);
        onRemoved(removal.project.id);
      } else {
        const gone = await deletePart(removal.part.id);
        onRemoved(gone.project_deleted ? gone.project_id : null);
      }
    } catch (e) {
      setFailure(e instanceof Error ? e.message : String(e));
    }
  };

  // Everything that can come in, once for the header's menu and once for a right-click.
  const imports = [
    ...(onImportFile ? [{ label: "STEP file", icon: "file" as const, title: `Import STEP file (${isMac ? "⇧⌘O" : "Ctrl+Shift+O"})`, inContext: "Import STEP file…", onSelect: onImportFile }] : []),
    ...(onImportFolder ? [{ label: "Folder", icon: "folder" as const, title: `Import folder (${shortcut("O")})`, inContext: "Import folder…", onSelect: onImportFolder }] : []),
  ];

  const header = (
    <FloatingHeader
      dragRegion
      start={
        <>
          <TrafficLights />
          <HeaderCell>
            <Lockup onNavigate={onHome} />
          </HeaderCell>
          <HeaderDivider />
          {tabs}
        </>
      }
      end={
        // The tabs scroll, so they are what gives way in a narrow window.
        <div className="flex h-full shrink-0 items-center">
          <div className="flex h-full items-center gap-2 px-3">
          <label className="flex h-9 w-[200px] items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5 focus-within:border-panel-edge">
            <Icon name="search" className="shrink-0 text-faint" />
            <input
              ref={searchRef}
              type="search"
              aria-label="Search parts"
              title={`Search parts (${shortcut("F")})`}
              placeholder="Search parts"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              className="text-label min-w-0 flex-1 bg-transparent text-ink placeholder:text-faint focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
          </label>
          {chatOpen ? null : (
            <Button variant="outline" size="md" icon="chat" onClick={() => showChat(true)}>
              Chat
            </Button>
          )}
          {imports.length > 0 ? (
            <Menu
              label={importing ? "Importing…" : "Import"}
              disabled={Boolean(importing)}
              gap={4}
              triggerClassName="btn-label h-9 shrink-0 gap-2 border border-line bg-ground pr-2.5 pl-3 text-ink-soft hover:border-panel-edge hover:text-ink aria-expanded:border-panel-edge aria-expanded:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              trigger={() => (
                <>
                  {importing ? "Importing…" : "Import"}
                  <Icon name="chevron-down" />
                </>
              )}
              items={imports}
            />
          ) : null}
          <Button
            variant="accent"
            size="md"
            icon="plus"
            onClick={() => onNewPart()}
            title={`New part (${shortcut("N")})`}
            className="max-w-[260px]"
          >
            <span className="min-w-0 truncate">New part</span>
          </Button>
          </div>
          <WindowControls />
        </div>
      }
    />
  );

  const note = error ?? failure;

  return (
    <Stage className="relative" header={header} dragRegion>
      <aside className="panel flex w-[220px] shrink-0 flex-col overflow-hidden">
        <div className="shrink-0 p-1.5">
          <button
            type="button"
            aria-pressed={!showArchived}
            onClick={onSelectAll}
            className={clsx(
              "flex h-[30px] w-full cursor-default items-center gap-2 rounded-[3px] px-2.5",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              !showArchived ? "bg-raised" : "hover:bg-raised/60",
            )}
          >
            <span className="text-label min-w-0 flex-1 truncate text-left text-ink">
              Everything
            </span>
            <span className="text-caption shrink-0 text-muted">{loading ? null : activeAll.length}</span>
          </button>
          {archivedAll.length > 0 || showArchived ? (
            <button
              type="button"
              aria-pressed={showArchived}
              onClick={onSelectArchived}
              className={clsx(
                "mt-0.5 flex h-[30px] w-full cursor-default items-center gap-2 rounded-[3px] px-2.5",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                showArchived ? "bg-raised" : "hover:bg-raised/60",
              )}
            >
              <span className="text-label min-w-0 flex-1 truncate text-left text-ink">
                Archived
              </span>
              <span className="text-caption shrink-0 text-muted">{archivedAll.length}</span>
            </button>
          ) : null}
        </div>
        {/* Projects are rare, so the rail only names them once one exists. The empty list stays to hold the settings strip at the bottom. */}
        {rail.length > 0 || creating ? <PanelStrip label="Projects" inset={14} /> : null}
        {/* The new-project row trails the list, so a new folder is named where it will appear. */}
        <div data-rail-list className="min-h-0 flex-1 overflow-y-auto p-1.5">
          <ul ref={listRef} role="tree" aria-label="Projects">
            {rail.map((summary, index) => {
              return (
                <li key={summary.id} role="treeitem">
                  <div
                    data-row
                    role="button"
                    tabIndex={index === 0 ? 0 : -1}
                    onClick={() => selectProject(summary.id)}
                    onContextMenu={(e) => context.open(e, renaming === summary.id ? undefined : projectMenu(summary))}
                    onKeyDown={(e) => {
                      // The actions menu is a button inside this row. Its own keys
                      // are its own, or Enter would select the project instead of
                      // opening the menu.
                      if (e.target !== e.currentTarget) return;
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        move(e.currentTarget, 1);
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        move(e.currentTarget, -1);
                      } else if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectProject(summary.id);
                      }
                    }}
                    className="group flex h-[30px] cursor-default items-center gap-2 rounded-[3px] px-2.5 hover:bg-raised/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                  >
                    {renaming === summary.id ? (
                      <input
                        autoFocus
                        aria-label={`Rename ${summary.name}`}
                        maxLength={100}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onBlur={() => endRename(summary, true)}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === "Enter") endRename(summary, true);
                          else if (e.key === "Escape") endRename(summary, false);
                        }}
                        className="text-label h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-ink focus:outline-none"
                      />
                    ) : (
                      <span className="text-label min-w-0 flex-1 truncate text-ink">
                        {summary.name}
                      </span>
                    )}
                    {/* The count gives way to the row's actions, so no column sits empty at rest. An open menu keeps them, or its trigger would vanish under it. */}
                    <span className="text-caption shrink-0 text-muted group-hover:hidden group-focus-within:hidden group-has-[[aria-expanded=true]]:hidden">
                      {summary.parts}
                    </span>
                    <span className="-mr-1 hidden shrink-0 items-center group-hover:flex group-focus-within:flex group-has-[[aria-expanded=true]]:flex">
                      <IconButton
                        icon="plus"
                        label={`New part in ${summary.name}`}
                        className="size-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNewPart(summary.id);
                        }}
                      />
                      <Menu
                        label={`Actions for ${summary.name}`}
                        items={projectMenu(summary)}
                      />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
          {creating ? (
            <div className="flex h-[30px] items-center gap-2 rounded-[3px] bg-raised px-2.5">
              <input
                autoFocus
                aria-label="New project name"
                placeholder="Project name"
                maxLength={100}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => endCreate(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") endCreate(true);
                  else if (e.key === "Escape") endCreate(false);
                }}
                className="text-label h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-ink placeholder:text-faint focus:outline-none"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={startCreate}
              title="Make a project to keep parts together"
              className={clsx(
                "flex h-[30px] w-full cursor-default items-center gap-2 rounded-[3px] px-2.5 text-muted",
                "hover:bg-raised/60 hover:text-ink",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              )}
            >
              <Icon name="plus" className="shrink-0" />
              <span className="text-label min-w-0 flex-1 truncate text-left">New project</span>
            </button>
          )}
        </div>
        {note ? (
          <div className="text-caption shrink-0 px-4 pb-2 text-fail" role="alert">
            {note}
          </div>
        ) : null}
        {loading || asking || (blank && owned === undefined) ? null : <Tools onPrinters={onPrinters} />}
        {updateReady ? (
          <div className="flex h-10 shrink-0 items-center border-t border-line-soft px-4">
            <button
              type="button"
              onClick={onShowUpdate}
              className="text-label chrome rounded-[2px] bg-accent-wash px-1.5 py-0.5 text-accent-ink"
            >
              Update ready
            </button>
          </div>
        ) : null}
      </aside>

      {/* The column runs into the stage's bottom and right gutters: the grid scrolls off
       * the window's own edge rather than stopping on a line in the air, and the
       * scrollbar sits in the right gutter instead of over the cards. Children put the
       * right gutter back with pr-4. */}
      {context.menu}
      {/* A right-click on the shelf itself, between the cards, offers what its buttons do. */}
      <StageColumn
        className={chatOpen && !blank ? "-mb-4" : "-mr-4 -mb-4"}
        onContextMenu={(e) =>
          context.open(e, [
            { label: "New part", onSelect: () => onNewPart() },
            { label: "New project", onSelect: startCreate },
            ...imports.map(({ onSelect, inContext }) => ({ label: inContext, disabled: Boolean(importing), onSelect })),
          ])
        }
      >
        {importing ? (
          <div className="shrink-0 pr-4 pb-3">
            <ProgressBar value={null} label={importing === "file" ? "Importing STEP file" : "Importing folder"} pendingLabel={importing === "file" ? "Reading the shape" : "Reading the parts"} />
          </div>
        ) : null}
        {loading ? (
          <StageWaiting title="Opening your library" doing="Getting your parts" />
        ) : showArchived && parts.length === 0 ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pr-4 pb-4">
            <EmptyShelf
              title="Nothing archived"
              caption="Archive a part from its menu to hide it without deleting it."
              primary={{ label: "Everything", onClick: onSelectAll }}
            />
          </div>
        ) : blank ? (
          owned === undefined ? null : (
            <EmptyLibrary
              question={asking ? { owned: owned!, printers, draft: ticks, setDraft: setTicks, onDone: saveTicks, onFind: () => setFinding(true), onManage: onPrinters } : undefined}
              have={have}
              reach={!owned ? {} : asking ? tickedReach(ticks, owned) : reachOf(owned)}
              onPick={({ starter, without }) => onStartFrom(starter.name, without)}
              onDescribe={describe}
              hidden={hidden}
              onFind={onFind}
            />
          )
        ) : !showArchived && parts.length === 0 && rail.length === 0 ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pr-4 pb-4">
            <EmptyShelf caption="All of your parts are archived." secondary={{ label: `Archived (${archivedAll.length})`, onClick: onSelectArchived }} />
          </div>
        ) : (
          <>
            {showArchived ? (
              <div className="flex shrink-0 items-center gap-3 pr-4 pb-1">
                <h1 className="min-w-0 truncate text-[20px] leading-7 font-semibold tracking-[-0.01em] text-ink">Archived</h1>
              </div>
            ) : null}
            <div className="chrome flex h-[30px] shrink-0 items-center justify-between pr-4">
              <span className="text-caption text-on-stage-muted">
                {showArchived
                  ? `${shown.length} archived ${shown.length === 1 ? "part" : "parts"}`
                  : grouped && projectCount
                    ? `${projectCount} ${projectCount === 1 ? "project" : "projects"}` +
                      (partCount ? ` · ${partCount} ${partCount === 1 ? "part on its own" : "parts on their own"}` : "")
                    : `${shown.length} ${shown.length === 1 ? "part" : "parts"}`}
              </span>
              <Menu
                label="Sort parts"
                triggerClassName="h-6 rounded-control px-1.5"
                trigger={() => (
                  <span className="text-caption flex items-center gap-1 text-on-stage-muted transition-colors hover:text-ink">
                    Sort · {SORTS[sort]}
                    <Icon name="chevron-down" />
                  </span>
                )}
                items={(Object.keys(SORTS) as LibrarySort[]).map((key) => ({
                  label: SORTS[key],
                  checked: key === sort,
                  onSelect: () => chooseSort(key),
                }))}
              />
            </div>
            {/* The last row stops on the gutter, level with the sidebar's foot. */}
            <div
              onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
              // Scrolled, the cards fade out under the count instead of being cut on a line.
              className={clsx(
                "@container min-h-0 flex-1 overflow-y-auto pt-1 pr-4 pb-4",
                scrolled && "[mask-image:linear-gradient(to_bottom,transparent,black_20px)]",
              )}
            >
              {shown.length === 0 ? (
                <NothingMatches query={query} onAsk={ask} />
              ) : (
                <div className="grid grid-cols-2 gap-4 @min-[640px]:grid-cols-3 @min-[1000px]:grid-cols-4">
                  {/* A deleted card leaves a hole its neighbours close, so the grid
                      is the same grid before and after rather than a new one. */}
                  <AnimatePresence initial={false}>
                    {shown.map((item) => (
                      <motion.div
                        key={item.kind === "part" ? item.part.id : item.summary.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduced ? 0 : duration.settle, ease: OUT }}
                      >
                        {item.kind === "project" ? (
                          <ProjectCard
                            project={{
                              id: item.summary.id,
                              name: item.summary.name,
                              parts: item.summary.parts,
                              builtAt: item.build?.finished_at,
                              pictures: item.held.map(cardPicture),
                              designing: designing.has(item.summary.id),
                              mark: projectMark(activeAll.filter((part) => part.project_id === item.summary.id), marks),
                            }}
                            menu={projectMenu(item.summary)}
                            onOpen={() => onOpenPart(item.summary.id, null)}
                          />
                        ) : (
                          <PartCard
                            part={partCard(item.part, {
                              folder: item.part.folder ? item.part.project_name : null,
                              designing: designing.has(item.part.id),
                              mark: marks[item.part.id],
                              pieces: showArchived ? undefined : inside.get(`${item.part.project_id}/${item.part.name}`),
                            })}
                            menu={partMenu(item.part)}
                            renaming={renamingPart === item.part.id}
                            onRename={(name) => endPartRename(item.part, name)}
                            onOpen={() => onOpenPart(item.part.project_id, item.part.name)}
                          />
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </>
        )}
      </StageColumn>
      {/* Hidden rather than unmounted: a turn that is making a part still opens it. */}
      <div ref={chatColumn} className={chatOpen ? "flex" : "hidden"} onContextMenu={(event) => event.stopPropagation()}>
        {chat(() => showChat(false), libraryIdeas({ have: asking || !owned ? have : haveOf(owned), saved: !asking, printers: printers.length, connected }), keepTicks, seed, seeded)}
      </div>
      {finding ? <ConnectDialog printers={printers.filter((p) => p.id && p.status !== undefined)} close={() => setFinding(false)} /> : null}

      {updateCard}

      {confirm && "project" in confirm ? (
        <ConfirmDialog
          title={`Remove ${confirm.project.name}?`}
          confirmLabel="Remove"
          hold
          onConfirm={() => void remove(confirm)}
          onCancel={() => setConfirm(null)}
        >
          Its parts go with it. The folder on your computer stays where it is.
        </ConfirmDialog>
      ) : null}
      {confirm && "part" in confirm ? (
        <ConfirmDialog
          title={`Delete ${confirm.part.title ?? titleCase(confirm.part.name)}?`}
          confirmLabel="Delete"
          hold
          onConfirm={() => void remove(confirm)}
          onCancel={() => setConfirm(null)}
        >
          Every revision goes with it. There is no undo.
        </ConfirmDialog>
      ) : null}
    </Stage>
  );
}

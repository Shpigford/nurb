import clsx from "clsx"
import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type RefObject } from "react"
import { Icon, Menu, useIsDark, type MenuItem } from "@nurb/ui"
import { absolute, nothingPrints, type Part } from "./api"
import { spokenName } from "./cards"
import DeletePartDialog from "./DeletePartDialog"
import NameField from "./NameField"
import { partTree, placeOf } from "./partTree"

/** What a project's tab shows: the whole project, its print plate, or one of its parts. */
export type FolderView = { kind: "overview" } | { kind: "plate" } | { kind: "new" } | { kind: "part"; name: string }

/** What the strip can do, read when it is used, so the page redrawing does not redraw every tile. */
export interface StripActions {
  view: (view: FolderView) => void
  rename: (part: Part, name: string) => void
  archive: (part: Part, archived: boolean) => void
  remove: (part: Part) => void
  /** Left out where the page has no other projects to move a part to. */
  move?: (part: Part) => void
  newPart?: () => void
  /** The list was opened, so a part that was added has been seen. */
  seen: () => void
}

/** Which ends have more parts past them. */
type More = { left: boolean; right: boolean }

/**
 * How to move about inside a project, at the top of the stage: everything in it behind
 * All parts, which never moves, then the assemblies the open part is inside, then the
 * parts beside it. Each step of the path is a click back up. What can be done to the
 * open part is on its own tile, away from the places to go.
 */
function ProjectStrip({ project, parts, view, plate, added, actions }: {
  project: string
  /** Every part in the project, the archived ones included. */
  parts: Part[]
  view: FolderView
  /** What the print plate last came to, once laid out: "3 plates", or that it does not fit. */
  plate?: { text: string; warn: boolean } | null
  /** A part arrived since All parts was last opened: the agent added one. */
  added?: boolean
  actions: RefObject<StripActions>
}) {
  const dark = useIsDark()
  const strip = useRef<HTMLElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState<More>({ left: false, right: false })
  const [renaming, setRenaming] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const active = useMemo(() => parts.filter((p) => !p.archived), [parts])
  const tree = useMemo(() => partTree(active), [active])
  const prints = !nothingPrints(parts)
  const open = view.kind === "part" ? parts.find((p) => p.name === view.name) ?? null : null
  // An archived part is in none of the project's lists, so it stands by itself.
  const { path, beside } = useMemo(
    () => (open?.archived ? { path: [], beside: [open] } : placeOf(open, tree)),
    [open, tree]
  )

  const measure = () => {
    const el = row.current
    if (!el) return
    const left = el.scrollLeft > 1
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setMore((was) => (was.left === left && was.right === right ? was : { left, right }))
  }
  const here = open?.id ?? view.kind
  // Set by a pick made in the strip, whose tile may be drawn somewhere else once it is open.
  const follow = useRef(false)
  useEffect(() => {
    const showOpen = () => {
      const tile = strip.current?.querySelector<HTMLElement>("[aria-current]")
      // With what can be done to it, which stands at its end.
      const whole = tile?.closest("[data-open]") ?? tile
      whole?.scrollIntoView?.({ inline: "nearest", block: "nearest" })
      measure()
      return tile
    }
    const tile = showOpen()
    if (follow.current) tile?.focus({ preventScroll: true })
    follow.current = false
    const el = row.current
    if (!el || typeof ResizeObserver === "undefined") return
    // The chat folds and the window resizes, and the open tile stays in sight.
    const observer = new ResizeObserver(showOpen)
    observer.observe(el)
    return () => observer.disconnect()
  }, [here, beside.length, renaming])

  const go = useCallback(
    (to: FolderView) => {
      follow.current = true
      actions.current.view(to)
    },
    [actions]
  )
  const openPart = useCallback((name: string) => go({ kind: "part", name }), [go])

  // One stop for Tab however many parts there are; the arrows move along them.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || !(event.target instanceof Element) || !event.target.matches("[data-tile]")) return
    const tiles = Array.from(strip.current?.querySelectorAll<HTMLElement>("[data-tile]") ?? [])
    const at = tiles.indexOf(event.target as HTMLElement)
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: tiles.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    const next = tiles[Math.max(0, Math.min(to, tiles.length - 1))]
    next.focus({ preventScroll: true })
    next.scrollIntoView?.({ inline: "nearest", block: "nearest" })
  }

  const plateNote = plate ? <span className={plate.warn ? "text-warn" : "text-muted"}>{plate.text}</span> : undefined
  const places: MenuItem[] = [
    { label: "Overview", icon: "folder", checked: view.kind === "overview", onSelect: () => go({ kind: "overview" }) },
    ...(prints ? [{ label: "Print plate", icon: "box" as const, checked: view.kind === "plate", trailing: plateNote, onSelect: () => go({ kind: "plate" }) }] : []),
    ...tree.map(({ part, depth }, i) => ({
      label: spokenName(part),
      depth,
      separated: i === 0,
      checked: part.id === open?.id,
      onSelect: () => openPart(part.name),
    })),
    ...(open?.archived ? [{ label: spokenName(open), section: "Archived", checked: true, onSelect: () => openPart(open.name) }] : []),
  ]
  const { newPart, move } = actions.current

  const tile = (part: Part) => {
    const on = part.id === open?.id
    const name = spokenName(part)
    if (on && renaming === part.id) {
      return (
        <span key={part.id} aria-current="page" className="flex h-9 shrink-0 scroll-mx-10 items-center rounded-[5px] bg-raised px-3">
          <NameField
            name={name}
            onDone={(next) => {
              setRenaming(null)
              if (next) actions.current.rename(part, next)
            }}
          />
        </span>
      )
    }
    const button = <PartTile key={part.id} name={part.name} label={name} archived={!!part.archived} thumbnail={part.build?.thumbnail_url ?? null} dark={dark} on={on} onOpen={openPart} />
    if (!on) return button
    return (
      <span key={part.id} data-open className="flex min-w-0 shrink-0 scroll-mx-10 items-center rounded-[5px] bg-raised pr-1.5">
        {button}
        <Menu
          label={`More for ${name}`}
          align="left"
          gap={12}
          triggerClassName="size-[22px] rounded-[3px] text-ink-soft hover:bg-line hover:text-ink aria-expanded:bg-line aria-expanded:text-ink"
          trigger={() => <Icon name="dots" />}
          items={[
            // The field opens once the menu has closed, or the menu's going would blur it shut.
            { label: "Rename…", onSelect: () => setTimeout(() => setRenaming(part.id)) },
            ...(move ? [{ label: "Move to another project…", onSelect: () => actions.current.move?.(part) }] : []),
            { label: part.archived ? "Unarchive" : "Archive", onSelect: () => actions.current.archive(part, !part.archived) },
            { label: "Delete…", tone: "danger", separated: true, onSelect: () => setDeleting(part.id) },
          ]}
        />
      </span>
    )
  }
  const going = open && deleting === open.id ? open : null

  return (
    <nav ref={strip} aria-label={`Parts in ${project}`} className="panel chrome flex h-11 max-w-full shrink-0 items-center gap-0.5 self-start px-1">
      <Menu
        label={`All parts in ${project}${added ? ", a part was added" : ""}`}
        align="left"
        gap={8}
        filter={active.length > 8 ? "Find a part" : undefined}
        menuClassName="w-[260px] max-h-[min(460px,70vh)]"
        className="shrink-0"
        triggerClassName="h-9 rounded-[5px] px-2.5 text-ink-soft hover:bg-raised aria-expanded:bg-raised aria-expanded:text-ink"
        onOpenChange={(is) => is && actions.current.seen()}
        trigger={() => (
          <span className="text-label flex items-center gap-2 whitespace-nowrap">
            <Icon name="grid" />
            All parts
            <span className="font-normal text-faint tabular-nums">{active.length}</span>
            {added ? <span className="size-1.5 rounded-full bg-accent" title="A part was added" aria-label="A part was added" /> : null}
            <Icon name="chevron-down" className="text-muted" />
          </span>
        )}
        items={places}
        pinned={newPart ? [{ label: "New part", icon: "plus", onSelect: () => actions.current.newPart?.() }] : undefined}
      />
      <Rule />
      <div role="toolbar" aria-label={path.length ? `Pieces of ${spokenName(path.at(-1)!)}` : `Parts of ${project}`} onKeyDown={onKeyDown} className="flex min-w-0 items-center gap-0.5 [scrollbar-width:none] max-md:overflow-x-auto">
        {path.length ? (
          // The way up gives its room last, and then shortens its names.
          <div className="flex min-w-0 shrink items-center gap-0.5">
            {path.map((part, i) => (
              <Fragment key={part.id}>
                {tile(part)}
                {i < path.length - 1 || beside.length ? <Icon name="chevron-right" className="mx-[3px] text-faint" /> : null}
              </Fragment>
            ))}
          </div>
        ) : open?.archived ? null : (
          <>
            {prints ? (
              <TileButton on={view.kind === "plate"} className="px-2.5" onClick={() => go({ kind: "plate" })}>
                <Icon name="box" className={view.kind === "plate" ? "text-ink" : "text-ink-soft"} />
                Print plate
                {plateNote && view.kind === "plate" ? <span className="font-normal">{plateNote}</span> : null}
              </TileButton>
            ) : null}
            {view.kind === "new" ? (
              <TileButton on className="px-2.5" onClick={() => {}}>
                <Icon name="plus" />
                New part
              </TileButton>
            ) : null}
            {beside.length && (prints || view.kind === "new") ? <Rule /> : null}
          </>
        )}
        <div
          ref={row}
          onScroll={measure}
          // A mouse wheel only scrolls vertically, so it moves the row sideways here.
          onWheel={(e) => {
            if (row.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) row.current.scrollLeft += e.deltaY
          }}
          style={{
            // Faded where there is more, so no scrollbar draws over the tiles.
            maskImage: more.left || more.right
              ? `linear-gradient(to right, ${more.left ? "transparent" : "black"}, black 32px, black calc(100% - 32px), ${more.right ? "transparent" : "black"})`
              : undefined,
          }}
          className={clsx(
            "flex shrink-[1000] items-stretch gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            beside.length > 1 ? "min-w-[150px]" : beside.length ? "min-w-[72px]" : "min-w-0"
          )}
        >
          {beside.map(tile)}
        </div>
      </div>
      {going ? (
        <DeletePartDialog
          part={going}
          parts={parts}
          onConfirm={() => {
            setDeleting(null)
            actions.current.remove(going)
          }}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </nav>
  )
}

export default memo(ProjectStrip)

const Rule = () => <span aria-hidden="true" className="h-7 w-px shrink-0 bg-line" />

function TileButton({ on, className, children, ...rest }: { on: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      data-tile
      aria-current={on ? "page" : undefined}
      tabIndex={on ? 0 : -1}
      // The margin keeps a tile scrolled into sight clear of the fade.
      className={clsx(
        "text-label flex h-9 min-w-0 shrink-0 scroll-mx-10 items-center gap-2 rounded-[5px] text-left whitespace-nowrap transition-colors",
        "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent",
        on ? "bg-raised font-semibold text-ink" : "text-ink-soft hover:bg-raised",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

const PartTile = memo(function PartTile({ name, label, archived, thumbnail, dark, on, onOpen }: {
  name: string
  label: string
  archived: boolean
  thumbnail: string | null
  dark: boolean
  on: boolean
  onOpen: (name: string) => void
}) {
  const url = thumbnail && absolute(thumbnail)
  return (
    <TileButton on={on} className={clsx("pl-1", on ? "pr-1.5" : "pr-2.5")} title={label.length > 24 ? label : undefined} onClick={() => onOpen(name)}>
      <span className="flex h-[27px] w-9 shrink-0 items-center justify-center">
        {/* Only the pictures near the strip's window are fetched and held. */}
        {url ? <img src={dark ? `${url}&theme=dark` : url} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-contain" /> : null}
      </span>
      <span className="max-w-[200px] min-w-0 truncate">{label}</span>
      {archived ? <span className="font-normal text-muted">Archived</span> : null}
    </TileButton>
  )
})

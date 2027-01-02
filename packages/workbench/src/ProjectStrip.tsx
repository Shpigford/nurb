import clsx from "clsx"
import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from "react"
import { ConfirmDialog, Icon, Menu, sizeName, useIsDark, type MenuItem } from "@nurb/ui"
import { absolute, nothingPrints, type Part } from "./api"
import { spokenName } from "./cards"
import DeletePartDialog from "./DeletePartDialog"
import NameField from "./NameField"
import { partTree, placeOf } from "./partTree"
import { pictureOf, takenName } from "./savedSizes"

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
  /** Show a part at one of its saved sizes, or with null at its own. */
  size: (part: Part, name: string | null) => void
  /** Save what the open part is at now under a name, and stay on it. */
  makeSize: (part: Part, name: string) => Promise<unknown>
  renameSize: (part: Part, name: string, to: string) => void
  removeSize: (part: Part, name: string) => void
}

/** Which ends have more parts past them. */
type More = { left: boolean; right: boolean }

/**
 * How to move about inside a project, at the top of the stage: everything in it behind
 * All parts, which never moves, then the assemblies the open part is inside, then the
 * parts beside it. Each step of the path is a click back up. What can be done to the
 * open part is on its own tile, away from the places to go.
 */
function ProjectStrip({ project, system, parts, view, size = null, lit, lone, plate, added, actions }: {
  project: string
  system?: boolean
  /** Every part in the project, the archived ones included. */
  parts: Part[]
  view: FolderView
  /** The saved size the open part is on, or null for its own. */
  size?: string | null
  /** Parts to pick out for a moment, because a sentence somebody points at is about them. */
  lit?: string[]
  /** The part is all there is, so the strip holds only its sizes: alone in a project, or in none. */
  lone?: "project" | "part"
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
  // A part by its id, or one of its saved sizes.
  const [renaming, setRenaming] = useState<string | { size: string } | null>(null)
  const [deleting, setDeleting] = useState<string | { size: string } | null>(null)
  // Another size of the open part: being named, then on its way into the part.
  const [making, setMaking] = useState<{ part: string; name: string | null } | null>(null)
  const active = useMemo(() => parts.filter((p) => !p.archived), [parts])
  const tree = useMemo(() => partTree(active), [active])
  const prints = !nothingPrints(parts)
  const open = view.kind === "part" ? parts.find((p) => p.name === view.name) ?? null : null
  // An archived part is in none of the project's lists, so it stands by itself.
  const { path, beside } = useMemo(
    () => (open?.archived ? { path: [], beside: [open] } : placeOf(open, tree)),
    [open, tree]
  )

  // The open part and its sizes need more room than there is, so what stands before them says less.
  const [tight, setTight] = useState(false)
  useEffect(() => setTight(false), [open?.id])

  const measure = () => {
    const el = row.current
    if (!el) return
    // The open part and its menu are never faded.
    const [at, own] = [el, el.querySelector("[data-open]")].map((it) => it?.getBoundingClientRect())
    const covers = (from: number, to: number) => !!own && own.left < to && own.right > from
    const left = el.scrollLeft > 1 && !covers(at!.left, at!.left + FADE)
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1 && !covers(at!.right - FADE, at!.right)
    setMore((was) => (was.left === left && was.right === right ? was : { left, right }))
  }
  const here = `${open?.id ?? view.kind}/${size ?? ""}`
  // Set by a pick made in the strip, whose tile may be drawn somewhere else once it is open.
  const follow = useRef(false)
  useEffect(() => {
    const showOpen = () => {
      const tile = strip.current?.querySelector<HTMLElement>("[aria-current]")
      // With what can be done to it, which stands at its end.
      const whole = tile?.closest<HTMLElement>("[data-open]") ?? tile
      whole?.scrollIntoView?.({ inline: "nearest", block: "nearest" })
      // Without room for the fade beside it, its menu still is in sight.
      if (row.current?.contains(whole ?? null)) row.current.scrollLeft += Math.max(0, whole!.getBoundingClientRect().right - row.current.getBoundingClientRect().right)
      // Once is enough for this part: with the room that gives they may fit, and it would go back and forth.
      if (row.current && whole && showTogether(row.current, whole)) setTight(true)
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
  }, [here, beside.length, renaming, making, tight])
  useEffect(() => {
    setRenaming(null)
    setDeleting(null)
  }, [here])

  const go = useCallback(
    (to: FolderView) => {
      follow.current = true
      actions.current.view(to)
    },
    [actions]
  )
  const openPart = useCallback((name: string) => go({ kind: "part", name }), [go])
  const openSize = (part: Part, name: string | null) => {
    follow.current = true
    actions.current.size(part, name)
  }
  // A part with saved sizes opens at its own, wherever its last build was.
  const openAt = (part: Part) => (part.variants?.length ? openSize(part, null) : openPart(part.name))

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
    { label: "Overview", icon: system ? "system" : "folder", checked: view.kind === "overview", onSelect: () => go({ kind: "overview" }) },
    ...(prints ? [{ label: "Print plate", icon: "box" as const, checked: view.kind === "plate", trailing: plateNote, onSelect: () => go({ kind: "plate" }) }] : []),
    ...tree.flatMap(({ part, depth }, i) => [
      {
        label: spokenName(part),
        depth,
        separated: i === 0,
        checked: part.id === open?.id && size === null,
        onSelect: () => openAt(part),
      },
      ...(part.variants ?? []).map((v) => ({
        label: sizeName(v.name),
        depth: depth + 1,
        checked: part.id === open?.id && size === v.name,
        onSelect: () => openSize(part, v.name),
      })),
    ]),
    ...(open?.archived ? [{ label: spokenName(open), section: "Archived", checked: true, onSelect: () => openPart(open.name) }] : []),
  ]
  const { newPart, move } = actions.current

  const canMake = (part: Part) => !part.archived && !part.fixed_copy && part.params.length > 0 && !!part.build
  const makeAnother = (part: Part) => (canMake(part) ? [{ label: "Make another size", onSelect: () => setTimeout(() => setMaking({ part: part.id, name: null })) }] : [])

  /** A part, then the sizes it has saved, then the one being made. */
  const tiles = (part: Part, sizes = true) => (
    <Fragment key={part.id}>
      {tile(part)}
      {sizes ? part.variants?.map((v) => sizeTile(part, v.name)) : null}
      {sizes && making?.part === part.id && !part.variants?.some((v) => v.name === making.name) ? (
        <span className="flex h-9 shrink-0 scroll-mx-10 items-center rounded-[5px] bg-raised px-3">
          {making.name === null ? (
            <NameField
              name=""
              label={`Name of another size of ${spokenName(part)}`}
              placeholder="Tall, Large, for brushes"
              maxLength={40}
              problem={takenName(part)}
              onDone={(name) => {
                setMaking(name === null ? null : { part: part.id, name })
                if (name !== null) void actions.current.makeSize(part, name).finally(() => setMaking((was) => (was?.name === name ? null : was)))
              }}
            />
          ) : (
            <span role="status" className="text-label text-muted">Saving {making.name}…</span>
          )}
        </span>
      ) : null}
    </Fragment>
  )

  const sizeTile = (part: Part, name: string) => {
    const on = part.id === open?.id && size === name
    const key = `${part.id}/${name}`
    if (on && typeof renaming === "object" && renaming?.size === name) {
      return (
        <span key={key} aria-current="page" className="flex h-9 shrink-0 scroll-mx-10 items-center rounded-[5px] bg-raised px-3">
          <NameField
            name={name}
            maxLength={40}
            problem={takenName(part, name)}
            onDone={(next) => {
              setRenaming(null)
              if (next) actions.current.renameSize(part, name, next)
            }}
          />
        </span>
      )
    }
    const button = <PartTile key={key} group={part.id} name={name} label={sizeName(name)} of={spokenName(part)} archived={false} thumbnail={pictureOf(part, name, part.id === open?.id ? size : null)} dark={dark} on={on} onOpen={() => openSize(part, name)} />
    return on && !part.archived ? withMenu(key, part.id, button, sizeName(name), [
      ...makeAnother(part),
      { label: "Rename…", onSelect: () => setTimeout(() => setRenaming({ size: name })) },
      { label: "Delete…", tone: "danger", separated: true, onSelect: () => setDeleting({ size: name }) },
    ]) : button
  }

  const tile = (part: Part) => {
    const on = part.id === open?.id && size === null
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
    const button = <PartTile key={part.id} group={part.id} name={part.name} label={name} archived={!!part.archived} thumbnail={pictureOf(part, null, part.id === open?.id ? size : null)} dark={dark} on={on} lit={!!lit?.includes(part.name)} onOpen={part.variants?.length ? () => openAt(part) : openPart} />
    if (!on) return button
    return withMenu(part.id, part.id, button, name, [
      ...makeAnother(part),
      // The field opens once the menu has closed, or the menu's going would blur it shut.
      { label: "Rename…", onSelect: () => setTimeout(() => setRenaming(part.id)) },
      // A part by itself is moved, archived and deleted in the library.
      ...(lone === "part" ? [] : [
        ...(move ? [{ label: "Move to another project…", onSelect: () => actions.current.move?.(part) }] : []),
        { label: part.archived ? "Unarchive" : "Archive", onSelect: () => actions.current.archive(part, !part.archived) },
        { label: "Delete…", tone: "danger" as const, separated: true, onSelect: () => setDeleting(part.id) },
      ]),
    ])
  }
  const withMenu = (key: string, group: string, button: ReactNode, name: string, items: MenuItem[]) => (
    <span key={key} data-open data-of={group} className="flex max-w-full min-w-0 shrink-0 scroll-mx-10 items-center rounded-[5px] bg-raised pr-1.5 *:data-tile:shrink">
      {button}
      <Menu
        label={`More for ${name}`}
        align="left"
        gap={12}
        triggerClassName="size-[22px] rounded-[3px] text-ink-soft hover:bg-line hover:text-ink aria-expanded:bg-line aria-expanded:text-ink"
        trigger={() => <Icon name="dots" />}
        items={items}
      />
    </span>
  )
  const going = open && deleting === open.id ? open : null
  const goingSize = open && deleting !== null && typeof deleting === "object" ? deleting.size : null

  return (
    <nav ref={strip} aria-label={lone && open ? `Sizes of ${spokenName(open)}` : `Parts in ${project}`} className="panel chrome flex h-11 max-w-full shrink-0 items-center gap-0.5 self-start px-1">
      {lone ? null : <><Menu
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
      <Rule /></>}
      <div role="toolbar" aria-label={path.length ? `Pieces of ${spokenName(path.at(-1)!)}` : lone && open ? `Sizes of ${spokenName(open)}` : `Parts of ${project}`} onKeyDown={onKeyDown} className="flex min-w-0 items-center gap-0.5 [scrollbar-width:none] max-md:overflow-x-auto">
        {path.length ? (
          // The way up gives its room last, and then shortens its names. Even a hundredth of a pixel less would put a "…" there.
          <div className="flex min-w-0 shrink items-center gap-0.5 *:data-open:shrink *:data-tile:shrink">
            {path.map((part, i) => (
              <Fragment key={part.id}>
                {tiles(part, part.id === open?.id)}
                {i < path.length - 1 || beside.length ? <Icon name="chevron-right" className="mx-[3px] text-faint" /> : null}
              </Fragment>
            ))}
          </div>
        ) : open?.archived || lone ? null : (
          <>
            {prints ? (
              <TileButton on={view.kind === "plate"} className="px-2.5" aria-label={tight ? "Print plate" : undefined} title={tight ? "Print plate" : undefined} onClick={() => go({ kind: "plate" })}>
                <Icon name="box" className={view.kind === "plate" ? "text-ink" : "text-ink-soft"} />
                {tight ? null : "Print plate"}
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
            "flex shrink-[100000] items-stretch gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            // Below an assembly both give way: the row down to one part, with its menu when it is the open one.
            path.length ? (path.at(-1)?.id === open?.id ? "min-w-[72px]" : "min-w-[max(102px,45%)]") : beside.length > 1 || lone ? "min-w-[150px]" : beside.length ? "min-w-[72px]" : "min-w-0"
          )}
        >
          {beside.map((part) => tiles(part))}
        </div>
      </div>
      {open && goingSize !== null ? (
        <ConfirmDialog
          title={`Delete ${goingSize}?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setDeleting(null)
            actions.current.removeSize(open, goingSize)
          }}
        >
          {spokenName(open)} and its other sizes stay as they are. You can bring {goingSize} back from History.
        </ConfirmDialog>
      ) : null}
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

/** How much of each end of the row the fade can cover. */
const FADE = 32

/**
 * Scrolls the row so the open part and the sizes it has saved are in view together, or as many as fit from the part on,
 * with the open one always among them. True when they don't all fit.
 */
function showTogether(row: HTMLElement, open: HTMLElement): boolean {
  const of = open.dataset.of
  const all = of ? [...row.querySelectorAll<HTMLElement>(`[data-of="${of}"]`)] : []
  if (all.length < 2) return false
  const at = row.getBoundingClientRect().left - row.scrollLeft
  const [first, last, own] = [all[0], all.at(-1)!, open].map((el) => el.getBoundingClientRect())
  const start = first.left - at
  const end = last.right - at
  // An end of the row has nothing past it and so no fade.
  const before = start > 1 ? FADE : 0
  const after = end < row.scrollWidth - 1 ? FADE : 0
  const whole = end - start <= row.clientWidth - before - after
  const to = whole ? Math.min(Math.max(row.scrollLeft, end + after - row.clientWidth), start - before) : Math.max(start - before, own.right - at + FADE - row.clientWidth)
  if (Math.abs(to - row.scrollLeft) > 1) row.scrollLeft = to
  return !whole
}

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

const PartTile = memo(function PartTile({ group, name, label, of, archived, thumbnail, dark, on, lit, onOpen }: {
  /** The part it belongs to, so that one's tiles are found together. */
  group: string
  name: string
  label: string
  /** The part a saved size is of. */
  of?: string
  archived: boolean
  thumbnail: string | null
  dark: boolean
  on: boolean
  lit?: boolean
  onOpen: (name: string) => void
}) {
  const url = thumbnail && absolute(thumbnail)
  return (
    <TileButton on={on} data-of={on ? undefined : group} className={clsx("pl-1", on ? "pr-1.5" : "pr-2.5", lit && "bg-accent-wash! text-ink!")} title={of ? `${label}, a size of ${of}` : label.length > 24 ? label : undefined} onClick={() => onOpen(name)}>
      <span className="flex h-[27px] w-9 shrink-0 items-center justify-center">
        {/* Only the pictures near the strip's window are fetched and held. */}
        {url ? <img src={dark ? `${url}&theme=dark` : url} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-contain" onError={(e) => (e.currentTarget.style.visibility = "hidden")} onLoad={(e) => (e.currentTarget.style.visibility = "")} /> : null}
      </span>
      <span className="max-w-[200px] min-w-0 truncate">{label}</span>
      {archived ? <span className="font-normal text-muted">Archived</span> : null}
    </TileButton>
  )
})

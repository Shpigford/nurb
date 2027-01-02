import clsx from "clsx"
import Icon from "./Icon"
import IsoBox from "./IsoBox"
import Menu, { useContextMenu, type MenuItem } from "./Menu"
import { markedFoot, SeenMark } from "./PartCard"
import { relativeTime } from "./format"
import { useIsDark } from "./theme"

export interface ProjectCardProject {
  id: string
  name: string
  parts: number
  /** When its newest part last built. */
  builtAt?: string | null
  /** What it makes, up to four things. One with no picture yet is drawn from its
   * size, the way its own card draws it. */
  pictures: { thumbnailUrl?: string | null; bbox?: number[] | null }[]
  /** A turn is running in the project's conversation. */
  designing?: boolean
  /** Its parts share a way to fit together: the picture is all of them in place, and the card is as large as four. */
  system?: { says: string; parts: number; printed: number; picture: ((dark: boolean) => string) | null }
  /** Whether others can see it, or some of it, on nurb.app. */
  mark?: { says: string; seen: boolean }
}

// A project in the library: one card for all its parts, the way an assembly's card
// stands for the pieces it places. The sheets behind it say there is more than one
// thing inside, and the pictures say what.
export default function ProjectCard({
  project,
  onOpen,
  menu,
}: {
  project: ProjectCardProject
  onOpen: () => void
  menu?: MenuItem[]
}) {
  const context = useContextMenu()
  const dark = useIsDark()
  const built = relativeTime(project.builtAt)
  const shown = project.pictures.slice(0, 4)
  const { system } = project
  const count = system?.parts ?? project.parts
  return (
    <div onContextMenu={(e) => context.open(e, menu)} className="chrome group relative">
      {context.menu}
      <div aria-hidden="true" className="absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" />
      <div aria-hidden="true" className="absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" />
      <div className="relative flex h-full flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${project.name}`}
          className="absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
        {system?.picture ? (
          // As tall as two rows of cards, also where nothing stands beside it.
          <div className="relative flex-1 overflow-hidden rounded-t-[6px] border-b border-line-soft" style={{ minHeight: 380 }}>
            <img loading="lazy" decoding="async" src={system.picture(dark)} alt="" className="absolute inset-0 size-full object-contain p-5" />
          </div>
        ) : <div
          className={clsx(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            shown.length > 1 ? "grid-cols-2" : "grid-cols-1",
            shown.length > 2 ? "grid-rows-2" : "grid-rows-1"
          )}
        >
          {shown.length === 0 ? (
            <div className="flex items-center justify-center bg-raised/60 text-faint">
              <Icon name={system ? "system" : "folder"} />
            </div>
          ) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...shown, ...(shown.length === 3 ? [null] : [])].map((picture, i) => (
              <div key={i} className="min-h-0 bg-ground">
                {!picture ? null : picture.thumbnailUrl ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={dark ? `${picture.thumbnailUrl}&theme=dark` : picture.thumbnailUrl}
                    alt=""
                    className="size-full object-contain p-1.5"
                  />
                ) : (
                  <IsoBox bbox={picture.bbox} ghost={!picture.bbox} className="size-full" />
                )}
              </div>
            ))
          )}
        </div>}
        {menu && menu.length > 0 ? (
          <div className="absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100">
            <Menu
              label={`More for ${project.name}`}
              className="[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]"
              items={menu}
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-1.5 px-[13px] py-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-muted"><Icon name={system ? "system" : "folder"} /></span>
            <h2 className="min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink">
              {project.name}
            </h2>
          </div>
          <p className="text-caption truncate text-muted normal-case">
            {system ? system.says : `${count} ${count === 1 ? "part" : "parts"}`}
          </p>
        </div>
        <div className={clsx("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", markedFoot(!!project.mark))}>
          <span className="flex items-center gap-2">
            {project.designing ? (
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
            ) : null}
            {project.designing ? "Being designed" : system ? `${count} ${count === 1 ? "part" : "parts"}${system.printed ? `, ${system.printed} printed` : ""}` : built ? `Built ${built}` : project.parts ? "Not built yet" : "No parts yet"}
          </span>
          {project.mark ? <SeenMark {...project.mark} /> : <span>{system ? "System" : "Project"}</span>}
        </div>
      </div>
    </div>
  )
}

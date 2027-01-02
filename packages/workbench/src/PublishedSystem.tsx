import clsx from "clsx"
import type { CSSProperties, ReactNode } from "react"
import { Icon, Lockup, useIsDark } from "@nurb/ui"
import { neededSaid } from "./needs"
import { listed, many, type SystemDraft, type SystemPart, type SystemWords } from "./systemPublishing"

/** The first six designs of a project with many, each in a cell of the same size. Up to three stand in one row in the middle, larger, and a single one like any other design. */
export function Several({ pictures, className }: { pictures: string[]; className?: string }) {
  const some = pictures.slice(0, 6)
  const size = some.length === 2 || some.length === 3 ? "size-[90%]" : "size-[76%]"
  return (
    <span className={clsx("grid", className ?? "size-full")} style={{ gridTemplateColumns: `repeat(${Math.min(some.length, 3)}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(some.length / 3)}, minmax(0, 1fr))` }}>
      {some.map((one) => <span key={one} className="grid min-h-0 min-w-0 place-items-center"><img src={one} alt="" draggable={false} loading="lazy" className={clsx("min-h-0 object-contain", size)} /></span>)}
    </span>
  )
}

/** A system's page on nurb.app, as others would see it: the site's own order and sizes (its src/pages/system.ts). A picture of the page, so
 *  nothing on it can be pressed. */
export default function PublishedSystem({ wide, words, draft, parts, by, face, picture, thumb, sizes, tools = [], photos = [] }: {
  wide: boolean
  words: SystemWords
  draft: SystemDraft
  /** The ones that go along, and those that are there already. */
  parts: SystemPart[]
  by: string | null
  face?: ReactNode
  picture: string | null
  thumb: (id: string) => string | null
  /** The names of the sizes somebody can choose from there. */
  sizes: (id: string) => string[]
  /** What all of them take. */
  tools?: string[]
  photos?: string[]
}) {
  const dark = useIsDark()
  const title = words.title?.trim() || "Its name"
  const idea = draft.invented
  // A project with many designs: no base, no test print, and its first six in place of one picture.
  const set = draft.whole === "set"
  const needs = set ? listed(tools.map((tool) => `a ${tool.replace(/^[A-Z](?![A-Z])/, (first) => first.toLowerCase())}`)) : ""
  const shot = (id: string, className: string) => {
    const at = thumb(id)
    return at ? <img src={at} alt="" draggable={false} loading="lazy" className={className} /> : null
  }
  const about = words.about?.trim() ? <p className="text-[17px] leading-[26px] break-words whitespace-pre-wrap text-ink-soft">{words.about.trim()}</p> : null
  const row = (key: string, id: string | null, name: string, say: string | null) => (
    <li key={key} className={clsx("flex gap-4 border-t border-line py-3.5", id && sizes(id).length ? "items-start" : "items-center")}>
      <span className="grid h-[72px] w-[92px] shrink-0 place-items-center rounded-[8px] bg-raised">{id ? shot(id, "max-h-14 max-w-[72px]") : draft.buy_picture ? <img src={draft.buy_picture} alt="" draggable={false} className="max-h-14 max-w-[72px]" /> : <Icon name="tag" className="text-muted" />}</span>
      <span className="min-w-0 flex-1"><span className="block text-[17px] leading-6 font-semibold text-ink">{name}</span>{say ? <span className="block text-[15px] leading-[22px] text-pretty text-ink-soft">{id && sizes(id).length ? "Pick the size you need." : say}</span> : null}
        {id && sizes(id).length ? <span inert className="mt-3 flex flex-wrap gap-2">{sizes(id).map((size) => <span key={size} className="flex min-h-10 items-center gap-2 rounded-[4px] border border-panel-edge px-3 text-[14px] font-semibold text-ink-soft"><Icon name="download" />{size}</span>)}</span> : null}
      </span>
      {id && wide && !sizes(id).length ? <span inert className="flex h-10 items-center gap-2 rounded-[4px] border border-panel-edge px-3 text-[14px] font-semibold text-ink-soft"><Icon name="download" />Download</span> : null}
    </li>
  )
  return (
    <div className="@container flex min-h-full flex-col bg-ground" style={{ "--color-stage": dark ? "#141a22" : "#e5f0fb" } as CSSProperties}>
      <div inert className={clsx("flex shrink-0 items-center justify-between bg-stage", wide ? "h-[72px] px-10" : "h-16 px-5")}>
        <Lockup />
        <span className="grid h-10 place-items-center rounded-[4px] bg-ink px-3.5 text-[14px] font-semibold text-ground">Get nurb</span>
      </div>
      <div className={clsx("flex flex-1", wide ? "flex-row" : "flex-col")}>
        <div className={clsx("flex flex-col bg-stage", wide ? "w-[467px] shrink-0 px-10 pb-12" : "px-5 pb-8")}>
          <h1 className={clsx("font-display font-bold tracking-[-0.03em] break-words text-ink", wide ? "mt-4 text-[44px] leading-[50px]" : "mt-3 text-[42px] leading-[46px]")}>{title}</h1>
          <p className="mt-3 flex items-center gap-2.5 text-[16px] leading-6 text-ink-soft">
            {by && face ? face : <span className="grid size-8 place-items-center rounded-[4px] bg-raised text-muted"><Icon name="user" /></span>}
            {idea ? (
              <span className="min-w-0 wrap-anywhere"><span className="font-semibold text-ink">Invented by {idea.by}.</span>{idea.link ? <> <span className="text-ink underline underline-offset-4">{idea.label}</span></> : null}<br />{by ?? "Your name"} started this page.</span>
            ) : set ? <span>{many(parts.length, "design")} by <span className="font-semibold text-ink">{by ?? "Your name"}</span></span> : <>A system by <span className="font-semibold text-ink">{by ?? "Your name"}</span></>}
          </p>
          {set ? (wide ? null : <Several className="my-4 aspect-[3/2]" pictures={parts.flatMap((part) => thumb(part.id) ?? [])} />) : <div className={clsx("my-5 flex items-center justify-center", wide ? "h-[330px]" : "h-[270px]")}>{picture ? <img src={picture} alt="" draggable={false} className="max-h-full max-w-full object-contain" /> : <Icon name="loader" className="text-muted motion-safe:animate-spin" />}</div>}
          {set && wide ? null : about}
          <div inert className="mt-6 grid grid-cols-2 gap-2.5">
            <span className="grid h-[52px] place-items-center rounded-[4px] bg-accent text-[16px] font-semibold text-on-accent">{!set ? "Download all" : parts.length === 1 ? "Download" : `Download all ${parts.length}`}</span>
            <span className="grid h-[52px] place-items-center rounded-[4px] border border-panel-edge bg-ground text-[16px] font-semibold text-ink">{set && parts.length !== 1 ? "Open all in nurb" : "Open in nurb"}</span>
          </div>
          {set && wide && about ? <div className="mt-6">{about}</div> : null}
          <dl className="mt-6 text-[15px] leading-[22px]">
            {[...(set ? (needs ? [{ name: "Needs", say: needs[0].toUpperCase() + needs.slice(1) }] : []) : [{ name: "Needs", say: draft.buy ? `A 3D printer and ${draft.buy}` : "Only a printer. Nothing to buy" }]), ...draft.facts].map((fact) => (
              <div key={fact.name} className="flex gap-6 border-t border-stage-line py-2.5"><dt className="w-16 shrink-0 text-muted">{fact.name}</dt><dd className="font-medium text-pretty text-ink">{fact.say}</dd></div>
            ))}
          </dl>
          {words.license ? <p className="mt-5 text-[14px] leading-5 text-on-stage-muted">{idea?.license ? `${idea.license.replace(/\.$/, "")}. The files here have a license of their own: ` : ""}{words.license === "CC-BY-4.0" ? "You can use it, change it and sell what you make." : "You can use it and change it, but not sell it."} Name {by ?? "the designer"} when you do.</p> : null}
        </div>
        <div className={clsx("flex min-w-0 flex-1 flex-col bg-ground", set ? (wide ? "px-11" : "px-5") : wide ? "px-11 pt-4" : "px-5 pt-7")}>
          {set ? null : <h2 className="pb-3 font-display text-[28px] leading-9 font-bold tracking-[-0.025em] text-ink">Start here</h2>}
          <ul>
            {draft.buy ? row("buy", null, draft.buy, "You buy this one.") : null}
            {[...draft.first].sort((a, b) => Number(b.test) - Number(a.test)).map((one) => row(one.id, one.id, one.said.name, one.said.say))}
          </ul>
          {parts.length ? <h2 className="pt-9 pb-4 font-display text-[28px] leading-9 font-bold tracking-[-0.025em] text-ink">{set ? many(parts.length, "design") : by && !idea ? `${by.split(" ")[0]}’s first set` : "The first set"}</h2> : null}
          <ul className={clsx("grid gap-x-5 gap-y-7", wide ? "grid-cols-3" : "grid-cols-2")}>
            {parts.map((part) => (
              <li key={part.id}>
                <span className={clsx("grid place-items-center rounded-[8px] bg-stage", wide ? "h-[158px]" : "h-[120px]")}>{shot(part.id, wide ? "max-h-[122px] max-w-[80%]" : "max-h-[92px] max-w-[80%]")}</span>
                <span className="mt-2.5 block text-[16px] leading-[22px] font-semibold break-words text-ink">{part.title}</span>
                {part.say ? <span className="block text-[14px] leading-5 text-muted">{part.say}</span> : null}
                {part.needs?.length ? <span className="block text-[14px] leading-5 text-ink-soft">Needs {neededSaid(part.needs, ", ")}</span> : null}
              </li>
            ))}
          </ul>
          {set && photos.length ? (
            <>
              <h2 className="pt-9 pb-4 font-display text-[28px] leading-9 font-bold tracking-[-0.025em] text-ink">{photos.length === 1 ? "A photo" : "Photos"} by {by?.split(" ")[0] ?? "you"}</h2>
              <ul className="flex flex-col gap-4">{photos.map((photo) => <li key={photo}><img src={photo} alt="" draggable={false} className="w-full rounded-[6px]" /></li>)}</ul>
            </>
          ) : null}
          <div className="h-10" />
        </div>
      </div>
    </div>
  )
}

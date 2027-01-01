import clsx from "clsx"
import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { Icon, inches, Lockup, useIsDark } from "@nurb/ui"
import { publishPhoto, publishPicture, type PagePlan, type Publishable, type PublishWords } from "./api"
import type { Doing } from "./progress"
import { fileRows, filesSaid } from "./publishing"
import ToolPicture from "./ToolPicture"

const TOOLS: Record<string, string> = { saw: "circular-saw", drill: "drill", printer: "3d-printer", laser: "laser-cutter", cnc: "cnc-machine", cutter: "cricut" }

/** 48 in wide, 15 in deep, 18 in tall. */
export function sizeWords(mm: number[], unit: "in" | "mm") {
  const one = (n: number) => (unit === "in" ? `${inches(n)} in` : `${Math.round(n)} mm`)
  return `${one(mm[0])} wide, ${one(mm[1])} deep, ${one(mm[2])} tall`
}

const and = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`)
const lower = (word: string) => (/^[A-Z][a-z]/.test(word) ? word[0].toLowerCase() + word.slice(1) : word)

/** The project's page on nurb.app, as others would see it: from the same build and the same words that would be sent. It is a
 *  picture of the page, so only the video on it can be played. */
export default function PublishedPage({ partId, wide, words, by, face, ready, plan, doing, picture, video, unit }: {
  partId: string
  wide: boolean
  words: PublishWords
  by: string | null
  face?: ReactNode
  ready: Publishable | null
  /** Null while it is drawn. */
  plan: PagePlan | null
  /** What is being made until then, or null when that has stopped. */
  doing: Doing | null
  /** The design, until there is a photo. */
  picture: ReactNode
  /** Plays over the picture when somebody asks for it, as on the page. */
  video?: { light: string; dark: string } | null
  unit: "in" | "mm"
}) {
  const dark = useIsDark()
  const shot: Shot = (name, className) => {
    const known = plan?.pictures?.[name]
    return known && ready ? (
      <img src={publishPicture(partId, ready.run_id, `steps/${name}${dark && known.dark ? "-dark" : ""}.png`)} width={known.size[0]} height={known.size[1]} alt="" draggable={false} loading="lazy" className={clsx("h-auto max-w-full", className)} />
    ) : null
  }
  const from = ready?.sources.map((one) => `“${one.title ?? "a project"}”${one.name ? ` by ${one.name}` : ""}`) ?? []
  const rows = ready ? fileRows(ready.files) : []
  const messages = plan?.need?.some(({ name }) => name.startsWith("Phone with the nurb app"))
  const top = (
    <div className={clsx("flex flex-col bg-stage", wide ? "w-[467px] shrink-0 px-10 pb-12" : "px-5 pb-8")}>
      <div inert>
      <h1 className={clsx("font-display font-bold tracking-[-0.03em] break-words text-ink", wide ? "mt-4 text-[44px] leading-[50px]" : "mt-3 text-[42px] leading-[46px]")}>{words.title?.trim() || "Its name"}</h1>
      <p className="mt-3 flex items-center gap-2.5 text-[16px] leading-6 text-ink-soft">
        {by && face ? face : <span className="grid size-8 place-items-center rounded-[4px] bg-raised text-muted"><Icon name="user" /></span>}
        Designed by <span className="font-semibold text-ink underline underline-offset-4">{by ?? "Your name"}</span>
      </p>
      {from.length ? <p className="mt-2 text-[15px] leading-[22px] text-ink-soft">Changed from {and(from)}</p> : null}
      </div>
      <Thing key={video ? (dark ? video.dark : video.light) : "picture"} picture={picture} video={video ? (dark ? video.dark : video.light) : null} wide={wide} />
      <div inert>
      {words.about?.trim() ? <p className="text-[17px] leading-[26px] break-words whitespace-pre-wrap text-ink-soft">{words.about.trim()}</p> : null}
      {ready?.needs?.length ? (
        <div className="mt-6 flex flex-col gap-3 border-y border-stage-line pt-4 pb-[18px]">
          <p className="text-[18px] leading-[26px] font-semibold text-pretty text-ink">Print these too. It can’t be used without them.</p>
          {ready.needs.map((need, n) => (
            <div key={n} className="flex flex-col gap-1">
              {need.sizes ? <p className="text-[15px] leading-[22px] text-ink-soft">{`For ${and(need.sizes.map((path) => ready.files.find((file) => file.path === path)?.label?.split(", ").slice(1).join(", ") || "this size"))}`}</p> : null}
              {need.parts.map((one) => <p key={one.name} className="text-[17px] leading-6 text-ink">{one.count} × <span className="underline underline-offset-4">{one.name}</span></p>)}
            </div>
          ))}
          <p className="text-[16px] leading-6 text-ink-soft">They’re in the download.</p>
        </div>
      ) : null}
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <span className={clsx("grid h-[52px] place-items-center rounded-[4px] bg-accent", wide ? "text-[14px]" : "text-[16px]", "font-semibold text-on-accent")}>Download the files</span>
        <span className="grid h-[52px] place-items-center rounded-[4px] border border-panel-edge bg-ground text-[16px] font-semibold text-ink">Open in nurb</span>
        <p className="text-[14px] leading-5 text-ink-soft">{filesSaid(ready?.files ?? [])}</p>
        <p className="text-[14px] leading-5 text-ink-soft">{ready?.kind === "fixed" ? "In a free app for your computer. Its size can’t be changed." : `${messages ? "To change it, and to get its messages on your phone." : "To change the size first."} nurb is a free app for your computer.`}</p>
      </div>
      {ready?.size_mm ? (
        <dl className="mt-6 flex gap-6 border-t border-stage-line pt-3 text-[15px] leading-[22px]">
          <dt className="text-muted">Size</dt>
          <dd className="font-medium text-ink">{sizeWords(ready.size_mm, unit)}</dd>
        </dl>
      ) : null}
      {words.license ? (
        <p className="mt-6 text-[14px] leading-5 text-on-stage-muted">
          {words.license === "CC-BY-4.0" ? "You can use it, change it and sell what you make." : "You can use it and change it, but not sell it."} Name {by ?? "the designer"} when you do.
        </p>
      ) : null}
      </div>
    </div>
  )
  const body = (
    <div inert className={clsx("flex min-w-0 flex-1 flex-col bg-ground", wide ? "px-11" : "px-5")}>
      {plan ? (
        <PlanSections plan={plan} buy={ready?.buy ?? []} shot={shot} wide={wide} />
      ) : (
        <div className="flex items-start gap-3 py-10 text-[15px] leading-[22px]">
          {doing ? <Icon name="loader" className="mt-[3px] text-ink motion-safe:animate-spin" /> : null}
          <p className="min-w-0 tabular-nums">
            {doing ? <span className="block font-semibold text-ink">This part of the page isn’t done yet</span> : null}
            <span className="block text-muted">The plan and its pictures come here.</span>
            {doing ? <span className="block text-muted">{doing.what}{doing.count ? `, ${doing.count}` : ""}</span> : null}
          </p>
        </div>
      )}
      {rows.length ? (
        <Section title="The files">
          <ul className="rounded-[8px] border border-panel-edge">
            {rows.map((row) => (
              <li key={row.id} className="flex items-start gap-3 border-line-soft px-4 py-3 not-first:border-t">
                <Icon name="file" className="mt-1.5 text-ink" />
                <span className="min-w-0 flex-1"><span className="block text-[15px] leading-[22px] font-semibold text-ink">{row.title}</span><span className="block text-[14px] leading-5 text-muted">{row.note}</span></span>
                <Icon name="download" className="mt-1.5 text-ink" />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      {words.photos?.length ? (
        <Section title="People who built it">
          <div className={clsx("grid gap-x-7 gap-y-8", wide && "grid-cols-2")}>
            {words.photos.map((name) => (
              <figure key={name}>
                <img src={publishPhoto(partId, name)} alt="" className="aspect-4/3 w-full rounded-[6px] object-cover" />
                <figcaption className="mt-3.5 text-[15px] leading-[22px] font-medium text-ink-soft">{by ?? "Your name"}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      ) : null}
      <div className="h-10" />
    </div>
  )
  return (
    <div className="@container flex min-h-full flex-col bg-ground select-none" style={{ "--color-stage": dark ? "#141a22" : "#e5f0fb" } as CSSProperties /* the site's, and the video's ground */}>
      <div inert className={clsx("flex shrink-0 items-center justify-between bg-stage", wide ? "h-[72px] px-10" : "h-16 px-5")}>
        <Lockup />
        <span className="flex items-center gap-4">
          <span className="grid h-10 place-items-center rounded-[4px] bg-ink px-3.5 text-[14px] font-semibold text-ground">Get nurb</span>
          {wide ? null : <span className="flex w-[22px] flex-col gap-[5px]" aria-hidden="true">{[0, 1, 2].map((n) => <span key={n} className="h-[2.5px] rounded-full bg-ink" />)}</span>}
        </span>
      </div>
      <div className={clsx("flex flex-1", wide ? "flex-row" : "flex-col")}>{top}{body}</div>
    </div>
  )
}

/** The thing at the top of the page, and its video over it: once, without a loop, and only when somebody presses the button. Places and sizes are the site's (`.shape` in its style.css). On the site the picture can be turned. */
function Thing({ picture, video, wide }: { picture: ReactNode; video: string | null; wide: boolean }) {
  const [on, setOn] = useState(false)
  const [plays, setPlays] = useState(false)
  const [lost, setLost] = useState(false)
  // It fades before it goes.
  const [here, setHere] = useState(false)
  useEffect(() => {
    if (on) return setHere(true)
    setPlays(false)
    const timer = setTimeout(() => setHere(false), 300)
    return () => clearTimeout(timer)
  }, [on])
  const fades = "transition-opacity duration-300 motion-reduce:transition-none"
  return (
    <div className={clsx("relative my-6", video ? "aspect-square" : wide ? "h-[398px]" : "h-[278px]")}>
      <div className={clsx("absolute inset-x-0 top-0 bottom-12 grid place-items-center", fades, plays && "opacity-0")}>{picture}</div>
      {video && (on || here) ? (
        <video
          src={video}
          autoPlay
          muted
          playsInline
          ref={(video) => void (video && !on && video.pause())}
          onPlaying={() => setPlays(true)}
          onEnded={() => setOn(false)}
          onError={() => { setOn(false); setLost(true) }}
          className={clsx("absolute inset-0 size-full", fades, !plays && "opacity-0")}
        />
      ) : null}
      {video ? (
        <button type="button" onClick={() => { setLost(false); setOn(!on) }} className="chrome absolute right-0 bottom-0 flex h-11 items-center gap-[9px] rounded-[4px] border border-panel-edge bg-ground px-3.5 text-[14px] leading-5 font-semibold text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          {on ? <Icon name="xmark" /> : <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true"><path d="M2 1.4v9.2a.7.7 0 0 0 1.07.6l7.3-4.6a.7.7 0 0 0 0-1.2l-7.3-4.6A.7.7 0 0 0 2 1.4Z" /></svg>}
          {on ? "Stop" : lost ? "It didn’t load. Try again" : "Watch it go together"}
        </button>
      ) : null}
    </div>
  )
}

type Shot = (name: string, className?: string) => ReactNode

/** How to make it, section by section, from the plan alone: nothing here works out a size or draws a cut. */
export function PlanSections({ plan, buy, shot, wide, beside }: {
  plan: PagePlan
  buy: { name: string; count: number; note?: string }[]
  /** One of the plan's pictures by its name, or null where there is none. */
  shot: Shot
  wide: boolean
  /** What stands at the end of a tool's row. */
  beside?: (tool: string) => ReactNode
}) {
  // As on the site: what has a drawing is what somebody has to own, and the small things stand below it.
  const drawn = plan.need?.filter((one) => one.kind && TOOLS[one.kind]) ?? []
  const also = plan.need?.filter((one) => !drawn.includes(one)) ?? []
  const small = "text-[14px] leading-[21px]"
  return (
    <>
      {plan.need?.length || plan.home?.length ? (
        <Section title="You need">
          {drawn.map((one) => (
            <div key={one.name} className="flex items-start gap-3.5">
              <ToolPicture tool={TOOLS[one.kind!]} size={40} />
              <div className="min-w-0 flex-1"><p className="text-[16px] leading-6 font-semibold text-ink">{one.name}</p>{one.why ? <Say>{one.why}</Say> : null}</div>
              {beside?.(one.name)}
            </div>
          ))}
          {also.some((one) => one.why) ? (
            <div className="mt-1 flex flex-col gap-1.5">
              <p className={clsx(small, "text-muted")}>Also</p>
              <dl className={clsx(small, "grid gap-x-5 gap-y-1", wide && "grid-cols-[auto_1fr]")}>
                {also.map((one) => <Fragment key={one.name}><dt className="font-medium text-ink">{one.name}</dt><dd className="text-ink-soft">{one.why}</dd></Fragment>)}
              </dl>
            </div>
          ) : also.length ? <p className={clsx(small, "text-muted")}>Also: {also.map((one) => lower(one.name)).join(", ")}</p> : null}
          {plan.home?.length ? <p className={clsx(small, "text-muted")}>From your home: {plan.home.map(lower).join(", ")}</p> : null}
        </Section>
      ) : null}
      {buy.length ? (
        <Section title="Buy">
          <Rows rows={buy.map((one) => [one.count ? String(one.count) : "", <>{one.name}{one.note ? <span className="block text-[14px] leading-5 text-muted">{one.note}</span> : null}</>])} />
        </Section>
      ) : null}
      {plan.cuts?.map((cut) => (
        <Section key={cut.tool} title="Cut">
          {cut.say ? <Say>{cut.say}</Say> : null}
          {cut.sheets.map((sheet) => (
            <figure key={sheet.picture} className="flex flex-col gap-2">
              {shot(sheet.picture, "w-full!")}
              <figcaption className="text-[14px] leading-5 text-muted">{[sheet.material, sheet.size, sheet.left ? `left over: ${sheet.left}` : null].filter(Boolean).join(", ")}</figcaption>
            </figure>
          ))}
          <Rows rows={cut.rows.map((one) => [one.letter, one.name, String(one.count), one.size])} />
        </Section>
      ))}
      {plan.order?.length ? <Section title="Have these made">{plan.order.map((one) => <Shown key={one.picture} wide={wide} picture={shot(one.picture)} title={one.count > 1 ? `${one.name}, ${one.count} of it` : one.name} say={one.say} />)}</Section> : null}
      {plan.prints ? <Section title="Print">{plan.prints.rows.map((one) => <Shown key={one.picture} wide={wide} picture={shot(one.picture)} title={one.count > 1 ? `${one.name}, ${one.count} of it` : one.name} say={one.say} />)}</Section> : null}
      {plan.steps?.length ? (
        <Section title="Put it together">
          {plan.steps.map((one) => (
            <Shown key={one.picture} wide={wide} picture={shot(one.picture)} title={one.title} say={[one.say, one.takes?.length ? `Takes ${and(one.takes.map((take) => `${take.count ? `${take.count} ` : ""}${take.name}`))}.` : null].filter(Boolean).join(" ")} careful={one.careful} />
          ))}
        </Section>
      ) : null}
      {plan.wiring ? (
        <Section title="The wires">
          {shot(plan.wiring.picture)}
          {plan.wiring.closer ? shot(plan.wiring.closer) : null}
          <Rows rows={plan.wiring.rows.map((one, n) => [String(n + 1), <>{one.text}{one.where ? <span className="block text-[14px] leading-5 text-muted">{one.where}</span> : null}</>])} />
        </Section>
      ) : null}
    </>
  )
}

const Say = ({ children }: { children: ReactNode }) => <p className="text-[15px] leading-[22px] text-ink-soft">{children}</p>

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-line-soft py-9 not-first:border-t">
      <h2 className="font-display text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-ink">{title}</h2>
      {children}
    </section>
  )
}

export function Rows({ rows }: { rows: ReactNode[][] }) {
  return (
    <table className="w-full text-left text-[15px] leading-[22px] text-ink">
      <tbody>
        {rows.map((row, n) => (
          <tr key={n} className="border-line-soft not-first:border-t">
            {row.map((cell, i) => <td key={i} className={clsx("py-2.5 align-top", i === 0 ? "w-10 pr-3 font-semibold" : i > 1 ? "pl-4 text-right whitespace-nowrap" : "break-words")}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Shown({ wide, picture, title, say, careful }: { wide: boolean; picture: ReactNode; title: string; say?: string; /** It says what to try before anybody relies on it. */ careful?: boolean }) {
  return (
    <div className={clsx("flex", wide ? "items-center gap-6" : "flex-col gap-3")}>
      <div className={clsx("grid place-items-center overflow-hidden rounded-[8px] bg-stage", wide && "w-[48%] shrink-0")}>{picture}</div>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-[17px] leading-6 font-semibold text-ink">{title}</p>
        {say ? careful ? <p className="text-[15px] leading-[22px] font-medium text-ink">{say}</p> : <Say>{say}</Say> : null}
        
      </div>
    </div>
  )
}

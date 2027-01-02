import clsx from "clsx"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { Button, Icon, SegmentedControl } from "@nurb/ui"
import { ApiError, type Invented } from "./api"
import PublishedSystem from "./PublishedSystem"
import { exposedSaid, publicSince, type Failure } from "./publishing"
import { Built, input, Label, License, link, Photos, Preview, useOffline } from "./PublishScreen"
import PartTexts, { type Writer } from "./PartTexts"
import { useTexts } from "./useTexts"
import { addSystemPhoto, fetchSystemDraft, goes, keepSystemWords, listed, makeReady, many, type One, packSystem, possessive, systemPhoto, systemPicture, ticked, saidOnce, saidTwice, updateSaid, withParts, textsSeen, type ReadyPart, type SystemAsk, type SystemDraft, type SystemPart, type SystemPublication, type SystemWords, WISHES, type Wish } from "./systemPublishing"

const said = (failure: unknown) => (failure instanceof Error ? failure.message : String(failure))
const lower = (name: string) => name.replace(/^[A-Z](?![A-Z])/, (first) => first.toLowerCase())

const wished = (wishes?: Wish[]) => JSON.stringify((wishes ?? []).filter((one) => one.name?.trim()).map((one) => [one.name!.trim(), one.say?.trim() ?? ""]))

/** What they'd like other people to make, for a page that has only their own parts yet. */
function Wishes({ wishes, onChange }: { wishes: Wish[]; onChange: (wishes: Wish[]) => void }) {
  const rows = [...wishes, ...(wishes.length < WISHES && (!wishes.length || wishes.at(-1)!.name?.trim()) ? [{}] : [])] as Wish[]
  const set = (at: number, next: Wish) => {
    const now = [...wishes]
    now[at] = { ...wishes[at], ...next }
    // An empty one at the end is only the place for the next.
    while (now.length && !now.at(-1)?.name?.trim() && !now.at(-1)?.say?.trim()) now.pop()
    onChange(now)
  }
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-1.5"><Label>What would you like others to make?</Label></legend>
      <ul className="flex flex-col gap-2">
        {rows.map((one, at) => (
          <li key={at} className="flex flex-col">
            <input aria-label={`Wish ${at + 1}`} value={one.name ?? ""} maxLength={60} placeholder={["A headphone stand", "A place for a watch", "A small plant pot"][at]} onChange={(e) => set(at, { name: e.target.value })} className={clsx(input, "h-9", (one.name || one.say) && "rounded-b-none")} />
            {one.name || one.say ? <input aria-label={`More about wish ${at + 1}`} value={one.say ?? ""} maxLength={100} placeholder="What it needs, if you like" onChange={(e) => set(at, { say: e.target.value })} className={clsx(input, "-mt-px h-9 rounded-t-none")} /> : null}
          </li>
        ))}
      </ul>
    </fieldset>
  )
}

/** Who had the idea, as the design says it. nurb's agent writes that, so it is also who changes it. */
function Idea({ idea, onAgent }: { idea: Invented | null; onAgent?: (text: string) => void }) {
  if (!idea) return onAgent ? <button type="button" className={clsx(link, "self-start")} onClick={() => onAgent("This system is built on an idea somebody else had. Ask me who it was, and then write it into the system, so its page says so.")}>Somebody else invented it?</button> : null
  return (
    <section aria-label="Invented by" className="flex flex-col gap-1.5">
      <Label>Invented by</Label>
      <div className="text-[13px] leading-[19px] text-pretty wrap-anywhere text-ink-soft">
        <p className="font-semibold text-ink">{idea.by}</p>
        {idea.link ? <p>{idea.label}: {idea.link.replace(/^https:\/\/(www\.)?/, "")}</p> : null}
        {idea.license ? <p>{idea.license}</p> : null}
        {onAgent ? <button type="button" className={clsx(link, "mt-1")} onClick={() => onAgent(`The page of this system says that ${idea.by} invented it. Something about that isn’t right. Ask me what, and then change it in the system.`)}>Something isn’t right?</button> : null}
      </div>
    </section>
  )
}

/** A tick, also one that is half set. */
function Tick({ on, half = false, disabled, label, onChange }: { on: boolean; half?: boolean; disabled?: boolean; label: string; onChange: (on: boolean) => void }) {
  const box = useRef<HTMLInputElement>(null)
  // Before the box is drawn: a moment later it would be seen empty first.
  useLayoutEffect(() => { if (box.current) box.current.indeterminate = half }, [half])
  return <input ref={box} type="checkbox" aria-label={label} checked={on} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-[18px] shrink-0 accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
}

const NONE: SystemPart[] = []

/** Holders that nobody can tell what they are for, and nurb's offer to draw that. */
function Empty({ parts, onAgent }: { parts: SystemPart[]; onAgent?: (text: string) => void }) {
  if (!parts.length || !onAgent) return null
  const one = parts.length === 1
  return (
    <div className="flex shrink-0 flex-col items-start gap-2.5 rounded-[6px] bg-raised px-3.5 py-3 text-[13px] leading-[19px] text-pretty text-ink-soft">
      <p><b className="font-semibold text-ink">{one ? `The ${lower(parts[0].title.split(",")[0])} is shown empty.` : `${parts.length} parts are shown empty.`}</b> nurb can draw what goes in {one ? "it" : "them"}, for the pictures only.</p>
      <Button onClick={() => onAgent(`Draw what goes in ${listed(parts.map((part) => `“${part.title}”`))}, for the pictures only and as one change. What can stay empty, like a bin, stays empty.`)}>Draw what goes in</Button>
    </div>
  )
}

/** Something in a part that everybody could read. */
function Exposed({ found, title, onAgent, onLeaveIn }: { found: ReadyPart["exposed"][number]; title: string; onAgent?: (text: string) => void; onLeaveIn: (text: string) => void }) {
  return (
    <div className="mt-1.5 mb-1 flex flex-col items-start gap-2 rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-[19px] text-pretty text-ink">
      <p>There’s {exposedSaid(found.what)} in it: <b className="font-semibold break-all">{found.text}</b>. Everybody could read it.</p>
      <div className="flex flex-wrap gap-2">
        {onAgent ? <Button variant="ink" onClick={() => onAgent(`Take "${found.text}" out of “${title}”. I want to publish it, and everybody could read that.`)}>Ask nurb to take it out</Button> : null}
        <Button onClick={() => onLeaveIn(found.text)}>Leave it in</Button>
      </div>
    </div>
  )
}

/** The parts with a tick each, and one for all of them. The list scrolls by itself, so what stands under it stays in sight. */
function PartList({ one = "part", parts, words, ready, thumb, note, fixed, onTick, onLeaveIn, onAgent }: {
  one?: One
  parts: SystemPart[]
  words: SystemWords
  ready: Record<string, ReadyPart>
  thumb: (id: string) => string | null
  /** What to say of a part in place of what it takes. */
  note: (part: SystemPart) => string | null
  /** It goes along whatever they tick. */
  fixed: (part: SystemPart) => boolean
  onTick: (parts: SystemPart[], on: boolean) => void
  onLeaveIn: (text: string) => void
  onAgent?: (text: string) => void
}) {
  const can = parts.filter((part) => !part.why)
  const on = can.filter((part) => goes(part, words))
  return (
    <div className="flex min-h-[150px] flex-1 flex-col">
      <label className="flex shrink-0 items-center gap-2.5 border-b border-line pb-2">
        <Tick label={`All ${one}s`} on={on.length > 0 && on.length === can.length} half={on.length > 0 && on.length < can.length} disabled={!can.some((part) => !fixed(part))} onChange={(all) => onTick(can.filter((part) => !fixed(part)), all)} />
        <span className="text-[13px] leading-[19px] font-semibold text-ink tabular-nums">{on.length} of {many(parts.length, one)}</span>
      </label>
      <ul tabIndex={0} aria-label={one === "part" ? "Parts" : "Designs"} className="-mr-4 min-h-0 flex-1 overflow-y-auto pt-1.5 pr-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
        {parts.map((part) => {
          const picture = thumb(part.id)
          const found = goes(part, words) ? ready[part.id]?.exposed.find((one) => !words.left?.includes(one.text)) : undefined
          return (
            <li key={part.id} data-open={found ? "part" : undefined} className="py-1">
              <label className="flex items-center gap-2.5">
                <Tick label={part.title} on={goes(part, words)} disabled={!!part.why || fixed(part)} onChange={(on) => onTick([part], on)} />
                <span className={clsx("grid h-9 w-11 shrink-0 place-items-center rounded-[4px] bg-stage", part.why && "opacity-60")}>{picture ? <img src={picture} alt="" loading="lazy" className="max-h-[30px] max-w-[38px]" /> : <Icon name="box" className="text-muted" />}</span>
                <span className="min-w-0 flex-1 text-[13px] leading-[18px]">
                  <span className="block truncate font-semibold text-ink" title={part.title}>{part.title}</span>
                  {part.why ? <span className="block text-ink-soft">Stays here</span> : note(part) ? <span className="block text-muted">{note(part)}</span> : null}
                </span>
              </label>
              {part.why ? (
                <div className="mt-1.5 mb-1 flex flex-col items-start gap-2 rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-[19px] text-pretty text-ink">
                  <p>{part.why}</p>
                  {part.ask && onAgent ? <Button onClick={() => onAgent(part.ask!)}>Ask nurb to fix it</Button> : null}
                </div>
              ) : found ? (
                <Exposed found={found} title={part.title} onAgent={onAgent} onLeaveIn={onLeaveIn} />
              ) : null}
              {goes(part, words) ? ready[part.id]?.missing.map((one) => <p key={one.what} className="pt-1 pl-[29px] text-[13px] leading-[18px] text-pretty text-ink-soft"><span className="font-semibold text-ink">Without {one.what}.</span> {one.why}</p>) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Has this part made ready as it is in this round, and hears nothing more of it once another one or a new round is asked for. */
function useMakeReady(project: string, round: string, part: string | undefined, got: (id: string, part: ReadyPart) => void, lost: (id: string, e: unknown) => void) {
  useEffect(() => {
    if (!part) return
    let live = true
    makeReady(project, part).then((it) => { if (live) got(part, it) }, (e) => { if (live) lost(part, e) })
    return () => { live = false }
  }, [project, round, part, got, lost])
}

/**
 * Publishing a system, or what is new in it: one screen for all of it. Each part is made ready here, two at a time, and nothing leaves
 * the computer. "Publish…" opens the one question in nurb's own modal, about exactly these parts.
 */
export default function PublishSystem({ projectId, state, by, face, publication, thumb: small, writer, onVideos, onAsk, onAgent, onLeave }: {
  projectId: string
  /** Changes with every build in the project: then what changed is made ready anew. */
  state: string
  by: string | null
  face?: ReactNode
  publication: SystemPublication | null
  /** A part's picture as the library has it. */
  thumb: (id: string) => string | null
  /** Who can write the texts of the parts. Left out where no AI is at hand. */
  writer?: Writer
  /** Makes the videos anew that these parts would lose, and says which one it is at. */
  onVideos?: (parts: string[], say: (doing: string) => void) => Promise<void>
  onAsk: (about: SystemAsk) => Promise<void>
  onAgent?: (text: string) => void
  onLeave: () => void
}) {
  const [draft, setDraft] = useState<SystemDraft | null>(null)
  const [words, setWords] = useState<SystemWords>({})
  const [found, setFound] = useState<SystemDraft["found"]>([])
  const [ready, setReady] = useState<Record<string, ReadyPart>>({})
  const [stuck, setStuck] = useState<{ says: string; ask?: string } | null>(null)
  const [trouble, setTrouble] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const [filming, setFilming] = useState<string | null>(null)
  const [view, setView] = useState<"texts" | "phone" | "computer">("phone")
  const wide = view === "computer"
  const [looking, setLooking] = useState(false)
  const [again, setAgain] = useState(0)
  const project = publication?.project ?? null
  const theirs = publication?.theirs ?? null
  const one: One = draft?.whole === "set" ? "design" : "part"
  // Designs that don't fit one another stand on their page cut out and without a shadow.
  const thumb = (id: string) => (one === "design" && small(id) ? `${systemPicture(projectId, [id])}&v=${encodeURIComponent(state)}` : small(id))
  const before = project?.latest ? project.list ?? null : null
  const update = !!before
  const start = useRef(before)
  start.current = before

  const first = useRef(true)
  useEffect(() => {
    let live = true
    setStuck(null)
    setReady({})
    fetchSystemDraft(projectId).then((got) => {
      if (!live) return
      const now = start.current
      setDraft(got)
      setFound(got.found)
      // A build changes the parts and never what somebody is typing.
      if (first.current) setWords({ ...(now ? { title: now.title, about: now.about ?? "", built: now.built ?? undefined, wishes: now.system?.wishes } : { title: got.title, ...(got.nc ? { license: "CC-BY-NC-4.0" as const } : {}) }), ...got.words, ...(now ? { license: now.license } : {}) })
      first.current = false
    }, (e) => live && setStuck({ says: said(e) }))
    return () => { live = false }
  }, [projectId, state, again])

  const texts = useTexts(projectId, draft?.parts ?? NONE, publication?.texts, writer, view === "texts", (id) => setDraft((was) => was && { ...was, parts: was.parts.map((part) => (part.id === id ? { ...part, unseen: true } : part)) }), setTrouble)

  // What there is to say about: everything the first time, and later only what is new or changed.
  const offered = useMemo(() => {
    if (!draft) return []
    if (!update && !theirs) return draft.parts
    const wanted = new Set([...(publication?.new ?? []), ...(publication?.changed ?? []), ...texts.changed])
    // What they took out, or what has a problem, is still in the list.
    return draft.parts.filter((part) => wanted.has(part.id) || !publication?.parts[part.id])
  }, [draft, publication, update, theirs, texts.changed.join()])
  // Once a fit no longer goes together with what is public, all of it goes up or nothing.
  const together = !!publication?.fits.length
  const along = offered.filter((part) => goes(part, words) || (together && !part.why && !!publication?.changed.includes(part.id)))
  const reworded = !!before && ((words.title ?? "").trim() !== before.title || (words.about ?? "") !== (before.about ?? "") || !!words.news?.trim() || !!words.photos?.length || wished(words.wishes) !== wished(before.system?.wishes))
  const whole = !theirs && (!update || publication?.whole === true || reworded)

  // Two at a time, so the first ones are there while the rest are made. A tick more, and only that one is.
  const needs = useMemo(() => [...(whole && draft ? draft.first.map((one) => one.id) : []), ...along.map((part) => part.id)], [draft, whole, along.map((part) => part.id).join()])
  const now = useRef(draft)
  now.current = draft
  const waiting = (half: number) => (draft && !stuck ? needs.find((id, at) => at % 2 === half && !ready[id]) : undefined)
  const got = useCallback((id: string, part: ReadyPart) => setReady((all) => ({ ...all, [id]: part })), [])
  const lost = useCallback((id: string, e: unknown) => {
    const ask = e instanceof ApiError ? e.ask : undefined
    // One part that can't be had stays here with its reason, and the others go on.
    if (now.current?.first.some((one) => one.id === id)) return setStuck({ says: said(e), ask })
    setDraft((was) => was && { ...was, parts: was.parts.map((part) => (part.id === id ? { ...part, why: said(e), ask: ask ?? null } : part)) })
  }, [])
  const round = `${state} ${again}`
  useMakeReady(projectId, round, waiting(0), got, lost)
  useMakeReady(projectId, round, waiting(1), got, lost)
  const made = needs.filter((id) => ready[id]).length
  const making = !draft || made < needs.length

  const waits = useRef<{ timer: number; words: SystemWords } | null>(null)
  const saving = useRef<Promise<unknown>>(Promise.resolve())
  const flush = useCallback(() => {
    const last = waits.current
    if (last) {
      waits.current = null
      clearTimeout(last.timer)
      saving.current = saving.current.catch(() => {}).then(() => keepSystemWords(projectId, last.words)).then((now) => { if (!waits.current) setFound(now) }, (e) => { setTrouble(said(e)); throw e })
      saving.current.catch(() => {})
    }
    return saving.current
  }, [projectId])
  useEffect(() => () => void flush(), [flush])
  const change = (next: Partial<SystemWords>) => {
    const now = { ...words, ...next }
    setWords(now)
    if (waits.current) clearTimeout(waits.current.timer)
    waits.current = { words: now, timer: window.setTimeout(() => void flush(), 350) }
  }

  const offline = useOffline()
  const there = draft?.parts.filter((part) => publication?.parts[part.id] || along.includes(part)) ?? []
  const marked = along.some((part) => texts.found(part).some((one) => !words.left?.includes(one.text)))
  const warned = found.filter((one) => !words.left?.includes(one.text))
  const open = [
    !theirs && !words.title?.trim() ? { id: "title", said: "it needs a name" } : null,
    warned.length ? { id: warned[0].where, said: `there’s ${exposedSaid(warned[0].what)} in the text` } : null,
    needs.some((id) => ready[id]?.exposed.some((one) => !words.left?.includes(one.text))) ? { id: "part", said: `one ${one} has something in it that you may not want to show` } : null,
    marked ? { id: "text", said: "one text has something in it that you may not want to show" } : null,
    !update && !theirs && words.built === undefined ? { id: "built", said: "say whether you’ve built it" } : null,
    !words.license ? { id: "license", said: "say what others may do with it" } : null,
    texts.writing ? { id: "texts", said: "nurb is still writing the texts" } : null,
    texts.failed && view !== "texts" && along.some((part) => texts.failed!.parts.includes(part.id) && !texts.text(part).trim()) ? { id: "texts", said: "nurb couldn’t write some of the texts" } : null,
    // Nothing goes up that nobody has read, and the first time everybody has seen that there are texts.
    along.length && (along.some((part) => part.unseen) || (!update && !theirs && !words.read)) ? { id: "texts", said: "look through the texts once" } : null,
  ].filter((one) => one !== null)
  // What everybody needs first has no tick, and is read all the same.
  const inFirst = whole ? draft?.first.flatMap((one) => { const found = ready[one.id]?.exposed.find((text) => !words.left?.includes(text.text)); return found ? [{ found, title: one.title }] : [] })[0] : undefined
  const nothing = !whole && !along.length
  const screen = useRef<HTMLDivElement>(null)
  const go = (id: string) => {
    if (id === "texts" || (id === "text" && view !== "texts")) return setView("texts")
    const at = screen.current?.querySelector<HTMLElement>(`[data-open="${id}"]`)
    at?.scrollIntoView({ block: "center" })
    at?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true })
  }
  const press = async () => {
    if (asking || making || nothing) return
    if (open.length) return go(open[0].id)
    setAsking(true)
    setTrouble(null)
    try {
      if (waits.current === null) waits.current = { words, timer: 0 }
      await Promise.all([flush(), texts.flush()])
      const parts = along.map((part) => part.id)
      await onVideos?.(parts, setFilming)
      setFilming(null)
      await onAsk({ parts, whole, stamp: await packSystem(projectId, parts, whole) })
    } catch (e) {
      const failure = e as Partial<Failure>
      setTrouble(typeof failure.says === "string" ? failure.says : said(e))
    } finally {
      setFilming(null)
      setAsking(false)
    }
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      event.preventDefault()
      if (looking) setLooking(false)
      else onLeave()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [looking, onLeave])

  const title = theirs?.title ?? (words.title?.trim() || "it")
  const shown = draft ? [...draft.first.filter((one) => !one.test), ...(update ? there : along)].map((one) => one.id) : []
  const [picture, setPicture] = useState<string | null>(null)
  const key = shown.join()
  // The old picture stays until the new one is drawn.
  useEffect(() => {
    if (!draft || theirs || draft.whole === "set") return  // each design has its own
    const url = `${systemPicture(projectId, shown)}&v=${encodeURIComponent(state)}`
    const image = new Image()
    image.onload = () => setPicture(url)
    image.src = url
    return () => { image.onload = null }
  }, [key, state, draft === null])

  const heading = theirs ? `Add to ${title}` : update ? `Update ${possessive(title)} page` : `Publish ${title}`
  const kept = one === "design" ? along.filter((part) => ready[part.id]?.nc) : []
  const news = along.filter((part) => !publication?.parts[part.id]).length
  const summary = theirs || update ? updateSaid(news, along.length - news, whole, one) : withParts(title, along.length, one)
  const label = theirs || (update && !whole) ? `Publish ${updateSaid(news, along.length - news, false, one) || `new ${one}s`}…` : update ? "Update the page…" : `Publish ${title === "it" ? "it" : title}…`
  const since = project && publicSince(project)
  const note = (part: SystemPart) => (together && publication?.changed.includes(part.id) ? "Made for the new fit" : publication?.apart.includes(part.id) ? "Public already. Its address stays." : publication?.parts[part.id] ? (update || theirs ? "Changed since you published" : "Public already. Its address stays.") : part.say)
  const fixed = (part: SystemPart) => together && !part.why && !!publication?.changed.includes(part.id)
  const list = draft && offered.length ? <PartList one={one} parts={offered} words={together ? { ...words, out: words.out?.filter((id) => !publication?.changed.includes(id)) } : words} ready={ready} thumb={thumb} note={note} fixed={fixed} onTick={(parts, on) => setAndKeep(parts, on)} onLeaveIn={(text) => change({ left: [...(words.left ?? []), text] })} onAgent={onAgent} /> : null
  function setAndKeep(parts: SystemPart[], on: boolean) {
    change(ticked(words, parts, on))
  }
  const warning = (where: "title" | "about" | "news" | "wishes") => warned.filter((one) => one.where === where).slice(0, 1).map((one) => (
    <div key={one.text} className="mt-2 flex flex-col items-start gap-2 rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-5 text-ink">
      <p>There’s {exposedSaid(one.what)} in here. Everybody could read it.</p>
      <Button onClick={() => change({ left: [...(words.left ?? []), one.text] })}>Leave it in</Button>
    </div>
  ))

  return (
    <div ref={screen} className="flex min-h-0 min-w-0 flex-1 gap-4">
      <section aria-label={heading} className="panel flex w-[328px] shrink-0 flex-col overflow-hidden xl:w-[340px]">
        <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <h2 className="min-w-0 truncate text-[15px] leading-[22px] font-semibold text-ink">{heading}</h2>
          <button type="button" onClick={onLeave} className="chrome flex shrink-0 items-center gap-1.5 rounded-[2px] text-[13px] leading-5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"><Icon name="xmark" />Leave</button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-4 py-3.5">
          {together ? <p className="rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-[19px] text-pretty text-ink">How the parts hold has changed. New parts don’t go on what people printed before, so everything goes up together.</p> : null}
          {theirs ? null : (
            <>
              <div data-open="title"><label className="flex flex-col gap-1.5"><Label>Name</Label><input value={words.title ?? ""} maxLength={80} onChange={(e) => change({ title: e.target.value })} className={clsx(input, "h-9")} /></label>{warning("title")}</div>
              <div data-open="about"><label className="flex flex-col gap-1.5"><Label>In your words</Label><textarea value={words.about ?? ""} maxLength={2000} rows={4} placeholder="What it’s for, and what you’d tell a friend about it" onChange={(e) => change({ about: e.target.value })} className={clsx(input, "field-sizing-content max-h-[240px] min-h-[84px] resize-none py-2")} /></label>{warning("about")}
                {draft?.invented && saidTwice(words.about ?? "", draft.invented) ? (
                  <div className="mt-2 flex flex-col items-start gap-2 text-[13px] leading-[19px] text-pretty text-ink-soft">
                    <p>Who invented it stands at the top of the page already.</p>
                    <Button onClick={() => change({ about: saidOnce(words.about ?? "", draft.invented!) })}>Take it out here</Button>
                  </div>
                ) : null}
              </div>
              {draft && one === "part" ? <Idea idea={draft.invented ?? null} onAgent={onAgent} /> : null}
              {update ? <div data-open="news"><label className="flex flex-col gap-1.5"><Label>What’s new?</Label><textarea value={words.news ?? ""} maxLength={200} rows={2} placeholder="One sentence for people who have it already. You can leave it out." onChange={(e) => change({ news: e.target.value.replace(/\n/g, " ") })} className={clsx(input, "resize-none py-2")} /></label>{warning("news")}</div> : null}
              <Photos add={(photo) => addSystemPhoto(projectId, photo)} shown={(name) => systemPhoto(projectId, name)} names={words.photos ?? []} onChange={(photos) => change({ photos })} onTrouble={setTrouble} />
            </>
          )}
          {theirs || one === "design" ? null : <div data-open="wishes"><Wishes wishes={words.wishes ?? []} onChange={(wishes) => change({ wishes })} />{warning("wishes")}</div>}
          {update || theirs ? null : <Built built={words.built} onChange={change} />}
          {update ? <p className="text-[13px] leading-[19px] text-pretty text-muted">New {one}s come under the same terms as {title}: {words.license === "CC-BY-NC-4.0" ? "anything but selling it" : "anything, also selling it"}.</p> : <License words={words} nc={draft?.nc === true} asks={theirs ? "What may others do with your parts?" : "What may others do with all of it?"} onChange={change} />}
          {words.license === "CC-BY-4.0" && kept.length ? <p className="text-[13px] leading-[19px] text-pretty text-ink">{listed(kept.map((part) => `“${part.title}”`))} {kept.length === 1 ? "stays" : "stay"} “Anything but selling it”, because {kept.length === 1 ? "it’s" : "they’re"} made from a design with those terms.</p> : null}
        </div>
      </section>

      <section aria-label="Preview" className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-10 shrink-0 items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-[14px] leading-5 font-semibold text-ink">{view === "texts" ? `What people read about each ${one}` : theirs ? `These go on the page of ${title}` : update ? "Preview. Everybody still sees the old one." : "Preview. Nobody else sees this yet."}</h2>
          <SegmentedControl fit label="Show" value={view} onValueChange={(value) => setView(value as typeof view)} options={[{ value: "texts", label: "Texts" }, ...(theirs ? [{ value: "phone", label: "Parts" }] : [{ value: "phone", label: "Phone" }, { value: "computer", label: "Computer" }])]} />
        </div>
        {view === "texts" ? (
          <PartTexts
            one={one}
            parts={there}
            text={texts.text}
            found={(part) => texts.found(part).filter((one) => !words.left?.includes(one.text))}
            thumb={thumb}
            writer={writer}
            writing={texts.writing}
            wrote={texts.wrote}
            failed={texts.failed}
            onChange={texts.change}
            onWrite={(parts) => void texts.write(parts)}
            onLeaveIn={(text) => change({ left: [...(words.left ?? []), text] })}
            onSeen={() => {
              if (!words.read) change({ read: true })
              if (!draft?.parts.some((part) => part.unseen)) return
              void textsSeen(projectId).catch(() => {})
              setDraft((was) => was && { ...was, parts: was.parts.map((part) => ({ ...part, unseen: false })) })
            }}
          />
        ) : theirs ? (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-6 overflow-y-auto pt-2 xl:grid-cols-3">
            {along.map((part) => <li key={part.id}><span className="panel grid h-[158px] place-items-center">{thumb(part.id) ? <img src={thumb(part.id)!} alt="" className="max-h-[122px] max-w-[80%]" /> : null}</span><span className="mt-2.5 block text-[16px] leading-[22px] font-semibold text-ink">{part.title}</span><span className="block text-[14px] leading-5 text-on-stage-muted">{part.say}</span></li>)}
          </ul>
        ) : (
          <Preview wide={wide}>{draft ? <PublishedSystem wide={wide} words={words} draft={draft} parts={update ? there : along} by={by} face={face} picture={picture} thumb={thumb} sizes={(id) => ready[id]?.sizes ?? []} tools={[...new Set([...(update ? before?.tools ?? [] : []), ...along.flatMap((part) => ready[part.id]?.tools ?? [])])]} photos={(words.photos ?? []).map((name) => systemPhoto(projectId, name))} /> : null}</Preview>
        )}
      </section>

      <section aria-label="What goes along" className="panel flex w-[288px] shrink-0 flex-col overflow-hidden xl:w-[320px]">
        <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pt-3.5 pb-4">
          <h3 className="flex shrink-0 items-baseline justify-between text-[14px] leading-5 font-semibold text-ink">Everybody can take these{made ? <button type="button" aria-label="Look at the files" className={link} onClick={() => setLooking(true)}>Look</button> : null}</h3>
          {whole && draft?.first.length ? <p className="shrink-0 text-[13px] leading-[19px]"><span className="block font-semibold text-ink">{draft.first.map((one, n) => (one.test ? "the test print" : `${n ? "" : "The "}${lower(one.title)}`)).join(" and ")}</span><span className="block text-muted">What everybody needs first</span></p> : null}
          {inFirst ? <div data-open="part" className="shrink-0"><Exposed found={inFirst.found} title={inFirst.title} onAgent={onAgent} onLeaveIn={(text) => change({ left: [...(words.left ?? []), text] })} /></div> : null}
          {list}
          <Empty parts={there.filter((part) => draft?.empty?.includes(part.id))} onAgent={onAgent} />
          <div className="shrink-0">
            <h3 className="text-[14px] leading-5 font-semibold text-ink">Doesn’t go along</h3>
            <ul className="text-[13px] leading-[21px] text-ink-soft"><li>Your printer and your own fit</li><li>What you have printed</li><li>Your chats, photos and notes</li></ul>
          </div>
        </div>
        <footer className="flex shrink-0 flex-col gap-2.5 border-t border-line p-4">
          <Button variant="accent" className={clsx("h-11! text-[14px]! tabular-nums", (making || asking) && "text-ink!")} disabled={making || asking || !!stuck || nothing} onClick={() => void press()}>
            {(making && !stuck) || asking ? <Icon name="loader" className="motion-safe:animate-spin" /> : null}
            <span className="min-w-0 truncate">{filming ?? (asking ? "One moment…" : null) ?? ( making && !stuck ? `Getting it ready${needs.length ? `, ${made} of ${needs.length}` : ""}` : label)}</span>
          </Button>
          {stuck ? (
            <div role="alert" className="flex flex-col items-start gap-2.5 text-[13px] leading-5 text-pretty text-ink">
              <p>{stuck.says}</p>
              <div className="flex flex-wrap gap-2">{stuck.ask && onAgent ? <Button variant="ink" onClick={() => onAgent(stuck.ask!)}>Ask nurb to change that</Button> : null}<Button onClick={() => setAgain(again + 1)}>Try again</Button></div>
            </div>
          ) : (
            <p role="status" className={clsx("text-[13px] leading-5 text-pretty", trouble ? "text-fail" : open.length || offline ? "text-ink" : "text-muted")}>
              {trouble ?? (asking ? "Nothing is public yet. nurb asks once more."
                : nothing ? (offered.length ? `Tick at least one ${one}.` : "Nothing is different from the page yet.")
                : open.length ? `${making ? "Meanwhile" : "Still open"}: ${open[0].said}.`
                : offline ? "You’re offline. You can publish it once you’re back."
                : `${summary}. nurb asks once more.${update && since ? ` Until then, everybody keeps seeing the one from ${since}.` : ""}`)}
            </p>
          )}
        </footer>
      </section>
      {looking ? <Files draft={draft!} ready={ready} ids={needs} onClose={() => setLooking(false)} /> : null}
    </div>
  )
}

const KINDS: Record<string, string> = { "3mf": "Print file", stl: "One piece by itself", "cut-list": "Cut list", steps: "Building steps", "true-size": "Pattern at true size", shopping: "Shopping list", wiring: "Wiring", board: "Circuit board", code: "Code for its board", licenses: "Licenses", svg: "Drawing", dxf: "Drawing" }

/** Every file that would go along, by part. */
function Files({ draft, ready, ids, onClose }: { draft: SystemDraft; ready: Record<string, ReadyPart>; ids: string[]; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)
  useEffect(() => dialog.current?.focus(), [])
  const titles = new Map([...draft.first, ...draft.parts].map((one) => [one.id, one.title]))
  return createPortal(
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-8" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-label="What everybody can take" tabIndex={-1} className="panel flex max-h-full w-[520px] flex-col outline-none">
        <header className="flex h-11 shrink-0 items-center justify-between border-b border-line px-4"><h2 className="text-[15px] leading-[22px] font-semibold text-ink">What everybody can take</h2><button type="button" aria-label="Close" onClick={onClose} className="chrome grid size-7 place-items-center rounded-[4px] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"><Icon name="xmark" /></button></header>
        <ul className="min-h-0 overflow-y-auto px-4 py-1">
          {ids.filter((id) => ready[id]).map((id) => (
            <li key={id} className="border-line-soft py-2.5 text-[13px] leading-[19px] not-first:border-t">
              <p className="font-semibold text-ink">{titles.get(id)}</p>
              <p className="text-pretty text-muted">{ready[id].fixed ?? "The design, so they can change a copy of their own"}</p>
              {ready[id].files.map((file) => <p key={file.path} className="flex justify-between gap-3 text-ink-soft"><span className="min-w-0 truncate">{KINDS[file.kind] ?? file.path}{file.size ? `, ${file.size}` : ""}</span><span className="shrink-0 text-muted tabular-nums">{file.bytes < 1048576 ? `${Math.max(1, Math.round(file.bytes / 1024))} KB` : `${(file.bytes / 1048576).toFixed(1)} MB`}</span></p>)}
              {ready[id].missing.map((one) => <p key={one.what} className="text-pretty text-muted">Without {one.what}. {one.why}</p>)}
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body
  )
}

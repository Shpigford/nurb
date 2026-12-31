import clsx from "clsx"
import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { Button, formatBbox, Icon, SegmentedControl, useIsDark } from "@nurb/ui"
import {
  addPublishPhoto, ApiError, fetchPagePlan, fetchPublishable, fetchPublishWords, keepPublishWords, lookInto, packPublication, publicPicture, publishPhoto, scanPicture,
  publishPicture, type Exposed, type PagePlan, type Publishable, type PublishFile, type PublishWords,
} from "./api"
import type { Doing } from "./progress"
import { usePageVideo, type PageVideo } from "./pageVideo"
import PublishedPage from "./PublishedPage"
import { possessive } from "./systemPublishing"
import { askPlainer, askToDraw, changes, exposedSaid, fileRows, openSaid, publicSince, scanChoice, scanSaid, scansPublic, stillOpen, takeOut, type Failure, type Open, type Publication } from "./publishing"

const said = (failure: unknown) => (failure instanceof Error ? failure.message : String(failure))
const MOST_PHOTOS = 8
export const input = "w-full rounded-[4px] border border-panel-edge bg-ground px-3 text-[14px] leading-5 text-ink placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_1px_var(--color-accent)] focus:outline-none"
export const link = "chrome shrink-0 rounded-[2px] text-[13px] leading-5 font-medium text-ink underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"

/** The computer has no connection at all. A press still tries, because only the site's answer is sure. */
export function useOffline() {
  const [offline, setOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const look = () => setOffline(!navigator.onLine)
    window.addEventListener("online", look)
    window.addEventListener("offline", look)
    return () => {
      window.removeEventListener("online", look)
      window.removeEventListener("offline", look)
    }
  }, [])
  return offline
}

/**
 * Publishing a design, or a new version of it: what the person says about it, the page as others would see it, and
 * everything that would go along. Nothing here leaves the computer. "Publish…" opens the last question in the app's own
 * modal, and only a yes there makes anything public.
 */
export default function PublishScreen({ partId, buildId, picture, unit, system, notice, by, face, publication, doing, onAsk, onAgent, onMake, onLeave }: {
  partId: string
  /** Somebody else's system that it is made for: it goes on that page, on the same terms unless they say something else. */
  system?: { id: string; title: string; license: PublishWords["license"] | null }
  /** Why they see this first. */
  notice?: string
  /** The build on screen: with another one the files are made anew. */
  buildId?: string
  /** The design as the library shows it. */
  picture: string | null
  unit: "in" | "mm"
  /** The name on the page, once somebody has one. */
  by: string | null
  /** Their photo or letter, as it stands beside that name. */
  face?: ReactNode
  publication: Publication | null
  /** What the engine is busy with. */
  doing: Doing | null
  /** The last question about exactly this list. Rejects with a Failure. */
  onAsk: (mark: string) => Promise<void>
  /** Hands the agent something to change in the design. */
  onAgent?: (text: string) => void
  /** To where machines are picked, for a file that needs one. */
  onMake?: () => void
  onLeave: () => void
}) {
  // The library's drawing has a pool of shade under it, which is another one on a dark page.
  const shade = useIsDark() ? "&theme=dark" : ""
  const [words, setWords] = useState<PublishWords | null>(null)
  const [found, setFound] = useState<Exposed[]>([])
  const [ready, setReady] = useState<Publishable | null>(null)
  const [plan, setPlan] = useState<PagePlan | null>(null)
  const [stuck, setStuck] = useState<string | null>(null)
  // What the agent can be asked to do about it.
  const [help, setHelp] = useState<string | null>(null)
  const [trouble, setTrouble] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const [wide, setWide] = useState(false)
  const [looking, setLooking] = useState<Look | null>(null)
  const [again, setAgain] = useState(0)

  const project = publication?.project ?? null
  const before = project?.shown ? project.list ?? null : null
  const update = !!before

  // What was typed last, or what is public, or the design's own name.
  // The file that goes along, as soon as there is one. Until then the library's.
  const drawing = ready ? publishPicture(partId, ready.run_id, "picture.png") : picture && picture + shade
  const start = useRef(before)
  start.current = before
  useEffect(() => {
    let live = true
    setWords(null)
    setScan(null)
    fetchPublishWords(partId).then(
      (kept) => {
        if (!live) return
        const now = start.current
        const base: PublishWords = now ? { title: now.title, about: now.about ?? "", license: now.license, built: now.built ?? undefined } : { title: kept.title, license: system?.license ?? undefined }
        setWords({ ...base, ...kept.words, ...(now ? { license: kept.words.license ?? now.license } : {}) })
        setFound(kept.found)
      },
      (e) => live && setStuck(said(e))
    )
    return () => { live = false }
  }, [partId])

  // The question about a scan stays on the screen while the files are made anew after it.
  const [scan, setScan] = useState<{ run: string; is: NonNullable<Publishable["scan"]> } | null>(null)
  const choice = words && scan ? scanChoice(words, publication, update, scan.is) : undefined
  const goesIn = scan ? choice === "in" : words?.scan === "in"
  const waiting = !words
  useEffect(() => {
    let live = true
    setReady(null)
    setPlan(null)
    setStuck(null)
    if (waiting) return
    fetchPublishable(partId, goesIn ? "in" : "out")
      .then((got) => {
        if (!live) return
        setReady(got)
        setScan(got.scan ? { run: got.run_id, is: got.scan } : null)
        return fetchPagePlan(partId, got.run_id).then((page) => { if (live) setPlan(page) })
      })
      .catch((e) => {
        if (!live) return
        setStuck(said(e))
        setHelp(e instanceof ApiError ? e.ask ?? null : null)
      })
    return () => { live = false }
  }, [partId, buildId, again, waiting, goesIn])

  // Every change is kept, a moment after the last key, and one at a time in the order they were made.
  const saving = useRef<Promise<unknown>>(Promise.resolve())
  const waits = useRef<{ timer: number; words: PublishWords } | null>(null)
  const flush = useCallback(() => {
    const last = waits.current
    if (last) {
      waits.current = null
      clearTimeout(last.timer)
      saving.current = saving.current.catch(() => {}).then(() => keepPublishWords(partId, last.words)).then(
        (now) => { if (!waits.current) setFound(now); setTrouble(null) },
        (e) => { setTrouble(said(e)); throw e }
      )
      saving.current.catch(() => {})
    }
    return saving.current
  }, [partId])
  useEffect(() => () => void flush(), [flush])
  const change = (next: Partial<PublishWords>) => {
    if (!words) return
    const now = { ...words, ...next }
    setWords(now)
    if (waits.current) clearTimeout(waits.current.timer)
    waits.current = { words: now, timer: window.setTimeout(() => void flush(), 350) }
  }

  // Done is all of it: the files, and the page with its pictures.
  const done = !!ready && !!plan
  // Only a design with steps on its page can have one.
  const video = usePageVideo({ partId, run: (plan?.steps?.length && ready?.run_id) || null, title: words?.title?.trim() ?? "", on: words?.video !== false, kept: ready?.video ?? null })
  const making = !done && !stuck
  // The engine doesn’t say everything it does, and some of it takes a while.
  const now = doing ?? { what: ready ? "Drawing the page" : "Making the files", count: null }
  const offline = useOffline()
  const open = useMemo(() => (words ? stillOpen(words, found, ready, update, choice) : []), [words, found, ready, update, choice])
  const left = new Set(words?.left)
  const leaveIn = (text: string) => change({ left: [...left, text] })
  const warned = (words && found.filter((one) => !left.has(one.text))) || []

  const screen = useRef<HTMLDivElement>(null)
  const go = (to: Open) => {
    const at = screen.current?.querySelector<HTMLElement>(`[data-open="${to.id}"]`)
    at?.scrollIntoView({ block: "center" })
    ;(at?.querySelector<HTMLElement>("input, textarea, button") ?? at)?.focus({ preventScroll: true })
  }
  const press = async () => {
    if (!words || !done || asking) return
    if (open.length) return go(open[0])
    setAsking(true)
    setTrouble(null)
    try {
      await flush()
      await onAsk(await packPublication(partId, ready.run_id, before?.from, video.state === "making" ? "late" : video.state === "failed" || video.state === "slow" ? video.state : undefined, system?.id ?? before?.for?.system))
    } catch (e) {
      const failure = e as Partial<Failure>
      setTrouble(typeof failure.says === "string" ? failure.says : said(e))
    } finally {
      setAsking(false)
    }
  }

  // A file or a design that is looked at lies over the page, and Escape leaves that first.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      event.preventDefault()
      if (looking) setLooking(null)
      else onLeave()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [looking, onLeave])

  const size = (mm: number[]) => `${formatBbox(mm, unit)} ${unit}`
  const goes = plan?.steps?.length && words && (video.state !== "none" || words.video === false) ? <Video video={video} out={words.video === false} onOut={(out) => change({ video: out ? false : undefined })} /> : null
  const fields = words ? <Fields partId={partId} video={update ? null : goes} words={words} nc={system?.license === "CC-BY-NC-4.0" || !!ready?.sources.some((one) => one.license === "CC-BY-NC-4.0")} warned={warned} update={update} onChange={change} onLeaveIn={leaveIn} onTrouble={setTrouble} /> : null
  const rows = ready ? fileRows(ready.files) : []
  const exposed = ready?.exposed.filter((one) => !left.has(one.text)) ?? []
  const since = project && publicSince(project)
  // Without its steps others may not be able to build it, so that is said where they press and not in the list.
  const noSteps = ready?.lost.find((one) => one.what === "Building steps")
  const lost = ready?.lost.filter((one) => one !== noSteps) ?? []

  return (
    <div ref={screen} className="flex min-h-0 min-w-0 flex-1 gap-4">
      <section aria-label={update ? "Update the page" : "Publish"} className="panel flex w-[328px] shrink-0 flex-col overflow-hidden xl:w-[356px]">
        <header className="flex h-11 shrink-0 items-center justify-between border-b border-line px-4">
          <h2 className="text-[15px] leading-[22px] font-semibold text-ink">{update ? (publication?.changed ? "Changed since you published" : "Update the page") : system ? `Add it to ${possessive(system.title)} page` : "Publish"}</h2>
          <button type="button" onClick={onLeave} className="chrome flex items-center gap-1.5 rounded-[2px] text-[13px] leading-5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"><Icon name="xmark" />Leave</button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-3.5">
          {notice ? <p className="rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-5 text-pretty text-ink">{notice}</p> : null}
          {before && words ? <Compared partId={partId} before={before} words={words} ready={ready} picture={drawing} size={size} onNews={(news) => change({ news })}>{fields}</Compared> : fields}
          {update ? goes : null}
        </div>
      </section>

      <section aria-label="Preview" className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-10 shrink-0 items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-[14px] leading-5 font-semibold text-ink">{update ? "Preview. Everybody still sees the old one." : "Preview. Nobody else sees this yet."}</h2>
          <SegmentedControl fit label="Preview as on" value={wide ? "computer" : "phone"} onValueChange={(value) => setWide(value === "computer")} options={[{ value: "phone", label: "Phone" }, { value: "computer", label: "Computer" }]} />
        </div>
        <Preview wide={wide}>
          <PublishedPage partId={partId} wide={wide} words={words ?? {}} by={by} face={face} ready={ready} plan={plan} doing={making ? now : null} unit={unit} video={video.state === "ready" ? video : null} picture={drawing ? <img src={drawing} alt="" className="absolute inset-0 size-full object-contain" /> : null} />
        </Preview>
      </section>

      <section aria-label="What goes along" className="panel flex w-[256px] shrink-0 flex-col overflow-hidden xl:w-[288px]">
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
          {stuck ? null : (
            <div className="flex flex-col gap-3">
              <h3 className="text-[14px] leading-5 font-semibold text-ink">Everybody can take these</h3>
              <Row title={update ? "The new design" : "The design"} note={ready?.fixed ?? (!ready && choice === "out" ? "They can print it, but not change it" : "So they can change a copy of their own")} onLook={ready ? () => setLooking({ kind: "design", title: "The design" }) : undefined} />
              {scan ? (
                <ScanQuestion picture={scanPicture(partId, scan.run)} names={scan.is.names} needed={scan.is.needed} choice={choice} was={update && scansPublic(publication, scan.is)} onChoice={(scan) => change({ scan })}
                  onDraw={onAgent && (() => onAgent(askToDraw(scan.is.names)))} />
              ) : null}
              {ready?.help && onAgent ? <Button className="self-start" onClick={() => onAgent(ready.help!)}>Ask nurb to change that</Button> : null}
              {ready?.asks.length ? (
                <p className="text-[13px] leading-5 text-pretty text-muted">
                  Others are asked before this opens, because its code can do more than draw a design.{" "}
                  {onAgent ? <button type="button" className={link} onClick={() => onAgent(askPlainer(ready.asks))}>Ask your AI to change that</button> : "Ask your AI to change that"}, and it opens with one click.
                </p>
              ) : null}
              {exposed.length ? (
                <div data-open="design" className="flex flex-col gap-2 rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-5 text-ink">
                  <p>There’s {exposedSaid(exposed[0].what)} in the design, in {exposed[0].where}: <b className="font-semibold break-all">{exposed[0].text}</b>. Everybody could read it.</p>
                  <div className="flex flex-wrap gap-2">
                    {onAgent ? <Button variant="ink" onClick={() => onAgent(`Take "${exposed[0].text}" out of the design. I want to publish it, and everybody could read that.`)}>Ask nurb to take it out</Button> : null}
                    <Button onClick={() => leaveIn(exposed[0].text)}>Leave it in</Button>
                  </div>
                </div>
              ) : null}
              {rows.map((row) => <Row key={row.id} title={row.title} note={sameAs(row.files, before?.files) ? "The same as before" : `${update ? "New. " : ""}${row.note}`} onLook={() => setLooking({ kind: "files", title: row.title, files: row.files })} />)}
              {ready ? null : <p className="text-[13px] leading-5 text-muted">The files are being made.</p>}
              {update ? <p className="text-[13px] leading-5 text-muted">What others may do with it stays the way you chose.</p> : null}
              {lost.length ? (
                <div className="flex flex-col gap-1.5 text-[13px] leading-5">
                  <p className="font-medium text-ink">There’s no file for</p>
                  {lost.map((one) => (
                    <p key={one.what + one.why} className="text-muted">{one.what}: {one.why} {one.in_make && onMake ? <button type="button" className={link} onClick={onMake}>Pick it in Make</button> : null}</p>
                  ))}
                </div>
              ) : null}
            </div>
          )}
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[14px] leading-5 font-semibold text-ink">Doesn’t go along</h3>
            <ul className="text-[13px] leading-[22px] text-ink-soft">
              {scan && choice !== "in" && !scan.is.needed ? <li>{scanSaid(scan.is.names)}</li> : null}
              <li>Your chats</li>
              <li>Your tools and machines</li>
              <li>All your other parts and projects</li>
              <li className="flex items-baseline justify-between gap-2">Your notes in the design{ready?.notes.length ? <button type="button" aria-label="Look at your notes" className={link} onClick={() => setLooking({ kind: "notes", title: "These notes stay here" })}>Look</button> : null}</li>
            </ul>
          </div>
        </div>
        <footer className="flex shrink-0 flex-col gap-2.5 border-t border-line p-4">
          {noSteps && !stuck ? <p className="rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-5 text-pretty text-ink">The PDF with the building steps doesn’t go along. {noSteps.why}</p> : null}
          {/* Whatever keeps them from publishing is said here, where they look for it. */}
          <Button variant="accent" className={clsx("h-11! text-[14px]! tabular-nums", (making || asking) && "text-ink!")} disabled={!done || !words || asking} onClick={() => void press()}>
            {asking || making ? <Icon name="loader" className="motion-safe:animate-spin" /> : null}
            {asking ? "One moment…" : making ? `Getting it ready${now.count ? `, ${now.count}` : ""}` : update ? "Update…" : system ? `Add it to ${possessive(system.title)} page…` : "Publish…"}
          </Button>
          {stuck ? (
            <div role="alert" className="flex flex-col items-start gap-2.5 text-[13px] leading-5 text-pretty text-ink">
              <p>{stuck}</p>
              <div className="flex flex-wrap gap-2">
                {help && onAgent ? <Button variant="ink" onClick={() => onAgent(help)}>Ask nurb to make it smaller</Button> : null}
                <Button onClick={() => setAgain(again + 1)}>Try again</Button>
              </div>
            </div>
          ) : <p role="status" className={clsx("text-[13px] leading-5 text-pretty", trouble ? "text-fail" : open.length || making || offline ? "text-ink" : "text-muted")}>
            {trouble ?? (asking
              ? "Nothing is public yet. nurb asks once more."
              : making ? `${now.what}. ${open.length ? `Meanwhile, ${openSaid(open).replace(/^./, (first) => first.toLowerCase())}` : `You can ${update ? "update" : "publish"} it as soon as it’s done.`}`
              : open.length ? openSaid(open)
              : video.state === "making" ? `The video isn’t done yet. If you ${update ? "update" : "publish"} it now, it goes without one.`
              : offline ? `You’re offline. You can ${update ? "update" : "publish"} it once you’re back.`
              : update ? (since ? `Until then, everybody keeps seeing the one from ${since}.` : "Until then, everybody keeps seeing the old one.")
              : `nurb asks once more.${by ? "" : " You also create your profile then."}`)}
          </p>}
        </footer>
      </section>
      {looking && ready ? <Looking partId={partId} ready={ready} look={looking} onClose={() => setLooking(null)} /> : null}
    </div>
  )
}

const sameAs = (now: PublishFile[], before?: PublishFile[]) => !!before && now.every((file) => file.sha256 && before.some((old) => old.sha256 === file.sha256))

/** Whether somebody's own scan goes along with the design that is built from it. It starts on what gives nothing away. */
function ScanQuestion({ picture, names, needed, choice, was, onChoice, onDraw }: {
  picture: string
  names: (string | null)[]
  /** The design can't go along without it, so nothing is chosen for them. */
  needed: boolean
  choice: "in" | "out" | undefined
  /** The public version has it. */
  was: boolean
  onChoice: (choice: "in" | "out") => void
  onDraw?: () => void
}) {
  const answer = (value: "in" | "out", label: string) => (
    <button type="button" aria-pressed={choice === value} onClick={() => onChoice(value)} className={clsx("chrome h-9 rounded-[4px] border text-[14px] leading-5 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", choice === value ? "border-ink font-medium shadow-[inset_0_0_0_0.5px_var(--color-ink)]" : "border-panel-edge hover:border-ink-soft")}>{label}</button>
  )
  const own = names.length === 1 && names[0] ? `the ${names[0]}` : "it"
  return (
    <div data-open="scan" role="group" aria-label={scanSaid(names)} className="flex flex-col gap-2.5">
      <div className="flex items-center gap-3">
        <div className="grid h-[60px] w-[72px] shrink-0 place-items-center rounded-[4px] bg-raised"><img src={picture} alt="" className="max-h-12 max-w-[60px]" /></div>
        <div className="min-w-0 text-[13px] leading-[19px]">
          <p className="font-semibold text-pretty text-ink">{scanSaid(names)}</p>
          <p className="text-pretty text-muted">{choice === "in" ? `Everybody can open ${names.length > 1 ? "them" : "it"}` : needed ? "The design can’t go along without it" : "The design is built from it"}</p>
        </div>
      </div>
      {needed ? (
        <div className="flex flex-col gap-2">
          {answer("in", "Leave it in")}
          {onDraw ? <Button onClick={onDraw}>{`Ask nurb to draw ${own}`}</Button> : null}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {answer("out", "Leave it out")}
          {answer("in", "Leave it in")}
        </div>
      )}
      {was && choice === "out" ? <p className="text-[13px] leading-[19px] text-pretty text-muted">Versions you published before keep it.</p> : null}
    </div>
  )
}

export function Row({ title, note, onLook }: { title: string; note: string; onLook?: () => void }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="min-w-0 flex-1 text-[13px] leading-[19px]">
        <p className="font-semibold text-ink">{title}</p>
        {note ? <p className="text-pretty text-muted">{note}</p> : null}
      </div>
      {onLook ? <button type="button" aria-label={`Look at ${title}`} className={link} onClick={onLook}>Look</button> : null}
    </div>
  )
}

/** The page at its real width, made smaller when the stage has less room for it. */
export function Preview({ wide, children }: { wide: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)
  useEffect(() => {
    if (!box.current) return
    const seen = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width))
    seen.observe(box.current)
    return () => seen.disconnect()
  }, [])
  const width = wide ? 1200 : 390
  const zoom = room ? Math.min(1, room / (width + 2)) : 1
  return (
    <div ref={box} className="flex min-h-0 flex-1 justify-center pt-1">
      <div tabIndex={0} aria-label="The page" className="h-full overflow-x-hidden overflow-y-auto rounded-t-[12px] border border-b-0 border-panel-edge bg-ground focus-visible:outline-2 focus-visible:outline-accent" style={{ width: Math.floor((width + 2) * zoom) }}>
        <div style={{ width, zoom, minHeight: "100%" }}>{children}</div>
      </div>
    </div>
  )
}

function Fields({ partId, words, video, nc, warned, update, onChange, onLeaveIn, onTrouble }: {
  partId: string
  words: PublishWords
  /** Whether a video goes along. In an update it stands outside, where nobody has to press Change to see it. */
  video: ReactNode
  /** It was made from something nobody may sell, so nobody may sell this either. */
  nc: boolean
  warned: Exposed[]
  update: boolean
  onChange: (next: Partial<PublishWords>) => void
  onLeaveIn: (text: string) => void
  onTrouble: (why: string | null) => void
}) {
  const at = (where: string) => warned.filter((one) => one.where === where)
  const warning = (where: "title" | "about" | "news") => at(where).slice(0, 1).map((one) => (
    <div key={one.text} data-open="words" className="mt-2 flex flex-col gap-2 rounded-[6px] bg-warn-wash px-3 py-2.5 text-[13px] leading-5 text-ink">
      <p>There’s {exposedSaid(one.what)} in here. Everybody could read it.</p>
      <div className="flex gap-2">
        <Button variant="ink" onClick={() => onChange({ [where]: takeOut(words[where] ?? "", one.text) })}>Take it out</Button>
        <Button onClick={() => onLeaveIn(one.text)}>Leave it in</Button>
      </div>
    </div>
  ))
  return (
    <>
      <div data-open="title">
        <label className="flex flex-col gap-1.5"><Label>Name</Label><input value={words.title ?? ""} maxLength={80} onChange={(e) => onChange({ title: e.target.value })} className={clsx(input, "h-9")} /></label>
        {warning("title")}
      </div>
      <div>
        <label className="flex flex-col gap-1.5"><Label>In your words</Label><textarea value={words.about ?? ""} maxLength={2000} rows={4} placeholder="What it’s for, and what you’d tell a friend about it" onChange={(e) => onChange({ about: e.target.value })} className={clsx(input, "field-sizing-content max-h-[240px] min-h-[84px] resize-none py-2")} /></label>
        {warning("about")}
      </div>
      <Photos add={(photo) => addPublishPhoto(partId, photo)} shown={(name) => publishPhoto(partId, name)} names={words.photos ?? []} onChange={(photos) => onChange({ photos })} onTrouble={onTrouble} />
      {video}
      {update ? null : (
        <>
          <Built built={words.built} onChange={onChange} />
          <License words={words} nc={nc} onChange={onChange} />
        </>
      )}
    </>
  )
}

export function Built({ built, onChange }: { built?: boolean; onChange: (next: { built: boolean }) => void }) {
  return (
    <fieldset data-open="built" className="flex flex-col">
      <legend className="mb-1.5"><Label>Have you built it?</Label></legend>
      <div className="grid grid-cols-2 gap-2">
        {([[true, "Yes, I built it"], [false, "Not yet"]] as const).map(([value, label]) => (
          <button key={label} type="button" aria-pressed={built === value} onClick={() => onChange({ built: value })} className={clsx("chrome h-9 rounded-[4px] border text-[14px] leading-5 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", built === value ? "border-ink font-medium shadow-[inset_0_0_0_0.5px_var(--color-ink)]" : "border-panel-edge hover:border-ink-soft")}>{label}</button>
        ))}
      </div>
    </fieldset>
  )
}

export function License({ words, nc, asks = "What may others do with it?", onChange }: { words: PublishWords; nc: boolean; asks?: string; onChange: (next: Partial<PublishWords>) => void }) {
  return (
    <fieldset data-open="license" className="flex flex-col">
      <legend className="mb-1.5"><Label>{asks}</Label></legend>
      <div className="flex flex-col gap-2">
        {([
          ["CC-BY-4.0", "Anything, also selling it", "They may sell what they make and changed plans, if they name you. CC BY 4.0"],
          ["CC-BY-NC-4.0", "Anything but selling it", "Not what they make, not the plans. They have to name you. CC BY-NC 4.0"],
        ] as const).map(([value, title, note]) => (
          <label key={value} className={clsx("flex gap-2.5 rounded-[6px] border px-3 py-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent", words.license === value ? "border-ink shadow-[inset_0_0_0_0.5px_var(--color-ink)]" : "border-panel-edge hover:border-ink-soft")}>
            <input type="radio" name="license" disabled={nc && value === "CC-BY-4.0"} checked={words.license === value} onChange={() => onChange({ license: value })} className="mt-0.5 size-[18px] shrink-0 accent-ink outline-none" />
            <span className="min-w-0"><span className="block text-[14px] leading-5 font-medium text-ink">{title}</span><span className="block text-[13px] leading-[19px] text-muted">{nc && value === "CC-BY-4.0" ? "Not possible here: you made this from a project that nobody may sell." : note}</span></span>
          </label>
        ))}
      </div>
      <p className="mt-2 text-[13px] leading-5 text-muted">You can’t take this back from people who have a copy.</p>
    </fieldset>
  )
}

export const Label = ({ children }: { children: ReactNode }) => <span className="text-[14px] leading-5 font-semibold text-ink">{children}</span>

export function Photos({ add: send, shown, names, onChange, onTrouble }: { /** Keeps it and says its name. */ add: (photo: Blob) => Promise<string>; /** Its address. */ shown: (name: string) => string; names: string[]; onChange: (names: string[]) => void; onTrouble: (why: string | null) => void }) {
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  const add = async (files: File[]) => {
    setBusy(true)
    onTrouble(null)
    let all = names
    try {
      for (const file of files.slice(0, MOST_PHOTOS - names.length)) {
        const name = await send(file)
        if (!all.includes(name)) all = [...all, name]
      }
    } catch (e) {
      onTrouble(said(e))
    }
    setBusy(false)
    if (all !== names) onChange(all)
  }
  const drop = {
    onDragOver: (event: DragEvent) => { event.preventDefault(); setOver(true) },
    onDragLeave: () => setOver(false),
    onDrop: (event: DragEvent) => { event.preventDefault(); setOver(false); void add([...event.dataTransfer.files]) },
  }
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{names.length > 1 ? "Photos" : "Photo"}</Label>
      {names.length ? (
        <ul className="grid grid-cols-3 gap-2">
          {names.map((name, n) => (
            <li key={name} className="relative">
              <img src={shown(name)} alt={`Photo ${n + 1}`} className="aspect-4/3 w-full rounded-[4px] object-cover" />
              <button type="button" aria-label={`Take photo ${n + 1} out`} title="Take it out" onClick={() => onChange(names.filter((one) => one !== name))} className="absolute top-1 right-1 grid size-6 place-items-center rounded-[3px] bg-ground text-ink shadow-[var(--shadow-control)] focus-visible:outline-2 focus-visible:outline-accent"><Icon name="xmark" /></button>
            </li>
          ))}
        </ul>
      ) : null}
      {names.length < MOST_PHOTOS ? (
        <button type="button" disabled={busy} onClick={() => picker.current?.click()} {...drop} className={clsx("chrome flex items-center gap-3 rounded-[6px] border border-dashed p-2 text-left text-[13px] leading-5 text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", over ? "border-accent" : "border-panel-edge hover:border-ink-soft")}>
          <span className={clsx("grid shrink-0 place-items-center rounded-[4px] bg-raised text-ink", names.length ? "h-7 w-9" : "h-12 w-16")}><Icon name="camera" /></span>
          {busy ? "Getting it ready…" : names.length ? "Add another" : "Drop one here, or choose. You don’t need one: nurb’s drawing stands in."}
        </button>
      ) : null}
      {names.length ? <p className="text-[13px] leading-5 text-muted">nurb takes out where and when it was taken.</p> : null}
      <input ref={picker} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => { void add([...(event.target.files ?? [])]); event.target.value = "" }} />
    </div>
  )
}

/** The video at the top of the page: how far it is, or how it came out, and whether it goes along. */
function Video({ video, out, onOut }: { video: PageVideo; out: boolean; onOut: (out: boolean) => void }) {
  const dark = useIsDark()
  const { state } = video
  const note = out ? "Left out. The page shows the picture."
    : state === "ready" ? "People can play it on the page. It shows how the pieces go together."
    : state === "failed" ? `${video.why} The page shows the picture.`
    : state === "slow" ? `Making it takes about ${video.minutes} minutes on this computer, and nurb is slow meanwhile. Without it, the page shows the picture.`
    : state === "making" && video.done !== null ? `Making it, ${Math.round(video.done * 100)}%` : "Working out how the pieces go together"
  return (
    <div className="flex flex-col gap-1.5">
      <Label>Video</Label>
      <div className="flex items-center gap-3">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-[4px] bg-raised text-ink">
          {/* The finished thing, which it begins with. The web view of Linux gets a large one ready only by playing it, so it stops right at the start. */}
          {!out && state === "ready" ? <video src={dark ? video.dark : video.light} muted playsInline autoPlay onPlaying={(event) => event.currentTarget.pause()} className="size-full" /> : <Icon name={!out && state === "making" ? "loader" : "box"} className={clsx(!out && state === "making" ? "motion-safe:animate-spin" : "text-muted")} />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1 text-[13px] leading-5">
          <p role="status" className="text-pretty text-ink-soft tabular-nums">{note}</p>
          {state === "slow" && !out ? <button type="button" className={link} onClick={video.anyway}>Make it anyway</button> : out || state !== "failed" ? <button type="button" className={link} onClick={() => onOut(!out)}>{out ? "Add the video" : "Leave it out"}</button> : null}
        </div>
      </div>
    </div>
  )
}

/** What is new against what everybody sees. The words and the photo are behind Change, because mostly they stay. */
function Compared({ partId, before, words, ready, picture, size, onNews, children }: {
  partId: string
  before: NonNullable<NonNullable<Publication["project"]>["list"]>
  words: PublishWords
  ready: Publishable | null
  picture: string | null
  size: (mm: number[]) => string
  onNews: (news: string) => void
  children: ReactNode
}) {
  const [changing, setChanging] = useState(false)
  const [old, setOld] = useState(true)
  const rows = ready ? changes(before, ready, size) : []
  const files = ready ? fileRows(ready.files).filter((row) => !sameAs(row.files, before.files)).map((row) => row.title.split(",")[0].toLowerCase()) : []
  const reworded = [(words.title ?? "").trim() !== before.title ? "the name" : null, (words.about ?? "").trim() !== (before.about ?? "").trim() ? "the description" : null].filter(Boolean)
  return (
    <>
      <div className="grid grid-cols-2 gap-3.5">
        {([["Everybody sees this", old ? publicPicture(partId) : null], ["You have this", picture]] as const).map(([label, src], n) => (
          <figure key={label} className="flex flex-col gap-1.5">
            <div className="grid h-[104px] place-items-center overflow-hidden rounded-[6px] bg-stage p-2 text-[12px] leading-4 text-on-stage-muted">
              {src ? <img src={src} alt="" className="max-h-full max-w-full object-contain" onError={n ? undefined : () => setOld(false)} /> : n ? null : <span className="px-3 text-center">Published on another computer</span>}
            </div>
            <figcaption className="text-[13px] leading-[18px] font-medium text-ink">{label}</figcaption>
          </figure>
        ))}
      </div>
      <dl className="text-[14px] leading-5">
        {rows.slice(0, 8).map((row) => <Changed key={row.what} what={row.what}>{row.was ? <span className="block text-muted">Was {row.was}</span> : null}<span className="font-medium text-ink">{row.now}</span></Changed>)}
        {rows.length > 8 ? <Changed what=""><span className="text-muted">and {rows.length - 8} more pieces</span></Changed> : null}
        {ready ? <Changed what="Files"><span className="font-medium text-ink">{files.length ? `New ${files.join(", ")}` : "The same"}</span></Changed> : null}
        <Changed what="Words">
          <span className="flex items-baseline justify-between gap-3"><span className="font-medium text-ink">{reworded.length ? `You changed ${reworded.join(" and ")}` : "The same"}</span>{changing ? null : <button type="button" className={link} onClick={() => setChanging(true)}>Change</button>}</span>
        </Changed>
      </dl>
      {changing ? children : null}
      <label className="flex flex-col gap-1.5">
        <Label>What’s new, in a sentence</Label>
        <input value={words.news ?? ""} maxLength={200} onChange={(e) => onNews(e.target.value)} className={clsx(input, "h-9")} />
        <span className="text-[13px] leading-5 text-muted">Shown on the page. You can leave it empty.</span>
      </label>
    </>
  )
}

const Changed = ({ what, children }: { what: string; children: ReactNode }) => (
  <div className="flex gap-3 border-t border-line-soft py-2.5"><dt className="w-[72px] shrink-0 break-words text-muted">{what}</dt><dd className="min-w-0 flex-1">{children}</dd></div>
)

type Look = { kind: "design" | "notes"; title: string } | { kind: "files"; title: string; files: PublishFile[] }

const PAPER = { letter: "US Letter", a4: "A4" }
const NOTE: Record<string, string> = { comment: "Comment", docstring: "Explanation", card: "Card", sizes: "Saved size", measurement: "How it was measured" }
const kb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

/** Everything as it would be sent, to read before a yes. */
function Looking({ partId, ready, look, onClose }: { partId: string; ready: Publishable; look: Look; onClose: () => void }) {
  const items = look.kind === "files" ? look.files.map((file) => ({ name: file.label ?? file.path, note: [file.paper && !file.label?.includes(PAPER[file.paper]) ? PAPER[file.paper] : null, kb(file.bytes)].filter(Boolean).join(", ") }))
    : look.kind === "design" ? ready.design.map((one) => ({ name: one.name, note: { part: "Shape", helper: "Used by the shape", code: "Runs on the board", file: "File", measurements: "" }[one.what] }))
    : []
  const [at, setAt] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => box.current?.focus(), [])
  const code = look.kind === "files" && look.files[at].kind === "code" ? ready.design.find((one) => one.what === "code" && look.files[at].path === `code/${one.name}.py`) : undefined
  const text = look.kind === "design" ? ready.design[at].text || `This file goes along as it is. ${kb(ready.design[at].bytes ?? 0)}.` : code?.text
  return createPortal(
    <div className="fixed inset-0 z-40 grid place-items-center bg-scrim/40 p-8" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={look.title} tabIndex={-1} className="panel flex h-full max-h-[760px] w-full max-w-[920px] flex-col overflow-hidden outline-none">
        <header className="flex h-11 shrink-0 items-center justify-between border-b border-line px-4">
          <h2 className="text-[15px] leading-[22px] font-semibold text-ink">{look.title}</h2>
          <button type="button" onClick={onClose} className="chrome flex items-center gap-1.5 text-[13px] text-muted hover:text-ink"><Icon name="xmark" />Close</button>
        </header>
        <div className="flex min-h-0 flex-1">
          {items.length > 1 ? (
            <nav aria-label="Files" className="flex w-[240px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line-soft p-2">
              {items.map((item, n) => (
                <button key={n} type="button" aria-current={n === at} onClick={() => setAt(n)} className={clsx("chrome rounded-[3px] px-2.5 py-1.5 text-left text-[13px] leading-[18px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent", n === at ? "bg-raised" : "hover:bg-raised/60")}>
                  <span className="block font-medium break-words text-ink">{item.name}</span>{item.note ? <span className="block text-muted">{item.note}</span> : null}
                </button>
              ))}
            </nav>
          ) : null}
          <div className="min-w-0 flex-1 overflow-auto p-4">
            {look.kind === "notes" ? (
              <dl className="flex flex-col gap-3 text-[13px] leading-5">
                {ready.notes.map((note, n) => <div key={n}><dt className="text-muted">{NOTE[note.what] ?? "Note"} in {note.where.replace(/_/g, " ")}</dt><dd className="break-words whitespace-pre-wrap text-ink">{note.text}</dd></div>)}
              </dl>
            ) : text !== undefined ? (
              <pre className="font-mono text-[12px] leading-[18px] break-words whitespace-pre-wrap text-ink select-text">{text}</pre>
            ) : look.kind === "files" ? <FileLook key={look.files[at].path} partId={partId} run={ready.run_id} file={look.files[at]} /> : null}
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

const FORMAT: Partial<Record<PublishFile["kind"], string>> = { "3mf": "All pieces laid out to print, for a slicer.", stl: "The shape of one piece, for a slicer.", dxf: "The outline a cutting service needs.", svg: "The outlines your machine’s program opens.", licenses: "It has to stay with the code." }

function FileLook({ partId, run, file }: { partId: string; run: string; file: PublishFile }) {
  const drawn = /\.(pdf|png)$/.test(file.path)
  const [page, setPage] = useState(1)
  const [seen, setSeen] = useState<{ pages: number; picture: string } | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    if (!drawn) return
    let live = true
    lookInto(partId, run, file.path, page).then((got) => live && setSeen(got), (e) => live && setError(said(e)))
    return () => { live = false }
  }, [partId, run, file.path, page, drawn])
  return (
    <div className="flex flex-col gap-3 text-[13px] leading-5 text-ink-soft">
      {FORMAT[file.kind] ? <p className="text-ink">{FORMAT[file.kind]}</p> : null}
      {file.note ? <p>{file.note}</p> : null}
      {error ? <p role="alert" className="text-fail">{error}</p> : null}
      {drawn && !seen && !error ? <p role="status">Opening the page…</p> : null}
      {seen ? (
        <>
          {seen.pages > 1 ? (
            <div className="flex items-center gap-3">
              <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Back</Button>
              <span>Page {page} of {seen.pages}</span>
              <Button disabled={page === seen.pages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          ) : null}
          <img src={seen.picture} alt={`Page ${page}`} className="h-auto w-full rounded-[4px] border border-line bg-white" />
        </>
      ) : null}
    </div>
  )
}

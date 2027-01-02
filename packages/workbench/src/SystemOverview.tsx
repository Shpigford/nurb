import clsx from "clsx"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Button, Icon, PartCard, SegmentedControl, useDensity, useIsDark, usePicture, words, type HardwareItem } from "@nurb/ui"
import ApproveBuild from "./ApproveBuild"
import DeletePartDialog from "./DeletePartDialog"
import MakeProject, { brokenOf } from "./MakeProject"
import { focus, heading, link, soft } from "./MakeParts"
import ProjectExport, { type ExportActions } from "./ProjectExport"
import { archivePart, deletePart, fetchRest, fetchWholeMap, plateRest, renamePart, sayPrinted, wholePicture, type Part, type SystemOf, type TestedOn, type WholeMap, type YourFit } from "./api"
import { partCard, spokenName } from "./cards"
import type { Mark } from "./mine"
import type { Way } from "./made"

type View = "all" | "printed" | "not"

/** The test print is made first and is no part of the thing. */
const isTest = (part: Part) => /fit_(test|coupon)$/.test(part.name)

const low = (name: string) => (/^[A-Z][a-z]/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name)
const several = (name: string, n: number) => (n === 1 ? low(name) : /(s|x|ch|sh)$/.test(name) ? `${low(name)}es` : `${low(name)}s`)
const listed = (all: string[]) => (all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`)
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** "13 parts and the 32 brackets they hang on." What is left to print, in one sentence. */
export function restSaid(rest: Record<string, number>, parts: Part[], system: SystemOf): string {
  const by = new Map(parts.map((part) => [part.id, part]))
  const carry = new Set(Object.values(system.parts).flatMap((one) => Object.keys(one.needs ?? {})))
  const base = system.base?.part
  const own = Object.keys(rest).flatMap((id) => by.get(id) ?? []).filter((part) => !carry.has(part.name) && part.name !== base)
  const count = (part: Part) => rest[part.id]
  const under = parts.filter((part) => rest[part.id] && (carry.has(part.name) || part.name === base))
  const things = own.length > 3 ? [`${own.length} parts`] : own.map((part) => `the ${low(spokenName(part))}`)
  if (!things.length) return upper(`${listed(under.map((part) => `${count(part)} ${several(spokenName(part), count(part))}`))}.`)
  const them = own.length === 1 ? "it" : "they"
  const named = (some: Part[]) => listed(some.map((part) => `${count(part) > 1 ? `${count(part)} ` : ""}${several(spokenName(part), count(part))}`))
  const [needed, ground] = [under.filter((part) => part.name !== base), under.filter((part) => part.name === base)]
  const besides = [...(needed.length ? [`the ${named(needed)} ${them} ${them === "it" ? "needs" : "need"}`] : []), ...(ground.length ? [`the ${named(ground)} ${them} ${them === "it" ? "stands" : "stand"} on`] : [])]
  return upper(`${listed([...things, ...besides])}.`)
}

/** How often a fit repeats: "Every 20 mm". Nothing where it goes anywhere, or differently across than away. */
export function stepSaid(steps: (number | null)[] | null | undefined, unit?: "in"): string | null {
  const some = [...new Set((steps ?? []).filter((step): step is number => !!step))]
  if (some.length !== 1) return null
  return `Every ${unit ? `${+(some[0] / 25.4).toFixed(3)} in` : `${+some[0].toFixed(2)} mm`}`
}

/** All of it where it fits, put there by nurb. A click opens the part under it. */
function Whole({ projectId, system, parts, seen, onOpen }: { projectId: string; system: SystemOf; parts: Part[]; /** The parts to show by a filter or a search, null for all. */ seen: Set<string> | null; onOpen: (part: Part) => void }) {
  const dark = useIsDark()
  const key = system.picture!
  const [map, setMap] = useState<WholeMap | null>(null)
  const [over, setOver] = useState(0)
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const density = useDensity()
  const picture = usePicture((density) => wholePicture(projectId, key, dark, density))
  useEffect(() => {
    let live = true
    setOver(0)
    fetchWholeMap(projectId, density).then((found) => live && setMap(found), () => {})
    return () => { live = false }
  }, [projectId, key, density])
  // Each part's pixels, as [the first, how many in a row, …].
  const { tall, rows } = useMemo(() => {
    const rows = new Map<number, number[]>()
    let at = 0
    for (let i = 0; map && i < map.where.length; i += 2) {
      const [n, many] = [map.where[i], map.where[i + 1]]
      if (n) rows.set(n, rows.get(n) ?? []).get(n)!.push(at, many)
      at += many
    }
    return { tall: map ? at / map.across : 0, rows }
  }, [map])
  // What the pointer is on gets a tint, and what a filter leaves out steps back.
  useEffect(() => {
    const context = canvas.current?.getContext("2d")
    if (!context || !map) return
    context.clearRect(0, 0, map.across, tall)
    for (const [n, runs] of rows) {
      if (n !== over && (!seen || seen.has(map.parts[n - 1]))) continue
      context.fillStyle = n !== over ? (dark ? "rgb(14 18 24 / .78)" : "rgb(229 240 251 / .78)") : dark ? "rgb(255 255 255 / .22)" : "rgb(16 24 40 / .19)"
      // Nothing that is drawn reaches the sides, so none goes on in the next row.
      for (let i = 0; i < runs.length; i += 2) context.fillRect(runs[i] % map.across, Math.floor(runs[i] / map.across), runs[i + 1], 1)
    }
  }, [map, tall, rows, over, seen, dark])
  const under = (event: React.PointerEvent | React.MouseEvent) => {
    if (!map) return 0
    const box = event.currentTarget.getBoundingClientRect()
    const x = Math.floor(((event.clientX - box.left) / box.width) * map.across)
    const y = Math.floor(((event.clientY - box.top) / box.height) * tall)
    if (x < 0 || y < 0 || x >= map.across || y >= tall) return 0
    let i = 0
    for (let left = y * map.across + x; (left -= map.where[i + 1]) >= 0;) i += 2
    return map.where[i]
  }
  const partOf = (n: number) => parts.find((part) => part.id === map?.parts[n - 1])
  const named = over ? partOf(over) : undefined
  const more = map ? parts.filter((part) => system.parts[part.id] && !map.parts.includes(part.id)).length : 0
  const shades = new Set(Object.values(system.parts).map((one) => one.printed)).size > 1
  return (
    <figure className="flex flex-col items-center gap-3">
      <div className="relative flex w-full justify-center">
        <div
          className={clsx("relative w-fit", over && "cursor-pointer")}
          onPointerMove={(event) => { setOver(under(event)); const box = event.currentTarget.getBoundingClientRect(); setAt({ x: event.clientX - box.left, y: event.clientY - box.top }) }}
          onPointerLeave={() => setOver(0)}
          onClick={(event) => { const part = partOf(under(event)); if (part) onOpen(part) }}
        >
          <img {...picture} alt={`All of it together: ${parts.filter((part) => system.parts[part.id]).map(spokenName).join(", ")}`} className="block max-h-[min(56vh,640px)] max-w-full" />
          <canvas ref={canvas} aria-hidden width={map?.across ?? 1} height={tall || 1} className="pointer-events-none absolute inset-0 size-full" />
          {named && at ? <span aria-hidden className="chrome text-caption pointer-events-none absolute z-10 rounded-[4px] bg-ink px-2 py-1 whitespace-nowrap text-ground" style={{ left: at.x + 14, top: at.y + 14 }}>{spokenName(named)}</span> : null}
        </div>
      </div>
      {shades || more ? (
        <figcaption className="text-caption flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-on-stage-muted normal-case">
          {shades ? <><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[2px] bg-accent" />Printed</span><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[2px] border border-on-stage-muted" style={{ background: dark ? "#5b6a80" : "#e9eef5" }} />Not printed</span></> : null}
          {more ? <span>{more} more {more === 1 ? "part" : "parts"} below</span> : null}
        </figcaption>
      ) : null}
    </figure>
  )
}

/** What is left, and the way to print it. */
function Rest({ projectId, system, parts, rest, printer, onPlate, onAddPrinter, onOpen }: { projectId: string; system: SystemOf; parts: Part[]; rest: Record<string, number> | null; printer: boolean; onPlate?: () => void; onAddPrinter?: () => void; onOpen: (part: Part) => void }) {
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const all = Object.values(system.parts)
  const none = all.every((one) => !one.printed)
  const broken = brokenOf(parts).filter((part) => rest?.[part.id])
  // Without a shape there is nothing to put on the plate, and that is said.
  const empty = rest ? parts.filter((part) => !system.parts[part.id].printed && !rest[part.id] && !part.build?.thumbnail_url) : []
  const print = () => {
    setBusy(true)
    setFailure(null)
    plateRest(projectId).then(() => onPlate?.(), (e) => setFailure(e instanceof Error ? e.message : String(e))).finally(() => setBusy(false))
  }
  if (rest && !Object.keys(rest).length) return (
    <section className="px-4 py-[13px]">
      <h2 className={heading}>{all.length && all.every((one) => one.printed) ? "Everything is printed" : "Nothing to print yet"}</h2>
    </section>
  )
  return (
    <section aria-label="What to print" className="flex flex-col gap-2 px-4 py-[13px]">
      <h2 className={heading}>{none ? "Print all of it" : "Print the rest"}</h2>
      <p className={clsx(soft, "min-h-[18px] text-pretty")}>{rest ? restSaid(rest, parts, system) : null}</p>
      {broken.length ? <p className={clsx(soft, "flex items-start gap-1.5")}><Icon name="warning" className="mt-[3px] shrink-0 text-warn" /><span>{broken.length === 1 ? <>{spokenName(broken[0])} needs a fix first. <button type="button" className={link} onClick={() => onOpen(broken[0])}>Open part</button></> : `${broken.length === Object.keys(rest ?? {}).length ? "All " : ""}${broken.length}${broken.length === Object.keys(rest ?? {}).length ? "" : " of them"} need a fix first`}</span></p> : null}
      {empty.length ? <p className={clsx(soft, "text-pretty")}>{empty.length > 2 ? `${empty.length} parts have` : `${upper(listed(empty.map((part) => `the ${low(spokenName(part))}`)))} ${empty.length > 1 ? "have" : "has"}`} no shape yet, so {empty.length > 1 ? "they aren’t" : "it isn’t"} on the plate.</p> : null}
      {printer || !onAddPrinter ? onPlate ? <Button variant="accent" disabled={busy || !rest} onClick={print}>Print plate</Button> : null : <Button onClick={onAddPrinter}>Add a printer</Button>}
      {failure ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{failure}</p> : null}
    </section>
  )
}

const testedOn = (one: TestedOn) => `${one.printer ? `on your ${one.printer} ` : ""}with ${one.material.toUpperCase()}${one.nozzle === "0.4" ? "" : ` (${one.nozzle} mm nozzle)`}`

/** What is known of the fit on the person's own printer, and the one step from there. */
export function fitSaid({ test, state, here, others }: YourFit): { says: string; does: string } {
  const elsewhere = others.length ? `Tested ${listed(others.map(testedOn))}.` : null
  if (!test) return { says: `${elsewhere ?? "Not tested yet."} One small print settles it for every part.`, does: "Ask for a test print" }
  if (state === "fits") return { says: `Tested ${listed([here, ...others].map(testedOn))}.`, does: "Test another printer or material" }
  if (state === "answer") return { says: `Once the test is printed ${testedOn(here)}, say which number fits.`, does: "Say which one fits" }
  if (state === "again") return { says: `No number was right ${testedOn(here)}. The next test goes on from there.`, does: "Print the next test" }
  return { says: elsewhere ? `${elsewhere} Not tested ${testedOn(here)} yet.` : `Not tested ${testedOn(here)} yet. Print the test once, and every part follows.`, does: "Print the test" }
}

/** A system's home: the picture of all of it, its parts, and what is left to print. */
export default function SystemOverview({ again, onTest, onAsk, project, projectId, system, parts, marks, news, needsApproval, walled, unit, printer, plateKey, saved, counts, exportProps, onOpen, onNewPart, onMovePart, onRenamed, onManageHardware, onPlate, onMake, onOrderBoard, onCopy, onLink, onSettings }: {
  /** Prints that no longer go on since the fit changed, once their list was put away. */
  again?: { count: number; onShow: () => void }
  /** Goes to the test print: to print it, or to say which of its numbers fits. */
  onTest?: (name: string, answer: boolean) => void
  onAsk?: (text: string) => void
  project: string
  projectId: string
  system: SystemOf
  parts: Part[]
  marks?: Record<string, Mark>
  /** What is new on its page, or in the system that its parts are for. */
  news?: ReactNode
  needsApproval?: boolean
  walled?: boolean
  unit?: "in"
  printer: boolean
  /** Changes with the parts, the printer and what is on the plate. */
  plateKey: string
  saved: HardwareItem[] | null
  counts?: Record<string, { count?: number; on?: boolean }>
  exportProps?: ExportActions
  onOpen: (name: string) => void
  onNewPart?: () => void
  onMovePart?: (part: Part) => void
  onRenamed?: (was: string, name: string) => void
  onManageHardware?: () => void
  onPlate?: () => void
  onMake?: (name: string, way: Way) => void
  onOrderBoard?: (name: string) => void
  onCopy?: (text: string) => Promise<unknown> | void
  onLink?: (url: string) => void
  onSettings?: () => void
}) {
  const [view, setView] = useState<View>("all")
  const [query, setQuery] = useState("")
  const [renaming, setRenaming] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Part | null>(null)
  const [exporting, setExporting] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [rest, setRest] = useState<Record<string, number> | null>(null)
  const fail = (e: unknown) => setFailure(e instanceof Error ? e.message : String(e))
  const active = parts.filter((part) => !part.archived)
  const place = (part: Part) => { const n = system.first.indexOf(part.name); return n < 0 ? system.first.length : n }
  // The ones somebody needs first, then the newest. The test print and scenes of its parts come last.
  const own = active.filter((part) => system.parts[part.id]).sort((a, b) => place(a) - place(b) || (b.build?.finished_at ?? "").localeCompare(a.build?.finished_at ?? ""))
  const besides = active.filter((part) => !system.parts[part.id] && !system.pieces?.includes(part.id))
  const printed = own.filter((part) => system.parts[part.id].printed)
  const wanted = query.trim().toLowerCase()
  const fits = (part: Part) => [part.name, spokenName(part)].some((name) => name.toLowerCase().includes(wanted))
  const shown = [...own.filter((part) => view === "all" || system.parts[part.id].printed === (view === "printed")), ...(view === "all" ? besides : [])].filter((part) => !wanted || fits(part))
  const seen = view === "all" && !wanted ? null : new Set(shown.map((part) => part.id))
  const state = JSON.stringify([system.picture, own.map((part) => [part.id, system.parts[part.id].printed])])
  useEffect(() => {
    let live = true
    fetchRest(projectId).then((found) => live && setRest(found.parts), () => {})
    return () => { live = false }
  }, [projectId, state])
  const act = (work: Promise<unknown>) => { setFailure(null); work.catch(fail) }
  const open = (part: Part) => onOpen(part.name)
  const base = system.base
  const step = base && base.how !== "printed" ? stepSaid(system.fits[0].steps, unit) : null
  const { theirs, your_fit: mine } = system
  const carry = new Set(Object.values(system.parts).flatMap((one) => Object.keys(one.needs ?? {})))
  const comes = active.filter((part) => part.name === system.base?.part || isTest(part))
  const lead = (
    <>
      {theirs ? (
        <section className="flex flex-col items-start gap-2 border-b border-line-soft px-4 py-[13px]">
          {/* All of it, or a project of one's own parts for it. */}
          <h2 className={heading}>{theirs.title === project ? `By ${theirs.name || "somebody else"}` : `For ${theirs.title}${theirs.name ? `, by ${theirs.name}` : ""}`}</h2>
          {comes.length && theirs.title !== project ? <p className={clsx(soft, "text-pretty")}>{upper(listed(comes.map((part) => `the ${isTest(part) ? "test print" : low(spokenName(part))}`)))} {comes.length === 1 ? "is" : "are"} in here too.</p> : null}
          {theirs.address && onLink ? <Button onClick={() => onLink(theirs.address!)}>Open its page</Button> : null}
        </section>
      ) : null}
      {news}
      {system.invented ? (
        <section className="border-b border-line-soft px-4 py-[13px]">
          <h2 className={heading}>Invented by {system.invented.by}</h2>
          {system.invented.license ? <p className={clsx(soft, "text-pretty")}>{system.invented.license}</p> : null}
          {system.invented.link && onLink ? <button type="button" className={clsx(link, "text-[13px] leading-[18px]")} title={system.invented.link} onClick={() => onLink(system.invented!.link!)}>{system.invented.label}</button> : null}
        </section>
      ) : null}
      {again ? (
        <section className="border-b border-line-soft px-4 py-[13px]">
          <h3 className={heading}>{again.count === 1 ? "1 print no longer fits" : `${again.count} prints no longer fit`}</h3>
          <p className={soft}>The fit changed after you made {again.count === 1 ? "it" : "them"}. <button type="button" className={link} onClick={again.onShow}>{again.count === 1 ? "Show it" : "Show them"}</button></p>
        </section>
      ) : null}
      <Rest projectId={projectId} system={system} parts={own} rest={rest} printer={printer} onPlate={onPlate} onAddPrinter={exportProps?.manage} onOpen={open} />
      {base && base.how !== "printed" ? (
        <section className="border-t border-line-soft px-4 py-[13px]">
          <h3 className={heading}>It goes on</h3>
          <p className={soft}>{base.name}{step ? `, ${step.charAt(0).toLowerCase()}${step.slice(1)}` : ""}</p>
        </section>
      ) : null}
      {system.fits.map((fit) => {
        const every = base && base.how !== "printed" && fit === system.fits[0] ? null : stepSaid(fit.steps, unit)
        return (
          <section key={fit.name} className="border-t border-line-soft px-4 py-[13px]">
            <h3 className={heading}>{words(fit.name.split(".").at(-1)!)}</h3>
            <p className={clsx(soft, "text-pretty")}>{fit.says}{every ? ` ${every}.` : ""}</p>
          </section>
        )
      })}
      {mine && (mine.test ? onTest : onAsk) ? (
        <section className="flex flex-col items-start gap-2 border-t border-line-soft px-4 py-[13px]">
          <div>
            <h3 className={heading}>Your fit</h3>
            <p className={clsx(soft, "text-pretty")}>{fitSaid(mine).says}</p>
          </div>
          <Button onClick={() => (mine.test ? onTest?.(mine.test, mine.state === "answer") : onAsk?.("Make a test print for the fit of these parts."))}>{fitSaid(mine).does}</Button>
          {/* Somebody can have the file from the system's page, and then nurb never saw it go out. */}
          {mine.test && mine.state === "new" ? <button type="button" className={link} onClick={() => onTest?.(mine.test!, true)}>Printed it already? Say which one fits</button> : null}
        </section>
      ) : null}
    </>
  )
  return (
    <div className="@container flex min-h-0 flex-1 flex-col pt-[9px] pl-2">
      <div className="flex min-h-7 shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="text-[20px] leading-7 font-semibold text-ink">{project}</h2>
        <SegmentedControl label="Which parts to show" fit value={view} onValueChange={(next) => setView(next as View)} options={[
          { value: "all", label: `All ${own.length}` }, { value: "printed", label: `Printed ${printed.length}` }, { value: "not", label: `Not printed ${own.length - printed.length}` },
        ]} />
        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
          <label className="chrome flex h-7 w-44 items-center gap-2 rounded-[4px] border border-panel-edge bg-ground px-2 text-muted focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent">
            <Icon name="search" className="shrink-0" />
            <input type="search" aria-label="Find a part" placeholder="Find a part" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18px] text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none" />
          </label>
          {onSettings ? <Button onClick={onSettings}>Project settings</Button> : null}
          {onNewPart ? <Button variant="accent" icon="plus" onClick={onNewPart}>Add part</Button> : null}
        </div>
      </div>
      {failure ? <p className="text-caption shrink-0 pt-3 text-fail" role="alert">{failure}</p> : null}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pt-[18px] @min-[560px]:flex-row @min-[560px]:gap-0 @min-[560px]:overflow-visible @min-[560px]:pt-0">
        {needsApproval ? null : (
          <div className="flex min-h-0 shrink-0 flex-col @min-[560px]:order-last @min-[560px]:pt-[18px] @min-[560px]:pb-2">
            <MakeProject
              projectId={projectId} parts={parts} plateKey={plateKey} printer={printer} saved={saved} counts={counts} marked={false} onMark={() => {}} lead={lead} under={(part) => part.name === base?.part || carry.has(part.name)}
              onOpen={open} onMake={(part, way) => (onMake ? onMake(part.name, way) : onOpen(part.name))} onOrder={onOrderBoard && ((part) => onOrderBoard(part.name))}
              onManageHardware={onManageHardware} onCopy={onCopy} onExport={exportProps && active.some((part) => part.revision_id) ? () => setExporting(true) : undefined}
            />
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-6 pb-6 @min-[560px]:-ml-2 @min-[560px]:min-h-0 @min-[560px]:flex-1 @min-[560px]:overflow-y-auto @min-[560px]:pt-[18px] @min-[560px]:pr-6 @min-[560px]:pl-2">
          {needsApproval ? <ApproveBuild projectId={projectId} walled={walled} what={`the parts in ${project}`} /> : null}
          {system.picture && !needsApproval ? <Whole projectId={projectId} system={system} parts={active} seen={seen} onOpen={open} /> : null}
          {shown.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
              {shown.map((part) => {
                const of = system.parts[part.id]
                return (
                  <PartCard
                    key={part.id}
                    part={partCard(part, { mark: marks?.[part.id], printed: of?.printed, folder: isTest(part) ? "Test print" : null })}
                    menu={[
                      ...(of ? [{ label: of.printed ? "Not printed after all" : "I printed it", onSelect: () => act(sayPrinted(part.id, !of.printed)) }] : []),
                      { label: "Rename", onSelect: () => setRenaming(part.id) },
                      ...(onMovePart ? [{ label: "Move to another project", onSelect: () => onMovePart(part) }] : []),
                      { label: "Archive", onSelect: () => act(archivePart(part.id, true)) },
                      { label: "Delete part", tone: "danger" as const, separated: true, onSelect: () => setDeleting(part) },
                    ]}
                    renaming={renaming === part.id}
                    onRename={(name) => { setRenaming(null); if (name) act(renamePart(part.id, name).then((renamed) => onRenamed?.(renamed.was, renamed.name))) }}
                    onOpen={() => open(part)}
                  />
                )
              })}
            </div>
          ) : (
            <p className="text-caption text-center text-on-stage-muted normal-case">
              {wanted ? `No part here is called “${query.trim()}”.` : view === "printed" ? "Nothing is printed yet. When you have one, say so in its menu." : "Everything is printed."}
            </p>
          )}
          {parts.length > active.length ? <Archived parts={parts.filter((part) => part.archived)} onOpen={open} onBack={(part) => act(archivePart(part.id, false))} /> : null}
        </div>
      </div>
      {exporting && exportProps ? <ProjectExport {...exportProps} id={projectId} folder={project} parts={active} includePieces close={() => setExporting(false)} /> : null}
      {deleting ? <DeletePartDialog part={deleting} parts={parts} onConfirm={() => { act(deletePart(deleting.id)); setDeleting(null) }} onCancel={() => setDeleting(null)} /> : null}
    </div>
  )
}

function Archived({ parts, onOpen, onBack }: { parts: Part[]; onOpen: (part: Part) => void; onBack: (part: Part) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="flex flex-col gap-3 border-t border-line-soft pt-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={clsx("text-caption flex w-fit items-center gap-1.5 rounded-control px-1 py-0.5 text-on-stage-muted transition-colors hover:text-ink", focus)}>
        <Icon name="chevron-down" className={clsx("transition-transform", !open && "-rotate-90")} />
        Archived · {parts.length}
      </button>
      {open ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
          {parts.map((part) => <div key={part.id} className="opacity-75 hover:opacity-100"><PartCard part={partCard(part)} menu={[{ label: "Unarchive", onSelect: () => onBack(part) }]} onOpen={() => onOpen(part)} /></div>)}
        </div>
      ) : null}
    </section>
  )
}

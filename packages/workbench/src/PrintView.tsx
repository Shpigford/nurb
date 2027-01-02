import clsx from "clsx"
import { useContext, useEffect, useRef, useState, type ReactNode, type Ref } from "react"
import { Button, EmptyProject, ExportMenu, HardwareList, Icon, StageBuilding, StageColumn, StageWaiting, ViewerIsland, type ExportFormat, type ExportStatus, type HardwareItem, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { absolute, exportCopies, exportPrintFile, fetchPartFiner, fetchPrintBed, circuitOf, makingOf, plateWithNeeds, setPrintInPlace, setPrintSide, slicePrintBed, slicerName, type Part, type PrintBed, type PrintPiece, type Purging, type SliceResult } from "./api"
import { printTime, spokenName } from "./cards"
import { CopiesOptions, CopiesStepper, FillingBar, useCopies, type CopiesPrinter } from "./Copies"
import { FinerNozzleOffer, TwoNozzles, useFinerOffer } from "./FinerNozzle"
import { NeedsButton, NeedsList, type GoesWith } from "./needs"
import MakeTabs from "./MakeTabs"
import { MadeSections } from "./Making"
import { Named } from "./MakeParts"
import { isConnected, ListOffer, OnHandContext, TheirParts } from "./onHand"
import { progressLine, progressWords, type Progress } from "./progress"
import { CountAndCost, hasCosts, onceEach, Sum } from "./costs"
import type { ToBuy } from "./shopping"
import ToolPicture from "./ToolPicture"

const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const Z_UP = [0, 0, 1]
const turned = (piece: PrintPiece) => piece.up.some((v, i) => Math.abs(v - Z_UP[i]) > 1e-4)

type Slicer = { name: string; app: string }

/** The part on its bed, asked for again whenever its build, its printer or a side changes. */
function useBed(partId: string, values: Params, basis: string, byColor: boolean, along: boolean) {
  const [bed, setBed] = useState<(PrintBed & { byColor: boolean; along: boolean }) | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const [again, setAgain] = useState(0)
  const at = JSON.stringify(values)
  useEffect(() => {
    const controller = new AbortController()
    setBusy(true)
    fetchPrintBed(partId, values, byColor, along, controller.signal).then(
      (now) => {
        if (controller.signal.aborted) return
        setBed({ ...now, byColor, along })
        setError(null)
        setBusy(false)
      },
      (failure) => {
        if (controller.signal.aborted) return
        setError(message(failure, "The bed did not load."))
        setBusy(false)
      }
    )
    return () => controller.abort()
  }, [partId, basis, byColor, along, at, again])
  return { bed, error, busy, refresh: () => setAgain((n) => n + 1) }
}

/** Pieces that print alike as one row, with how many. */
function rowsOf(pieces: PrintPiece[]): { piece: PrintPiece; count: number }[] {
  const rows = new Map<string, { piece: PrintPiece; count: number }>()
  for (const piece of pieces) {
    // By the steps' own name, which tells apart two that only measure the same.
    const key = piece.label ?? [piece.name, ...piece.size, piece.grams].join()
    const row = rows.get(key)
    if (row) row.count++
    else rows.set(key, { piece, count: 1 })
  }
  return [...rows.values()]
}

/** Whether it needs supports where it lies, and who turns them on. */
export function supportNote(pieces: PrintPiece[], inFile: boolean, named: (name: string) => string): { text: string; needs: boolean; byHand: boolean } {
  const needing = pieces.filter((p) => p.supports)
  if (!needing.length) return { text: "No supports needed", needs: false, byHand: false }
  const byHand = needing.some((p) => p.supports === "off") || !inFile
  const names = [...new Set(needing.map((p) => p.label ?? named(p.name)))]
  const all = needing.length === pieces.length
  const who = all ? "Needs supports" : names.length === 1 ? `${names[0]} needs supports` : `${names.length} parts need supports`
  return { text: byHand ? `${who}. Turn them on in your slicer.` : `${who}. The print file turns them on.`, needs: true, byHand }
}

/** What to do with the file once it is out, in the words on the slicer's own buttons. */
export function howToPrint(slicer: string | null, opened: boolean, supports: boolean, nozzles: string[] = []): { title: string; steps: string[] } {
  const extra = supports ? ["Turn on supports."] : []
  // One file at a time, because the nozzle is changed in between.
  if (nozzles.length) {
    const [first, second] = nozzles
    const app = slicer ?? "your slicer"
    return {
      title: opened ? `Now in ${app}` : "How to print it",
      steps: [
        `Put the ${first} nozzle on your printer.`,
        ...(opened ? [] : [`Open the file for the ${first} nozzle in ${app}.`]),
        ...extra,
        "Slice it and print it.",
        ...(second ? [`Then change to the ${second} nozzle and ${opened && slicer ? `open its file from here. ${slicer} gives it a window of its own.` : "do the same with its file."}`] : []),
      ],
    }
  }
  const open = opened || !slicer ? [] : [`Open the file in ${slicer}.`]
  if (slicer && /bambu|orca/i.test(slicer)) {
    return { title: `Now in ${slicer}`, steps: [...open, "Check that the filament matches what’s in your printer.", ...extra, "Press Slice plate.", "Press Print plate."] }
  }
  if (slicer && /prusa/i.test(slicer)) {
    return { title: `Now in ${slicer}`, steps: [...open, "Pick your printer and filament.", ...extra, "Press Slice now.", "Press Export G-code, and put that file on your printer."] }
  }
  return { title: "How to print it", steps: [`Open the file in ${slicer ?? "your slicer, the app that prepares prints for your printer"}.`, "Pick your printer and filament.", ...extra, "Slice it, then send it to your printer."] }
}

/** What the block on a plate in several colors is, or that it is missing. */
export function TowerNote({ tower, crowded }: Purging) {
  if (crowded) return <span>No room for a purge tower on this plate</span>
  return tower ? (
    <span className="flex items-center gap-2"><span aria-hidden className="size-3 bg-panel-edge" /> Purge tower, for changing colors</span>
  ) : null
}

/** Which plate is on the stage, once there is more than one. */
export function PlateTabs({ plates, shown, onShow }: { plates: { label: string; color?: string | null }[]; shown: number; onShow: (index: number) => void }) {
  if (plates.length < 2) return null
  return (
    <div role="tablist" aria-label="Plates" className="panel pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-[8px] p-1">
      {plates.map(({ label, color }, i) => (
        <button key={i} type="button" role="tab" aria-selected={shown === i} onClick={() => onShow(i)}
          className={clsx("text-label flex shrink-0 items-center gap-2 rounded-[4px] px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-accent", shown === i ? "bg-ink text-ground" : "text-ink-soft hover:bg-raised")}>
          {color === undefined ? null : <span aria-hidden className="size-2.5 rounded-full border border-line" style={{ backgroundColor: color ?? "var(--color-accent)" }} />}
          {label}
        </button>
      ))}
    </div>
  )
}

const heading = "text-label font-semibold text-ink"
const section = "flex flex-col gap-2.5 border-b border-line-soft px-4 py-3.5"

/**
 * How do I make this? The part on the person's own bed, what it takes, and the file. The
 * stage and the panel beside it, in place of the design's.
 */
export default function PrintView({
  ref, part, named, values, building, progress = null, expected = [], printer, slice, sliceStatus, hardware, savedHardware, onManageHardware,
  about, projectId = "", plateKey = "", floorGrid, fill, beforePlates, notices, save, slicer, onOpenInSlicer, onExport, onDesign, onHanded, after, needs = [], onPlate,
}: {
  ref?: Ref<HTMLDivElement>
  save: (filename: string, blob: Blob) => Promise<string | void>
  part: Part
  /** What the page calls a part, from its name. */
  named: (name: string) => string
  values: Params
  /** A change is on its way, so what is on the bed is the shape before it. */
  building: boolean
  /** What the engine is doing for this part right now. */
  progress?: Progress | null
  /** The pieces of an assembly as its design shows them, for the list before the bed is laid out. */
  expected?: { part: string }[]
  /** Null until the project has a printer, because the bed decides how many fit. */
  printer: CopiesPrinter | null
  /** The printer's row and what keeps a price from coming. */
  slice: ReactNode
  /** What the slicer said one copy of the part costs. */
  sliceStatus: ExportStatus | null
  hardware: HardwareItem[]
  savedHardware: HardwareItem[] | null
  onManageHardware?: () => void
  /** What there is to know about the part itself. */
  about?: ReactNode
  projectId?: string
  /** The project's plate settings, which say whether small letters have a nozzle of their own. The chat changes them too. */
  plateKey?: string
  floorGrid?: boolean
  /** Open with as many copies as the plate holds. */
  fill?: boolean
  /** The sheets that pieces are cut from and what is ordered, as tabs in front of the plates. */
  beforePlates?: { sheets: { label: string; tool: string }[]; onShow: (sheet: number) => void }
  /** What the page says at the top of the stage: the assembly's strip, an agent at work. */
  notices?: ReactNode
  slicer: Slicer | null
  onOpenInSlicer?: (filename: string, blob: Blob, app: string) => Promise<void>
  /** Everything there is to print went out as one file, by the name given or the design's own. */
  onHanded?: (filename?: string) => void
  /** What stands over the print, once it has been made. */
  after?: ReactNode
  /** What it can't be used without. It lies on the bed from the start. */
  needs?: GoesWith[]
  /** To the project's print plate. */
  onPlate?: () => void
  /** Saves the whole part as a file, or opens it in the slicer for null. */
  onExport: (format: ExportFormat | null) => Promise<void>
  onDesign: () => void
}) {
  const [byColor, setByColor] = useState(false)
  const [shown, show] = useState(0)
  const [laying, setLaying] = useState(false)
  const [wanted, setWanted] = useState(true)
  const [plating, setPlating] = useState<{ error?: string } | null>(null)
  const [side, setSide] = useState<{ busy?: boolean; said?: string }>({})
  const [joining, setJoining] = useState<{ to?: boolean; error?: string }>({})
  const [sent, setSent] = useState<{ opened: boolean } | null>(null)
  const [colorPrice, setColorPrice] = useState<{ of: string; said?: SliceResult; error?: string } | null>(null)
  const free = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const covers = useRef([panel])
  const runId = part.build?.id ?? null
  const failed = part.build?.status === "error"
  const basis = `${runId}|${printer?.key}|${plateKey}`

  const copies = useCopies({
    partId: part.id, runId, built: part.build?.status === "ok", values: part.overrides ?? {}, params: part.params, printerKey: printer?.key ?? null, fill,
  })
  const { several } = copies
  const { bed, error, busy, refresh } = useBed(part.id, values, basis, byColor && !several, wanted && !several && needs.length > 0)
  // Only once the plates on hand are the split ones: before that they are all the part's.
  const split = byColor && !several && !!bed?.byColor && bed.colors > 1
  // Small letters print through a finer nozzle, on plates of their own.
  const finer = !several && bed?.finer ? { ...bed.finer, count: bed.finer.pieces.length } : null
  // With its pins and keys the plates are more than the part, so they go out and are priced as plates.
  const along = !several && !!bed?.along
  const apart = split || !!finer?.on
  const plated = apart || along
  const settled = bed?.plates[0]?.glb_url ?? ""

  // What was sent or shown was about one shape on one printer.
  useEffect(() => setSent(null), [settled, copies.count, byColor, wanted])
  useEffect(() => show(0), [several, byColor, settled])
  useEffect(() => {
    if (!several) return
    setLaying(false)
    setByColor(false)
  }, [several])

  useEffect(() => {
    if (!plated || !settled) return
    if (bed?.price) return setColorPrice({ of: settled, said: bed.price })
    let live = true
    setColorPrice({ of: settled })
    slicePrintBed(part.id, values, split, along).then(
      (said) => live && setColorPrice({ of: settled, said }),
      (failure) => live && setColorPrice({ of: settled, error: message(failure, "The slicer did not answer.") })
    )
    return () => {
      live = false
    }
  }, [plated, split, settled])

  const name = spokenName(part)
  const pieces = bed?.pieces ?? []
  const called = (of: string, i: number) => (part.name === of ? `Piece ${i + 1}` : named(of))
  // What it needs has a list of its own.
  const extra = new Set(along ? needs.map((one) => one.name) : [])
  const mine = pieces.filter((piece) => piece.name === part.name || !extra.has(named(piece.name)))
  const rows = rowsOf(mine).map(({ piece, count }, i) => ({ name: piece.label ?? called(piece.name, i), count }))
  // What is on the bed is known from the design long before where each piece goes.
  const coming = new Map<string, number>()
  if (!pieces.length) for (const { part: of } of expected) if (of) coming.set(of, (coming.get(of) ?? 0) + 1)
  const listed = pieces.length ? rows : [...coming].map(([name, count], i) => ({ name: called(name, i), count }))
  // Cut, ordered and bought pieces share this view with the prints. Without any, it is Print as ever.
  const making = makingOf(part)
  const one = making ? false : pieces.length ? mine.length === 1 : !part.uses?.length || part.build?.stats?.prints === 1
  const doing = progress ? progressWords(progress, named) : null
  const count = copies.count
  // A file only carries settings to the slicer that wrote them.
  const inFile = !!bed?.arranger && (!slicer || slicerName(bed.arranger) === slicer.name)
  const inPlace = joining.to ?? bed?.in_place
  const drooping = !!bed?.in_place && pieces.some((p) => p.supports === "off")
  const supports = drooping
    ? { text: "An underside may droop. Supports could lock the moving pieces.", needs: true, byHand: false }
    : supportNote(pieces, inFile, named)
  // A piece that is shown and not on the plate, what would fuse or start in the air, now that the pieces print together, and letters this nozzle can't draw.
  const sharp = new Set(finer?.on ? finer.pieces.map((i) => pieces[i]?.name) : [])
  const drawn = (said: string) => (pieces.length === 1 || !part.uses?.length ? sharp.size > 0 : sharp.has(said.split(": ")[0]))
  const trouble = (part.build?.findings ?? []).filter((f) => f.rule === "not_printed" || (f.rule === "text" && !drawn(f.message)) || (bed?.in_place && (f.rule === "in_place" || f.rule === "floating"))).map((f) => f.message)
  const tooBig = pieces.some((p) => p.too_big)
  const laid = pieces.some(turned)

  // ---- what it costs ----
  const colors = plated && colorPrice?.of === settled ? colorPrice : null
  const status: ExportStatus | null = several
    ? copies.status
    : plated
      ? !colors || (!colors.said && !colors.error)
        ? { state: "queued" }
        : colors.said?.kind === "slice"
          ? { state: "succeeded", grams: colors.said.grams, seconds: colors.said.seconds, slicer: colors.said.slicer }
          // No slicer, or no printer yet, is said once, over the printer's row.
          : colors.said?.kind === "slicer" || colors.said?.kind === "choose" ? null
          : { state: "failed", error: colors.error ?? colors.said?.error }
      : sliceStatus
  const priced = status?.state === "succeeded" ? status : null
  const slicing = status?.state === "queued" || (several && copies.busy)
  const rough = pieces.reduce((sum, p) => sum + p.grams, 0) * count
  const source = priced?.grams
    ? `From ${priced.slicer ? slicerName(priced.slicer) : "your slicer"}${plated && (bed?.plates.length ?? 0) > 1 ? ", all plates together" : ""}`
    : rough ? "Rough weight, worked out from the shape" : null

  // ---- the plates ----
  let next = 1
  const plates = several
    ? (copies.laid?.plates ?? []).map(({ times }) => {
        const first = next
        next += times
        return { label: times === 1 ? `Plate ${first}` : `Plates ${first}-${next - 1}` }
      })
    : (bed?.plates ?? []).map((plate, i) => ({ label: `Plate ${i + 1}${finer?.on && plate.nozzle === finer.nozzle ? ` · ${finer.nozzle} nozzle` : ""}`, color: split && plate.colors.length === 1 ? plate.colors[0] : undefined }))
  const at = several ? copies.shown : Math.min(shown, Math.max(0, plates.length - 1))
  const glbUrl = several ? (copies.laid && plates.length ? copies.glbUrl(at) : null) : bed?.plates[at] ? absolute(bed.plates[at].glb_url) : null
  const bedSize = several ? copies.laid?.bed ?? bed?.bed : bed?.bed

  // ---- the file ----
  const send = async (title: string, work: () => Promise<string>) => {
    const id = `print-${part.id}-${Date.now()}`
    activity({ id, title, tone: "working" })
    try {
      activity({ id, title, detail: await work(), tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The download did not finish."), tone: "fail" })
      throw failure
    }
  }
  const sentences = (...said: (string | null | false | undefined)[]) => said.filter(Boolean).map((line) => `${line}.`).join(" ")
  const plateFile = (i: number) => (several ? exportCopies(part.id, i) : exportPrintFile(part.id, values, i, split, along))
  // A file for each nozzle holds all of its plates.
  const nozzles = finer?.on && !split ? [...new Set((bed?.plates ?? []).map((plate) => plate.nozzle ?? finer.now))] : []
  const files = nozzles.length || plates.length
  const fileAt = nozzles.length ? Math.max(0, nozzles.indexOf(bed?.plates[at]?.nozzle ?? "")) : at
  const times = (i: number) => (several ? copies.laid?.plates[i]?.times ?? 1 : 1)
  const whole = files === 1 && plates.length === 1 && times(0) === 1 && !making
  const [working, setWorking] = useState(false)
  const run = async (title: string, opened: boolean, work: () => Promise<string>) => {
    setWorking(true)
    try {
      await send(title, work)
      setSent({ opened })
    } catch {
      // The activity line says why.
    } finally {
      setWorking(false)
    }
  }
  const downloadPlates = () =>
    run(`Downloading ${nozzles.length ? name : `${plates.length === 1 ? "a plate" : `${plates.length} plates`} of ${name}`}`, false, async () => {
      const done: string[] = []
      for (let i = 0; i < files; i++) {
        const { blob, filename, note } = await plateFile(i)
        const where = await save(filename, blob)
        if (whole) onHanded?.(filename)
        done.push(sentences(where ? `Saved to ${where}` : `Saved ${filename}`, note, times(i) > 1 && `Print it ${times(i)} times`))
      }
      return done.join(" ")
    })
  const openPlate = (app: Slicer) =>
    run(`Opening ${nozzles.length ? name : `a plate of ${name}`} in ${app.name}`, true, async () => {
      const { blob, filename, note } = await plateFile(fileAt)
      await onOpenInSlicer!(filename, blob, app.app)
      if (whole) onHanded?.(filename)
      return sentences("Saved to Downloads", note, times(at) > 1 && `Print it ${times(at)} times`)
    })
  const exportWhole = async (format: ExportFormat | null) => {
    // The print file has all that is on the bed. Any other file is of the part.
    if (along && (format === null || format === "3mf")) return format === null ? openPlate(opener!) : downloadPlates()
    await onExport(format)
    if (whole && (format === null || format === "3mf")) onHanded?.()
    if (format === null || format === "3mf" || format === "stl") setSent({ opened: format === null })
  }
  const opener = slicer && onOpenInSlicer ? slicer : null
  // Whether it needs supports is about the shape on the bed, and another is on its way.
  const turning = !!side.busy || joining.to !== undefined || building || (busy && !several)
  const blocked = turning || failed || working || (several ? copies.busy || !plates.length : busy)

  // ---- the side it lies on ----
  const layOn = async (picked: { normal: [number, number, number]; piece: number } | null) => {
    if (side.busy) return
    const piece = picked && (pieces[picked.piece] ?? pieces[0])
    if (!picked || !piece) return setSide({ said: "It can’t stand on that spot. Click a flat side on the outside." })
    if (piece.fixed) return setSide({ said: piece.fixed })
    if (picked.normal[2] < -0.9999) return setSide({ said: "That side is on the bed already." })
    await lay([{ piece, side: { normal: picked.normal, up: piece.up } }])
  }
  const lay = async (sides: { piece: PrintPiece; side: Parameters<typeof setPrintSide>[1] }[]) => {
    setSide({ busy: true })
    try {
      for (const { piece, side } of sides) await setPrintSide(piece.id, side)
      setSide({})
      refresh()
    } catch (failure) {
      setSide({ said: message(failure, "The side did not change.") })
    }
  }
  const join = async (to: boolean) => {
    setJoining({ to })
    setLaying(false)
    try {
      await setPrintInPlace(part.id, to)
      refresh()
    } catch (failure) {
      setJoining({ error: message(failure, "That did not change.") })
    }
  }
  // It stays as picked until a bed laid out that way is here.
  useEffect(() => setJoining((now) => (now.to !== undefined && now.to === bed?.in_place ? {} : now)), [bed])
  const asDesigned = () => {
    const seen = new Set<string>()
    void lay(pieces.filter((p) => turned(p) && !seen.has(p.id) && seen.add(p.id)).map((piece) => ({ piece, side: null })))
  }
  const doneRef = useRef<HTMLButtonElement>(null)
  // The button that was pressed goes away, so the keyboard goes along to the bar.
  useEffect(() => {
    if (laying) doneRef.current?.focus({ preventScroll: true })
  }, [laying])
  const leaveLaying = () => {
    setLaying(false)
    setSide({})
  }
  const escape = useRef<() => boolean>(() => false)
  escape.current = () => {
    if (laying) leaveLaying()
    return laying
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      const target = event.target
      if (target instanceof Element && target.closest("input, textarea, select, [role='dialog'], [role='menu']")) return
      if (!panel.current?.offsetParent && panel.current?.closest("[hidden]")) return
      if (escape.current()) event.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const guide = sent && howToPrint(slicer?.name ?? null, sent.opened, supports.byHand, sent.opened ? [...nozzles.slice(fileAt), ...nozzles.slice(0, fileAt)] : nozzles)
  // Asked for once the price is there or is not coming, so the slicer does what Print needs first.
  const offers = !!finer?.offered && !finer.on && !split && !failed
  const offer = useFinerOffer(offers, !!bed && !turning && status?.state !== "queued", settled, () => fetchPartFiner(part.id, values))
  const guideRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (sent) guideRef.current?.scrollIntoView?.({ block: "nearest" })
  }, [sent])
  const waiting = !glbUrl && !failed && busy && !several
  // The first tab has the list of what to buy.
  const beside = beforePlates ? [] : bed?.beside ?? []
  // What they said they have already, by the names the design has for it.
  const connected = isConnected(useContext(OnHandContext)?.list)
  // The bed names what is bought, so before it is there half of the list would be asked about.
  const priceOf = (name: string) => making?.rows.find((row) => row.name.toLowerCase() === name.toLowerCase())?.price
  const toBuy = onceEach(beside.map((thing): ToBuy => ({ name: thing.name, count: thing.count * count, have: !!making?.rows.find((row) => row.have && row.name.toLowerCase() === thing.name.toLowerCase()), price: priceOf(thing.name) })))
  const all: ToBuy[] = !beforePlates && !bed ? [] : [...beside.map((thing) => ({ name: thing.name, count: thing.count * count, have: false, price: priceOf(thing.name) })), ...hardware.map((item) => ({ name: item.name, count: item.count * count, have: false, note: item.note, item }))]
  const beforeTabs = beforePlates ? [...beforePlates.sheets, ...(plates.length ? plates : [{ label: "Plate 1" }])] : []
  const beforeShown = (beforePlates?.sheets.length ?? 0) + Math.max(0, at)
  const showBefore = (i: number) => (beforePlates && i < beforePlates.sheets.length ? beforePlates.onShow(i) : (several ? copies.show : show)(i - (beforePlates?.sheets.length ?? 0)))

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={(el) => {
          free.current = el
          if (typeof ref === "function") ref(el)
          else if (ref) ref.current = el
        }} data-testid="print-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {glbUrl ? (
            // The whole window, under the header and the panels, the same as the design.
            <div className="fixed inset-0 z-0">
              <ViewerIsland
                key={several ? "copies" : "part"}
                free={free}
                covers={covers.current}
                glbUrl={glbUrl}
                instantSwap={several}
                bed={bedSize ?? [200, 200]}
                keptClear={several ? copies.laid?.kept_clear : undefined}
                tower={several ? null : bed?.plates[at]?.tower}
                floorGrid={floorGrid}
                viewCube
                onSide={laying && !side.busy ? (picked) => void layOn(picked) : null}
                className={clsx("transition-opacity duration-300", (building || side.busy || (several ? copies.asking : busy)) && "opacity-45")}
              />
            </div>
          ) : waiting ? null : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
              <EmptyProject
                title={failed ? "The last change did not build" : several && !printer ? "No printer yet" : (several ? copies.busy : busy) ? "Laying it on the bed" : "Nothing on the bed"}
                caption={failed ? "It appears here once the design builds." : several && !printer ? "The size of its bed decides how many copies fit." : (several ? copies.error && "The copies could not be laid out." : error) ?? ((several ? copies.busy : busy) ? "It appears here in a moment." : "This part is bigger than the bed.")}
              />
              {error && !several && !failed ? <Button size="md" onClick={refresh}>Try again</Button> : null}
            </div>
          )}
          <StageWaiting
            open={waiting}
            title="Getting the plates ready"
            doing={doing ?? "Laying it on the bed"}
            done={progress?.done}
            total={progress?.total}
            longer="The first time takes the longest. You can go somewhere else and come back, it carries on."
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-2 *:pointer-events-auto">
            {notices}
            <StageBuilding open={!!glbUrl && (building || (busy && !several))} label={(progress && progressLine(progress, named)) ?? (building ? undefined : "Laying it on the bed")} />
            {beforePlates ? (
              <MakeTabs tabs={beforeTabs.map(({ label }, i) => ({ label, tool: beforePlates.sheets[i]?.tool ?? "3d-printer" }))} shown={beforeShown} onShow={showBefore} />
            ) : (
              <PlateTabs plates={plates} shown={at} onShow={several ? copies.show : show} />
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 pl-28">
            {laying ? (
              <div role="group" aria-label="Change side" className="panel pointer-events-auto flex min-h-14 max-w-full items-center gap-3 rounded-[8px] py-2 pr-[11px] pl-4">
                <span role="status" className="text-label min-w-0 font-semibold text-ink">
                  {side.busy ? "Turning it over…" : side.said ?? (one ? pieces[0]?.fixed : null) ?? "Click the flat side that goes on the bed"}
                </span>
                {laid ? <Button size="sm" className="h-8 text-ink" disabled={side.busy} title="Put it back the way it was designed" onClick={asDesigned}>As designed</Button> : null}
                <Button ref={doneRef} variant="ink" className="h-8 shrink-0 px-3.5" title="Keep it like this (Esc)" onClick={leaveLaying}>Done</Button>
              </div>
            ) : several ? <FillingBar copies={copies} /> : null}
            {bedSize && glbUrl ? (
              <div className="text-caption flex flex-wrap items-center justify-center gap-x-6 gap-y-1 pb-1 text-on-stage-muted">
                <span>{printer ? printer.name : "No printer chosen"} · {bedSize[0]} × {bedSize[1]} mm bed</span>
                {several && copies.laid?.kept_clear.length ? (
                  <span className="flex items-center gap-2"><span aria-hidden className="size-3 bg-panel-edge" /> Kept clear for the printer</span>
                ) : null}
                {several ? null : <TowerNote {...bed?.plates[at]} />}
              </div>
            ) : null}
          </div>
        </div>
      </StageColumn>

      <aside ref={panel} aria-label={making ? "Make" : "Print"} className="panel z-10 flex max-h-full w-[288px] shrink-0 flex-col self-start overflow-hidden">
        {/* Beside a sheet or an order, the plates open with their machine too. */}
        {making ? (
          <header className="flex min-h-[65px] shrink-0 items-center gap-2 border-b border-line-soft py-3 pr-4 pl-2.5">
            <ToolPicture tool="3d-printer" size={40} />
            <Named name={printer?.name ?? "3D printer"}>{!printer ? "Not chosen yet" : bedSize ? `${bedSize[0]} × ${bedSize[1]} mm bed` : null}</Named>
          </header>
        ) : null}
        <div className="min-h-0 overflow-y-auto">
          {after}
          {failed ? (
            <p role="alert" className="flex items-start gap-2 border-b border-line-soft bg-fail-wash px-4 py-3 text-[13px] leading-[18px] text-ink">
              <Icon name="warning" className="mt-[3px] shrink-0 text-fail" />
              The last change did not build, so there is no file for it yet.
            </p>
          ) : null}
          {making ? <MadeSections making={making} count={count} ways={["loose"]} /> : null}
          <div className={section}>
            <h2 className={heading}>{one || !listed.length || (making && pieces.length === 1) ? "Print this" : "Print these"}</h2>
            {one ? null : (
              <ul className="flex flex-col gap-1.5">
                {listed.map(({ name: of, count: n }, i) => (
                  <li key={i} className="flex items-baseline gap-2">
                    <span className="text-label min-w-0 flex-1 truncate font-normal text-ink-soft" title={of}>{of}</span>
                    <span className="text-label shrink-0 text-ink">×{n * count}</span>
                  </li>
                ))}
              </ul>
            )}
            {/* What drives gets one from nurb itself. Nobody asked for it, so it says what it is for. */}
            {circuitOf(part) && pieces.some((piece) => piece.name === "Stand") ? <p className="text-xs leading-4 text-pretty text-muted">Print the stand first. The robot sits on it for its first try.</p> : null}
            <div className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className={clsx("text-label truncate", one ? "font-medium text-ink" : "font-normal text-ink-soft")} title={name}>{one ? name : "Sets"}</span>
                <span role="status" className="text-xs leading-4 text-muted">{copies.error ? null : (several && copies.note) || (one ? "Copies" : null)}</span>
              </div>
              <CopiesStepper copies={copies} name={name} disabled={!printer || failed} />
            </div>
            {copies.error ? <p role="alert" className="text-xs leading-4 text-fail">{copies.error}</p> : null}
            {several ? <CopiesOptions copies={copies} /> : null}
            {tooBig ? (
              <p role="alert" className="text-xs leading-4 text-fail">{one ? "It is" : "A part is"} bigger than the bed. Try another side, or {bed?.in_place ? "turn off Print as assembled" : "ask for it in pieces in the chat"}.</p>
            ) : null}
            {bed ? (
              <div className="flex items-start gap-2">
                <Icon name={turning ? "loader" : supports.needs ? "warning" : "check"} className={clsx("mt-[3px] shrink-0", turning ? "text-muted motion-safe:animate-spin" : supports.needs ? "text-warn" : "text-pass")} />
                <span role="status" aria-label="Supports" className="text-label min-w-0 flex-1 font-normal text-ink-soft">{turning ? "Checking for supports…" : supports.text}</span>
                {part.archived || several || laying ? null : (
                  <button
                    type="button"
                    title="Choose which flat side goes on the bed"
                    onClick={() => setLaying(true)}
                    className="text-label shrink-0 rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Change side
                  </button>
                )}
              </div>
            ) : null}
            {bed?.in_place !== undefined && !part.archived ? (
              <label className="flex cursor-pointer items-center gap-2">
                <span className="text-label min-w-0 flex-1 font-normal text-ink-soft">Print as assembled</span>
                <input type="checkbox" checked={!!inPlace} disabled={joining.to !== undefined || building || failed} onChange={(e) => void join(e.target.checked)} className="size-4 shrink-0 accent-accent" />
              </label>
            ) : null}
            {joining.error ? <p role="alert" className="text-xs leading-4 text-fail">{joining.error}</p> : null}
            {turning ? null : trouble.slice(0, 3).map((said) => (
              <div key={said} className="flex items-start gap-2">
                <Icon name="warning" className="mt-[3px] shrink-0 text-warn" />
                <span className="text-label min-w-0 flex-1 font-normal text-ink-soft">{said}.</span>
              </div>
            ))}
            {!turning && trouble.length > 3 ? <p className="text-xs leading-4 text-muted">And {trouble.length - 3} more, listed in Design.</p> : null}
            {bed && bed.colors > 1 && !several ? (
              <label className="flex cursor-pointer items-center gap-2">
                <span className="text-label min-w-0 flex-1 font-normal text-ink-soft">One color per plate</span>
                <input type="checkbox" checked={byColor} onChange={(e) => setByColor(e.target.checked)} className="size-4 shrink-0 accent-accent" />
              </label>
            ) : null}
          </div>

          <NeedsList needs={needs} times={count}>
            {several ? (
              <>
                <p className="text-xs leading-4 text-pretty text-muted">They aren’t on this plate.</p>
                {onPlate ? <Button size="md" disabled={!!plating && !plating.error} onClick={() => { setPlating({}); plateWithNeeds(part.id, count).then(onPlate, (failure) => setPlating({ error: message(failure, "That did not work.") })) }}>Put all of it on the print plate</Button> : null}
                {plating?.error ? <p role="alert" className="text-xs leading-4 text-fail">{plating.error}</p> : null}
              </>
            ) : <NeedsButton along={wanted} disabled={failed} onChange={setWanted} />}
          </NeedsList>

          {offers && finer ? <FinerNozzleOffer finer={finer} offer={offer} all={finer.count === pieces.length} projectId={projectId} part={part.name} onChosen={refresh} /> : null}
          {finer?.on ? <TwoNozzles finer={finer} nozzles={bed!.plates.map((plate) => plate.nozzle)} projectId={projectId} part={part.name} onChosen={refresh} /> : null}

          <div className="flex flex-col gap-2 px-4 py-3.5">
            <dl className={clsx("flex flex-col gap-2", slicing && "motion-safe:animate-pulse")}>
              {[
                ["Print time", priced?.seconds ? printTime(priced.seconds) : slicing ? "Slicing…" : null, !priced?.seconds],
                ...(several && copies.total > 1 && priced?.seconds ? [[one ? "Each copy" : "Each set", printTime(priced.seconds / copies.total), false] as const] : []),
                ["Filament", priced?.grams ? `${Math.round(priced.grams)} g` : rough ? `about ${Math.max(1, Math.round(rough))} g` : null, !priced?.grams],
              ].map(([label, value, soft]) => (
                <div key={String(label)} className="flex justify-between gap-2">
                  <dt className="text-label font-normal text-ink-soft">{label}</dt>
                  <dd className={clsx("text-label tabular-nums", soft ? "font-normal text-muted" : "font-semibold text-ink")}>{value ?? "-"}</dd>
                </div>
              ))}
            </dl>
            {source ? <p className="text-xs leading-4 text-muted">{source}</p> : null}
            {(several || split) && status?.state === "failed" ? (
              <p role="alert" className="text-xs leading-4 text-fail">No print time for {split ? "these plates" : "this plate"}: {status.error ?? "the slicer did not answer"}</p>
            ) : null}
          </div>
          <div className="border-b border-line-soft last:border-b-0">{slice}</div>

          {connected && all.length ? <TheirParts of={`${part.id} make`} rows={all} looking={making?.looking} /> : null}
          {(hardware.length || beside.length) && !connected ? (
            <div className="border-b border-line-soft pt-3.5 pb-2.5 last:border-b-0">
              <h2 className={`${heading} px-4 pb-1.5`}>You’ll also need</h2>
              {making?.check ? <p className="px-4 pb-2 text-[13px] leading-[18px] text-ink">{making.check}</p> : null}
              {beside.length ? (
                <ul className="flex flex-col">
                  {toBuy.map((thing) => (
                    <li key={thing.name} className="flex items-start gap-2 px-4 py-[3px]">
                      <span className="text-label min-w-0 flex-1 font-normal text-ink-soft">{thing.name}</span>
                      <span className="text-label shrink-0 font-normal text-muted">{thing.have ? "You have this" : <CountAndCost row={thing} costs={hasCosts(toBuy, making?.looking)} />}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="px-4"><Sum rows={toBuy} looking={making?.looking} /></div>
              {hardware.length ? <HardwareList plain items={count > 1 ? hardware.map((item) => ({ ...item, count: item.count * count })) : hardware} saved={savedHardware} onManage={onManageHardware} /> : null}
            </div>
          ) : null}
          <ListOffer rows={all} className="pt-3" />
          {about}
        </div>

        <div className="flex shrink-0 flex-col gap-2 border-t border-line-soft p-3">
          {failed ? (
            <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
          ) : several || apart || (along && plates.length > 1) ? (
            <>
              {opener ? (
                <Button variant="accent" size="md" disabled={blocked} onClick={() => void openPlate(opener)}>
                  {nozzles.length > 1 ? `Open the ${nozzles[fileAt]} file in ${opener.name}` : plates.length > 1 && !nozzles.length ? `Open this plate in ${opener.name}` : `Open in ${opener.name}`}
                </Button>
              ) : null}
              <Button variant={opener ? "outline" : "accent"} size="md" icon="download" disabled={blocked} onClick={() => void downloadPlates()}>
                {files > 1 ? `Download ${files} files` : "Download 3MF"}
              </Button>
              {nozzles.length > 1 ? <p className="text-xs leading-4 text-muted">One for each nozzle, with its own print settings.</p> : null}
            </>
          ) : (
            <ExportMenu
              key={`export-${part.id}`}
              partId={part.id}
              export={exportWhole}
              disabled={turning}
              revision={part.revision ?? 0}
              runId={runId}
              openIn={opener ? { name: opener.name, open: () => exportWhole(null) } : null}
            />
          )}
          {!several && !plated && plates.length > 1 && !failed ? (
            <p className="text-xs leading-4 text-muted">{inFile && opener ? `${opener.name} lays these out on its own plates, often fewer.` : `One file with ${making ? "all the prints" : "everything"} in it. It needs ${plates.length} plates.`}</p>
          ) : null}
          {guide ? (
            <section ref={guideRef} aria-label="How to print" className="flex flex-col gap-1 px-1 pt-1">
              <div className="flex items-center">
                <h2 className={`${heading} flex-1`}>{guide.title}</h2>
                <button type="button" aria-label="Hide how to print" onClick={() => setSent(null)} className="grid size-6 place-items-center rounded-[3px] text-muted hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
                  <Icon name="xmark" />
                </button>
              </div>
              <ol className="flex list-decimal flex-col gap-1 pl-4 text-[13px] leading-[18px] text-ink-soft">
                {guide.steps.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </section>
          ) : null}
        </div>
      </aside>
    </>
  )
}

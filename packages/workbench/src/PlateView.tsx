import clsx from "clsx"
import { Fragment, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react"
import { Button, EmptyProject, Icon, Menu, PanelStrip, StageColumn, ViewerIsland } from "@nurb/ui"
import { absolute, exportPlate, fetchPlate, fetchProjectFiner, setPlate, slicerName, type Part, type PlateChoice, type PlateItem, type PlateLayout } from "./api"
import { FinerNozzleOffer, TwoNozzles, useFinerOffer } from "./FinerNozzle"
import { TowerNote } from "./PrintView"
import { progressText, usePrinters } from "./printerStatus"
import { useLive } from "./live"
import { activity } from "./activity"
import { priced, printTime, spokenName } from "./cards"
import { partTree } from "./partTree"

/** What a layout came to, for the strip's count. */
export type PlateCount = { plates: number; hanging: number; needed: number; arranges: boolean }

/** What a row's pieces are called on the plate, as the engine names them. */
const pieceName = (item: PlateItem) => (item.variant === null ? item.name : `${item.name} (${item.variant})`)

/** How many pieces hang off the bed: none once the set is split across plates. */
const hangingOff = (laid: PlateLayout | null) =>
  laid && !laid.split ? laid.plates.reduce((n, p) => n + p.pieces.filter((piece) => !piece.on).length, 0) : 0

// Board C: the folder's parts as they would go on the printer's bed, in rows, the way
// the file will hold them. The slicer packs tighter on its own; this is for seeing
// what goes on, how many, and whether one plate is enough.
export default function PlateView({
  projectId,
  folder,
  parts,
  buildKey,
  settingsKey,
  save,
  slicer,
  onOpenInSlicer,
  onLayout,
  strip,
  fillable,
  onFill,
}: {
  projectId: string
  folder: string
  parts: Part[]
  /** Changes whenever a part on the folder rebuilds, which lays the plate out again. */
  buildKey: string
  /** The plate's saved settings, which change here or from the agent. */
  settingsKey: string
  /** Puts a file where downloads go and says where, if anywhere. */
  save: (filename: string, blob: Blob) => Promise<string | void>
  slicer: { name: string; app: string } | null
  onOpenInSlicer?: (filename: string, blob: Blob, app: string) => Promise<void>
  /** Told each layout, so the strip can say how many plates it came to. */
  onLayout?: (laid: PlateCount) => void
  /** The project's strip, at the top of the stage. */
  strip?: ReactNode
  /** The parts a whole plate can be filled with, the pieces of an assembly included. */
  fillable: Part[]
  /** Opens that part's own Print view with as many copies as the plate holds. */
  onFill: (part: Part) => void
}) {
  const [layout, setLayout] = useState<PlateLayout | null>(null)
  const [error, setError] = useState<string | null>(null)
  // A refetch and a change can be out together, so the controls wait for both.
  const [pending, setPending] = useState(0)
  const busy = pending > 0
  const latest = useRef(0)

  const openerFor = (plate?: PlateLayout["plates"][number]) => {
    if (plate?.opener === undefined) return slicer
    const app = plate.opener
    return app ? { name: slicerName(app.name, app.label), app: app.name } : null
  }
  // The slicer the plates open in can take the whole set and pack it onto its own
  // plates, tighter than rows, so the count on screen is the most it will take. Once
  // the set is split, the plates on screen are the ones chosen, so each opens as shown.
  // Each plate names its own arranger: the layout's is set only when one printer takes the set.
  const arrangesWith = (laid: PlateLayout | null, arranger?: string | null, plate?: PlateLayout["plates"][number]) =>
    Boolean(arranger && !laid?.split && slicerName(arranger) === openerFor(plate)?.name)
  const arrangesIn = (laid: PlateLayout | null) => arrangesWith(laid, laid?.arranger, laid?.plates[0])

  const apply = (laid: PlateLayout) => {
    laidFrom.current = JSON.stringify(laid.settings)
    setLayout(laid)
    setError(null)
    onLayout?.({ plates: laid.plates.filter((p) => p.pieces.length).length, hanging: hangingOff(laid), needed: laid.needed, arranges: arrangesIn(laid) })
  }

  // The plate's settings change from here or from elsewhere, the agent included. Each
  // layout says which settings it was made from, so settings that match the one on
  // screen are its own echo and anything else is laid out again.
  const [refresh, setRefresh] = useState(0)
  const laidFrom = useRef(settingsKey)
  useEffect(() => {
    if (laidFrom.current !== settingsKey) setRefresh((n) => n + 1)
  }, [settingsKey])

  useLive((event) => {
    if (event.kind === "workshop" || !event.project_id || (event.kind === "part" && event.project_id === projectId)) {
      setRefresh((n) => n + 1)
    }
  })

  // A rebuild or another editor can supersede a pending assignment.
  const request = (result: Promise<PlateLayout>) => {
    const seq = ++latest.current
    setPending((n) => n + 1)
    result
      .then((laid) => seq === latest.current && apply(laid))
      .catch((e) => {
        if (seq === latest.current) setError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => setPending((n) => n - 1))
  }
  useEffect(() => {
    setLayout(null)
    request(fetchPlate(projectId))
    return () => { latest.current++ }
  }, [projectId, buildKey, refresh])

  const change = (what: Parameters<typeof setPlate>[1]) => request(setPlate(projectId, what))
  const plates = layout?.plates.filter((p) => p.pieces.length) ?? []
  const { printers: readings } = usePrinters()
  const printers = layout?.printers ?? []
  const groups = new Map<string, typeof plates>()
  for (const p of plates) {
    const mid = p.machine_id ?? ""
    if (!groups.has(mid)) groups.set(mid, [])
    groups.get(mid)!.push(p)
  }
  const multi = printers.length > 1 || groups.size > 1
  const [shown, setShown] = useState<Record<string, number>>({})
  const at = (mid: string, group: typeof plates) => Math.min(shown[mid] ?? 0, group.length - 1)
  const printerName = (mid: string) => printers.find((p) => p.id === mid)?.name ?? "Project printer"
  const single = plates[0]
  const opener = openerFor(single)
  const selected = at(single?.machine_id ?? "", plates)
  const hanging = hangingOff(layout)
  // What is on the plate stands first, as it was when the list came up: nothing jumps while somebody ticks.
  const came = useRef<{ project: string; ids: Set<string> } | null>(null)
  if (layout && came.current?.project !== projectId) came.current = { project: projectId, ids: new Set(layout.items.filter((item) => item.on && item.count > 0).map((item) => item.part_id)) }
  const last = (id: string) => (came.current?.ids.has(id) ? 0 : 1)
  const listed = [...(layout?.items ?? [])].sort((a, b) => last(a.part_id) - last(b.part_id))
  const onPlate = (layout?.items ?? []).filter((item) => item.on && item.count > 0 && !item.too_big && !item.error)
  const byName = new Map(parts.map((p) => [p.name, p]))
  const costs = onPlate.map((item) => {
    const part = byName.get(item.name)
    // A part's price is for its defaults, so a part at a variant counts as not priced yet.
    const price = part && !item.variant && !item.finer && item.machine_id === layout?.project_machine_id && priced(part)
    return price ? { seconds: price.seconds * item.count, grams: (price.grams ?? 0) * item.count } : null
  })
  const seconds = costs.reduce((sum, c) => sum + (c?.seconds ?? 0), 0)
  const grams = costs.reduce((sum, c) => sum + (c?.grams ?? 0), 0)

  // Keeping what fits keeps whole sets: an assembly that only partly fits comes off whole.
  const keepWhatFits = () => {
    const fitting = new Map<string, number>()
    for (const piece of plates.flatMap((p) => p.pieces)) if (piece.on) fitting.set(piece.name, (fitting.get(piece.name) ?? 0) + 1)
    const keep: Record<string, { count: number }> = {}
    for (const item of onPlate) keep[item.key] = { count: Math.floor((fitting.get(pieceName(item)) ?? 0) / (item.pieces || 1)) }
    change({ parts: keep })
  }

  // Small letters through a finer nozzle, for the project's own printer.
  const mine = layout?.project_machine_id ?? ""
  const found = layout?.finer?.[mine]
  const finer = found ? { nozzle: found.nozzle, now: found.now, count: Object.values(found.pieces).reduce((sum, n) => sum + n, 0) } : null
  const twoNozzles = !!finer && !!layout?.settings.finer
  const ownPlates = groups.get(mine) ?? []
  const offers = !!finer && !!layout?.offers_finer && !twoNozzles
  const offer = useFinerOffer(offers, !busy, plates[0]?.glb_url ?? "", () => fetchProjectFiner(projectId))
  const laidAgain = () => setRefresh((n) => n + 1)
  const nozzleOf = (p: (typeof plates)[number]) => (twoNozzles && p.nozzle && ownPlates.some((q) => q.nozzle !== p.nozzle) && (p.machine_id ?? "") === mine ? p.nozzle : null)

  const exportOne = async (p: typeof single, open: boolean, arrange = false) => {
    const opener = openerFor(p)
    const index = arrange ? "all" : p.index ?? plates.indexOf(p)
    const nozzle = nozzleOf(p)
    const label = nozzle ? `the file for the ${nozzle} nozzle` : multi ? printerName(p.machine_id ?? "") : index !== "all" && plates.length > 1 ? `plate ${index + 1}` : "the plate"
    const id = `plate-${projectId}-${p.machine_id}-${index}-${nozzle}-${Date.now()}`
    const title = open && opener ? `Opening ${label} in ${opener.name}` : `Downloading ${label}`
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename, note } = await exportPlate(projectId, index, p.machine_id, nozzle)
      if (open && opener && onOpenInSlicer) {
        await onOpenInSlicer(filename, blob, opener.app)
        activity({ id, title, detail: note ? `Saved to Downloads. ${note}` : "Saved to Downloads", tone: "done" })
      } else {
        const where = await save(filename, blob)
        const saved = where ? `Saved to ${where}` : "Saved"
        activity({ id, title, detail: note ? `${saved}. ${note}` : saved, tone: "done" })
      }
    } catch (failure) {
      activity({ id, title, detail: failure instanceof Error ? failure.message : "The download did not finish.", tone: "fail" })
    }
  }

  const exportAll = async () => {
    for (const p of plates) await exportOne(p, false)
  }

  const excluded = layout?.items.filter((i) => i.on && i.count && (i.too_big || i.error)).length ?? 0
  const blocked = busy || hanging > 0 || plates.length === 0
  const arranges = arrangesIn(layout)
  const bed = single?.bed ?? layout?.bed
  const overflow = plates.length > groups.size
  // Printers stand side by side once there are two.
  const side = groups.size > 1

  return (
    <>
      <StageColumn>
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          {/* Over the 3D view, which fills the window behind it. */}
          <div className="relative z-10 flex flex-col gap-2 empty:hidden">{strip}</div>
          {plates.length ? (
            <div className={clsx("min-h-0 flex-1", side ? "grid auto-rows-[minmax(240px,1fr)] grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4 overflow-auto" : "flex flex-col")}>
              {Array.from(groups, ([mid, group]) => {
                const current = at(mid, group)
                const plate = group[current]
                const status = readings.find((p) => p.id === mid)?.status
                const size = plate.bed ?? bed
                const opener = openerFor(plate)
                const arrange = arrangesWith(layout, plate.arranger, plate)
                return (
                  <PlateStage key={mid} label={multi ? printerName(mid) : "Print plate"} framed={side}
                    viewer={plate.glb_url ? (free) => (
                      <ViewerIsland
                        key={plate.glb_url}
                        free={free}
                        glbUrl={absolute(plate.glb_url!)}
                        bed={size ?? null}
                        tower={plate.tower}
                        viewCube={!side}
                        className={clsx("transition-opacity duration-300", busy && "opacity-45")}
                      />
                    ) : null}
                    note={<TowerNote {...plate} />}
                    action={side && opener && onOpenInSlicer ? (
                      <Button variant="outline" size="md" className="pointer-events-auto relative" disabled={busy || (!arrange && plate.pieces.some((p) => !p.on))}
                        onClick={() => void exportOne(plate, true, arrange)}>
                        {arrange || group.length === 1 ? `Open in ${opener.name}` : `Open plate ${current + 1} in ${opener.name}`}
                      </Button>
                    ) : null}
                  >
                    {(multi || status) && size ? (
                      <header className="panel relative flex h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3">
                        <strong className="text-label truncate font-semibold text-ink" title={printerName(mid)}>{printerName(mid)}</strong>
                        <span className="text-label shrink-0 font-normal text-ink-soft">{size[0]} × {size[1]} mm</span>
                        {status ? <span className="text-label truncate font-normal text-ink-soft tabular-nums">{progressText(status)}</span> : null}
                      </header>
                    ) : null}
                    {group.length > 1 ? (
                      <div role="tablist" aria-label={multi ? `Plates for ${printerName(mid)}` : "Plates"}
                        className="panel pointer-events-auto relative flex max-w-full shrink-0 gap-1 overflow-x-auto rounded-[8px] p-1">
                        {group.map((_, i) => (
                          <button key={i} type="button" role="tab" aria-selected={i === current}
                            onClick={() => setShown({ ...shown, [mid]: i })}
                            className={clsx("text-label shrink-0 rounded-[4px] px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-accent", i === current ? "bg-ink text-ground" : "text-ink-soft hover:bg-raised")}>
                            Plate {i + 1}{twoNozzles && mid === mine && group[i].nozzle === finer?.nozzle ? ` · ${finer.nozzle} nozzle` : ""}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </PlateStage>
                )
              })}
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
              <EmptyProject
                title={busy && !layout ? "Laying out the plate" : "Nothing on the plate"}
                caption={
                  busy && !layout
                    ? "Each part builds once the first time it goes on the plate."
                    : "Turn a part on, or give it a count, and it goes on the plate."
                }
              />
            </div>
          )}
          <div className={clsx("pointer-events-none z-10 flex justify-center *:pointer-events-auto", side ? "shrink-0 pt-2 empty:hidden" : "absolute right-4 bottom-0 left-28")}>
            {error ? (
              <p role="alert" className="panel text-caption px-3 py-2 text-fail">{error}</p>
            ) : hanging > 0 && bed ? (
              <div role="status" className="panel flex flex-wrap items-center gap-3 border-fail! bg-fail-wash px-3 py-2">
                <span className="text-fail"><Icon name="warning" /></span>
                <span className="text-[13px] text-ink">
                  <strong>{hanging} {hanging === 1 ? "piece sits" : "pieces sit"}</strong> past the edge of {groups.size > 1 ? "a plate" : `the ${bed[0]} × ${bed[1]} mm plate`}.
                </span>
                <Button variant="accent" size="md" disabled={busy} onClick={() => change({ split: true })}>
                  Split onto {layout?.needed} plates
                </Button>
                <Button variant="outline" size="md" disabled={busy} onClick={keepWhatFits}>
                  Keep what fits
                </Button>
              </div>
            ) : layout?.split && overflow ? (
              <p className="panel text-caption px-3 py-2 text-ink-soft">
                Split across {plates.length} plates, one file each.{" "}
                <button type="button" className="underline underline-offset-2 hover:text-ink" onClick={() => change({ split: false })}>
                  {groups.size > 1 ? "Use one per printer" : "Put it back on one"}
                </button>
              </p>
            ) : null}
          </div>
        </div>
      </StageColumn>

      <aside aria-label="On the plate" className="panel z-10 flex w-[288px] shrink-0 flex-col overflow-hidden">
        <PanelStrip label="On the plate" inset={14} trailing={multi ? `${groups.size} ${groups.size === 1 ? "printer" : "printers"}` : bed ? `${bed[0]} × ${bed[1]} mm` : undefined} />
        <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {listed.map((item, i, items) => {
            // A part's rows sit together, and the last of them offers the variants not on yet.
            const last = items[i + 1]?.part_id !== item.part_id
            const on = new Set(items.filter((other) => other.part_id === item.part_id).map((other) => other.variant))
            const left = last ? item.variants.filter((v) => !on.has(v)) : []
            return (
              <Fragment key={item.key}>
                <PlateRow
                  item={item}
                  printers={printers}
                  projectMachine={layout?.project_machine_id}
                  assigned={layout?.settings.parts[item.key]?.machine_id}
                  part={byName.get(item.name)}
                  busy={busy}
                  onChange={(c) => change({ parts: { [item.key]: c } })}
                  onRemove={item.variant === null ? undefined : () => change({ parts: { [item.key]: null } })}
                />
                {left.length > 0 ? (
                  <li className="border-b border-line-soft py-1.5 pr-4 pl-11">
                    <Menu
                      label={`Add ${spokenNameOf(byName.get(item.name), item.name)} at another variant`}
                      align="left"
                      disabled={busy}
                      menuClassName="min-w-[180px]"
                      triggerClassName="flex h-6 items-center gap-1.5 rounded-[3px] text-xs font-medium text-accent-ink hover:text-ink disabled:opacity-40"
                      trigger={() => (
                        <>
                          <Icon name="plus" className="shrink-0" />
                          <span>Add another variant</span>
                        </>
                      )}
                      items={left.map((v) => ({ label: v, onSelect: () => change({ parts: { [`${item.part_id}/${v}`]: {} } }) }))}
                    />
                  </li>
                ) : null}
              </Fragment>
            )
          })}
        </ul>
        {finer && (offers || twoNozzles) ? (
          <div className="shrink-0 border-t border-line *:border-b-0">
            {offers
              ? <FinerNozzleOffer finer={finer} offer={offer} all={finer.count === ownPlates.reduce((sum, p) => sum + p.pieces.length, 0)} projectId={projectId} onChosen={laidAgain} />
              : <TwoNozzles finer={finer} nozzles={ownPlates.map((p) => p.nozzle)} projectId={projectId} onChosen={laidAgain} />}
          </div>
        ) : null}
        {fillable.length > 0 ? (
          <div className="border-t border-line px-4 py-3">
            <Menu
              label="Fill a plate with one part"
              above
              filter={fillable.length > 8 ? "Find a part" : undefined}
              className="w-full"
              menuClassName="w-[254px] max-h-[min(420px,60vh)]"
              triggerClassName="flex h-9 w-full items-center justify-center gap-2 rounded-control border border-line text-ink-soft hover:border-panel-edge hover:text-ink"
              trigger={() => (
                <>
                  <Icon name="grid" />
                  <span className="btn-label">Fill with one part</span>
                  <Icon name="chevron-down" />
                </>
              )}
              items={partTree(fillable).map(({ part, depth }) => ({
                label: spokenName(part),
                depth,
                onSelect: () => onFill(part),
              }))}
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-3 border-t border-line bg-ground px-4 py-3">
          <div className="flex justify-between text-[13px] text-ink-soft">
            <span>Print time</span>
            <span className="mono-value text-ink">{seconds > 0 ? printTime(seconds) : "-"}</span>
          </div>
          <div className="flex justify-between text-[13px] text-ink-soft">
            <span>Filament</span>
            <span className="mono-value text-ink">{grams > 0 ? `${Math.round(grams)} g` : "-"}</span>
          </div>
          {costs.some((c) => c === null) && seconds > 0 ? (
            <p className="text-caption text-muted">Totals include only parts with estimates for their assigned printer.</p>
          ) : null}
          {multi && excluded > 0 ? (
            <p className="text-xs text-fail">{excluded === 1 ? "1 row left out of the download." : `${excluded} rows left out of the download.`}</p>
          ) : null}
          <div className="flex flex-col gap-2">
            <Button variant="accent" size="md" icon="download" disabled={blocked} onClick={() => void exportAll()}>
              {plates.length > 1 ? `Download ${plates.length} ${twoNozzles ? "files" : "plates"}` : "Download 3MF"}
            </Button>
            {groups.size <= 1 && opener && onOpenInSlicer ? (
              // Arranged, the whole set goes, hanging pieces too: the slicer finds them room.
              <Button
                variant="outline"
                size="md"
                disabled={arranges ? busy || plates.length === 0 : blocked}
                onClick={() => void exportOne(plates[selected], true, arranges)}
              >
                {nozzleOf(plates[selected]) && plates.length === 2 ? `Open the ${plates[selected].nozzle} file in ${opener.name}` : !arranges && plates.length > 1 ? `Open plate ${selected + 1} in ${opener.name}` : `Open in ${opener.name}`}
              </Button>
            ) : null}
          </div>
          <p className="text-caption text-muted">
            {groups.size > 1 && !overflow
              ? "One 3MF per printer."
              : arranges && opener
              ? `${opener.name} arranges the whole set onto its own plates, often fewer.`
              : plates.length > 1
                ? `${folder}, one 3MF per plate.`
                : `${folder} on one plate.`}
          </p>
        </div>
      </aside>
    </>
  )
}

/** One plate in 3D, with what names it on top and the plate itself in the room under that. One printer has the
 * whole window, under the header and the panels, the same as the part's page. Beside another, each has a frame. */
function PlateStage({ label, framed, viewer, note, action, children }: {
  label: string
  framed: boolean
  viewer: ((free: RefObject<HTMLDivElement | null>) => ReactNode) | null
  note: ReactNode
  action: ReactNode
  children: ReactNode
}) {
  const free = useRef<HTMLDivElement>(null)
  return (
    <section aria-label={label} className={clsx("pointer-events-none flex min-h-0 min-w-0 flex-1 flex-col items-center gap-1.5", framed && "relative isolate overflow-hidden rounded-panel border border-panel-edge p-2.5")}>
      {viewer ? <div className={clsx("pointer-events-auto inset-0", framed ? "absolute -z-10" : "fixed z-0")}>{viewer(free)}</div> : null}
      <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5">{children}</div>
      <div ref={free} className="min-h-0 w-full flex-1" />
      <div className="text-caption relative text-on-stage-muted empty:hidden">{note}</div>
      {action}
    </section>
  )
}

const spokenNameOf = (part: Part | undefined, fallback: string) => (part ? spokenName(part) : fallback)

function PlateRow({
  item,
  printers,
  projectMachine,
  assigned,
  part,
  busy,
  onChange,
  onRemove,
}: {
  item: PlateItem
  printers: NonNullable<PlateLayout["printers"]>
  projectMachine?: string
  assigned?: string | null
  part: Part | undefined
  busy: boolean
  onChange: (change: PlateChoice) => void
  /** Takes a variant's row off the plate; a part's defaults always keep theirs. */
  onRemove?: () => void
}) {
  const name = spokenNameOf(part, item.name)
  // Named with its variant wherever the row is read out alone, so three sizes stay apart.
  const which = item.variant === null ? name : `${name}, ${item.variant}`
  const projectPrinter = item.machine_id === projectMachine
  const price = part && projectPrinter && !item.finer ? priced(part) : null
  const missing = item.finer ? "No time yet for this nozzle" : projectPrinter ? "Not sliced yet" : "No estimate for this printer"
  // The kernel's last line ("Standard_Failure") is rarely the reason; the part's own
  // view has the whole error, so the row points there and keeps the line as a hint.
  const why = item.error ? "Did not build. Open it to see why" : item.too_big ? "Bigger than the bed, so it cannot go on" : null
  const alternative = printers.length === 1 && !projectMachine && (item.fits?.length || assigned) ? printers[0] : null
  const showDetail = why ? printers.length < 2 && (!alternative || assigned) : item.variant === null
  const id = useId()
  return (
    <li className={clsx("border-b border-line-soft px-4 py-2.5", !item.on && "opacity-60")}>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="checkbox"
          checked={item.on}
          disabled={busy}
          onChange={() => onChange({ on: !item.on })}
          className="size-4 shrink-0 accent-accent"
        />
        <label htmlFor={id} className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[13px] font-medium text-ink">{name}</span>
          {item.variants.length > 0 ? (
            <span className="truncate text-xs text-ink-soft" title={item.variant ?? undefined}>
              {item.variant ?? "Defaults"}
            </span>
          ) : null}
          {/* A price is for the part at its defaults, so a variant's row says nothing rather than the wrong one. */}
          {showDetail ? (
            <span className={clsx("text-caption", why ? "truncate text-fail" : "text-muted")} title={item.error ?? why ?? undefined}>
              {why ?? (price ? `${printTime(price.seconds)} each` : missing)}
            </span>
          ) : null}
        </label>
        {onRemove ? (
          <button
            type="button"
            aria-label={`Take ${which} off the plate`}
            title="Take off the plate"
            disabled={busy}
            onClick={onRemove}
            className="flex size-6 shrink-0 items-center justify-center rounded-[3px] text-muted hover:bg-raised hover:text-ink disabled:opacity-40"
          >
            <Icon name="xmark" />
          </button>
        ) : null}
        <div className="flex shrink-0 items-center rounded-[3px] border border-line">
          <button
            type="button"
            aria-label={`One fewer ${which}`}
            disabled={busy || item.count === 0}
            onClick={() => onChange({ count: item.count - 1 })}
            className="flex size-7 items-center justify-center text-ink-soft hover:text-ink disabled:opacity-40"
          >
            <Icon name="minus" />
          </button>
          <span className="mono-value min-w-6 text-center text-ink">{item.count}</span>
          <button
            type="button"
            aria-label={`One more ${which}`}
            disabled={busy}
            onClick={() => onChange({ count: item.count + 1 })}
            className="flex size-7 items-center justify-center text-ink-soft hover:text-ink disabled:opacity-40"
          >
            <Icon name="plus" />
          </button>
        </div>
      </div>
      {alternative ? (
        <button type="button" disabled={busy} className="mt-1 ml-7 text-xs text-accent-ink"
          onClick={() => onChange({ machine_id: assigned ? null : alternative.id })}>
          {assigned ? `${alternative.name} · Use project printer` : `Too big. Use ${alternative.name}`}
        </button>
      ) : printers.length > 1 ? (
        <div className="mt-1.5 ml-7 flex flex-col gap-1">
          <select
            aria-label={`Printer for ${which}`}
            aria-describedby={why ? `${id}-why` : undefined}
            className="h-7 w-full rounded-[3px] border border-line bg-ground px-1.5 text-xs font-medium text-ink focus-visible:outline-accent"
            disabled={busy}
            value={assigned ?? ""}
            onChange={(event) => onChange({ machine_id: event.target.value || null })}
          >
            <option value="">{printers.find((p) => p.id === projectMachine)?.name ?? "Printer"} (project)</option>
            {printers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {why ? (
            <p id={`${id}-why`} role="status" className="text-xs text-fail">
              {item.too_big ? "Too big for this printer." : why} {item.fits?.length ? `Fits ${item.fits.join(", ")}.` : null}
            </p>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

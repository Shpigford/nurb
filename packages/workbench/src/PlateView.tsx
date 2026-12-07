import clsx from "clsx"
import { Fragment, useCallback, useEffect, useId, useRef, useState } from "react"
import { Button, EmptyProject, Icon, Menu, PanelStrip, StageColumn, ViewerIsland } from "@nurb/ui"
import { absolute, exportPlate, fetchPlate, setPlate, slicerName, type Part, type PlateItem, type PlateLayout } from "./api"
import { activity } from "./activity"
import { priced, printTime, spokenName } from "./cards"

/** What a layout came to, for the breadcrumb's count. */
export type PlateCount = { plates: number; hanging: number; needed: number; arranges: boolean }

/** What a row's pieces are called on the plate, as the engine names them. */
const pieceName = (item: PlateItem) => (item.variant === null ? item.name : `${item.name} (${item.variant})`)

/** How many pieces hang off the bed: none once the set is split across plates. */
const hangingOff = (laid: PlateLayout | null) =>
  laid && !laid.split ? (laid.plates[0]?.pieces.filter((p) => !p.on).length ?? 0) : 0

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
  /** Told each layout, so the breadcrumb can say how many plates it came to. */
  onLayout?: (laid: PlateCount) => void
}) {
  const [layout, setLayout] = useState<PlateLayout | null>(null)
  const [error, setError] = useState<string | null>(null)
  // A refetch and a change can be out together, so the controls wait for both.
  const [pending, setPending] = useState(0)
  const busy = pending > 0
  const [shown, setShown] = useState(0)

  // The slicer the plates open in can take the whole set and pack it onto its own
  // plates, tighter than rows, so the count on screen is the most it will take.
  const arrangesIn = (laid: PlateLayout | null) =>
    Boolean(slicer && laid?.arranger && slicerName(laid.arranger) === slicer.name)

  const apply = (laid: PlateLayout) => {
    laidFrom.current = JSON.stringify(laid.settings)
    setLayout(laid)
    setError(null)
    onLayout?.({ plates: laid.plates.length, hanging: hangingOff(laid), needed: laid.needed, arranges: arrangesIn(laid) })
  }

  // The plate's settings change from here or from elsewhere, the agent included. Each
  // layout says which settings it was made from, so settings that match the one on
  // screen are its own echo and anything else is laid out again.
  const [refresh, setRefresh] = useState(0)
  const laidFrom = useRef<string | null>(null)
  useEffect(() => {
    if (laidFrom.current !== null && laidFrom.current !== settingsKey) setRefresh((n) => n + 1)
  }, [settingsKey])

  useEffect(() => {
    let live = true
    setPending((n) => n + 1)
    fetchPlate(projectId)
      .then((laid) => live && apply(laid))
      .catch((e) => live && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setPending((n) => n - 1))
    return () => {
      live = false
    }
  }, [projectId, buildKey, refresh])

  const change = useCallback(
    (what: Parameters<typeof setPlate>[1]) => {
      setPending((n) => n + 1)
      setPlate(projectId, what)
        .then(apply)
        .catch((e) => setError(e instanceof Error ? e.message : String(e)))
        .finally(() => setPending((n) => n - 1))
    },
    [projectId]
  )

  const plates = layout?.plates ?? []
  // A newer layout can have fewer plates than the one a tab was picked on.
  const at = Math.max(0, Math.min(shown, plates.length - 1))
  const plate = plates[at] ?? null
  const hanging = hangingOff(layout)
  const onPlate = (layout?.items ?? []).filter((item) => item.on && item.count > 0 && !item.too_big && !item.error)
  const byName = new Map(parts.map((p) => [p.name, p]))
  const costs = onPlate.map((item) => {
    const part = byName.get(item.name)
    // A part's price is for its defaults, so a part at a variant counts as not priced yet.
    const price = part && !item.variant && priced(part)
    return price ? { seconds: price.seconds * item.count, grams: (price.grams ?? 0) * item.count } : null
  })
  const seconds = costs.reduce((sum, c) => sum + (c?.seconds ?? 0), 0)
  const grams = costs.reduce((sum, c) => sum + (c?.grams ?? 0), 0)

  // Keeping what fits keeps whole sets: an assembly that only partly fits comes off whole.
  const keepWhatFits = () => {
    const fitting = new Map<string, number>()
    for (const piece of plates[0]?.pieces ?? []) if (piece.on) fitting.set(piece.name, (fitting.get(piece.name) ?? 0) + 1)
    const keep: Record<string, { count: number }> = {}
    for (const item of onPlate) keep[item.key] = { count: Math.floor((fitting.get(pieceName(item)) ?? 0) / (item.pieces || 1)) }
    change({ parts: keep })
  }

  const exportOne = async (index: number | "all", open: boolean) => {
    const label = index !== "all" && plates.length > 1 ? `plate ${index + 1}` : "the plate"
    const id = `plate-${projectId}-${index}-${Date.now()}`
    const title = open && slicer ? `Opening ${label} in ${slicer.name}` : `Exporting ${label}`
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename, note } = await exportPlate(projectId, index)
      if (open && slicer && onOpenInSlicer) {
        await onOpenInSlicer(filename, blob, slicer.app)
        activity({ id, title, detail: note ? `Saved to Downloads. ${note}` : "Saved to Downloads", tone: "done" })
      } else {
        const where = await save(filename, blob)
        const saved = where ? `Saved to ${where}` : "Saved"
        activity({ id, title, detail: note ? `${saved}. ${note}` : saved, tone: "done" })
      }
    } catch (failure) {
      activity({ id, title, detail: failure instanceof Error ? failure.message : "The plate did not export.", tone: "fail" })
    }
  }

  const exportAll = async () => {
    for (let i = 0; i < plates.length; i++) await exportOne(i, false)
  }

  const blocked = busy || hanging > 0 || plates.length === 0
  const arranges = arrangesIn(layout)
  const bed = layout?.bed

  return (
    <>
      <StageColumn>
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {plate?.glb_url ? (
            <ViewerIsland
              key={plate.glb_url}
              glbUrl={absolute(plate.glb_url)}
              bed={bed ?? null}
              className={clsx("min-h-0 flex-1 transition-opacity duration-300", busy && "opacity-45")}
            />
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
          {layout?.split && plates.length > 1 ? (
            <div role="tablist" aria-label="Plates" className="panel absolute top-4 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-[6px] p-1">
              {plates.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === at}
                  onClick={() => setShown(i)}
                  className={clsx("mono-label rounded-[3px] px-3 py-1.5", i === at ? "bg-ink text-ground" : "text-ink-soft hover:bg-raised")}
                >
                  Plate {i + 1}
                </button>
              ))}
            </div>
          ) : null}
          <div className="absolute inset-x-4 bottom-4 z-10 flex justify-center">
            {error ? (
              <p role="alert" className="panel mono-caption px-3 py-2 text-fail">{error}</p>
            ) : hanging > 0 && bed ? (
              <div role="status" className="panel flex flex-wrap items-center gap-3 border-fail! bg-fail-wash px-3 py-2">
                <span className="text-fail"><Icon name="warning" /></span>
                <span className="text-[13px] text-ink">
                  <strong>{hanging} {hanging === 1 ? "piece sits" : "pieces sit"}</strong> past the edge of the {bed[0]} × {bed[1]} mm plate.
                </span>
                <Button variant="accent" size="md" disabled={busy} onClick={() => change({ split: true })}>
                  Split onto {layout?.needed} plates
                </Button>
                <Button variant="outline" size="md" disabled={busy} onClick={keepWhatFits}>
                  Keep what fits
                </Button>
              </div>
            ) : layout?.split && plates.length > 1 ? (
              <p className="panel mono-caption px-3 py-2 text-ink-soft">
                Split across {plates.length} plates, one file each.{" "}
                <button type="button" className="underline underline-offset-2 hover:text-ink" onClick={() => change({ split: false })}>
                  Put it back on one
                </button>
              </p>
            ) : null}
          </div>
        </div>
      </StageColumn>

      <aside aria-label="On the plate" className="panel flex w-[288px] shrink-0 flex-col overflow-hidden">
        <PanelStrip label="On the plate" inset={16} trailing={bed ? `${bed[0]} × ${bed[1]} mm` : undefined} />
        <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {(layout?.items ?? []).map((item, i, items) => {
            // A part's rows sit together, and the last of them offers the variants not on yet.
            const last = items[i + 1]?.part_id !== item.part_id
            const on = new Set(items.filter((other) => other.part_id === item.part_id).map((other) => other.variant))
            const left = last ? item.variants.filter((v) => !on.has(v)) : []
            return (
              <Fragment key={item.key}>
                <PlateRow
                  item={item}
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
                      portal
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
            <p className="mono-caption text-muted">Leaves out parts the slicer has not priced yet.</p>
          ) : null}
          <div className="flex flex-col gap-2">
            <Button variant="accent" size="md" icon="download" disabled={blocked} onClick={() => void exportAll()}>
              {plates.length > 1 ? `Export ${plates.length} plates` : "Export 3MF"}
            </Button>
            {slicer && onOpenInSlicer ? (
              // Arranged, the whole set goes, hanging pieces too: the slicer finds them room.
              <Button
                variant="outline"
                size="md"
                disabled={arranges ? busy || plates.length === 0 : blocked}
                onClick={() => void exportOne(arranges ? "all" : at, true)}
              >
                {!arranges && plates.length > 1 ? `Open plate ${at + 1} in ${slicer.name}` : `Open in ${slicer.name}`}
              </Button>
            ) : null}
          </div>
          <p className="mono-caption text-muted">
            {arranges && slicer
              ? `${slicer.name} arranges the whole set onto its own plates, often fewer.`
              : plates.length > 1
                ? `${folder}, one 3MF per plate.`
                : `${folder} on one plate.`}
          </p>
        </div>
      </aside>
    </>
  )
}

const spokenNameOf = (part: Part | undefined, fallback: string) => (part ? spokenName(part) : fallback)

function PlateRow({
  item,
  part,
  busy,
  onChange,
  onRemove,
}: {
  item: PlateItem
  part: Part | undefined
  busy: boolean
  onChange: (change: { count?: number; on?: boolean }) => void
  /** Takes a variant's row off the plate; a part's defaults always keep theirs. */
  onRemove?: () => void
}) {
  const name = spokenNameOf(part, item.name)
  // Named with its variant wherever the row is read out alone, so three sizes stay apart.
  const which = item.variant === null ? name : `${name}, ${item.variant}`
  const price = part ? priced(part) : null
  // The kernel's last line ("Standard_Failure") is rarely the reason; the part's own
  // view has the whole error, so the row points there and keeps the line as a hint.
  const why = item.error ? "Did not build. Open it to see why" : item.too_big ? "Bigger than the bed, so it cannot go on" : null
  const id = useId()
  return (
    <li className={clsx("flex items-center gap-3 border-b border-line-soft px-4 py-2.5", !item.on && "opacity-60")}>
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
        {why || item.variant === null ? (
          <span className={clsx("mono-caption truncate", why ? "text-fail" : "text-muted")} title={item.error ?? why ?? undefined}>
            {why ?? (price ? `${printTime(price.seconds)} each` : "Not sliced yet")}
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
    </li>
  )
}

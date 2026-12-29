import { useEffect, useRef, useState } from "react"
import { Button, Icon, heardMm, rev, useSizeSaid, useUnit } from "@nurb/ui"
import { comparePrint, printDownloads, type PrintDifference, type PrintDownload, type PrintResult } from "./api"

const field = "h-7 min-w-0 rounded-[3px] border border-line bg-ground px-1.5 text-[13px] text-ink focus-visible:outline-accent"
const date = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
type Said = ReturnType<typeof useSizeSaid>

function label(item: PrintDownload) {
  return [rev(item.revision), item.format.toUpperCase(), date.format(new Date(item.created_at))].join(" · ")
}

interface Draft {
  kind: string
  value: string
  file?: File
  busy?: boolean
  error?: string
  result?: PrintResult
}

type Session = {
  selected?: string
  drafts: Record<string, Draft>
}

// History unmounts its popover on dismissal. The menu owns the comparison until the next build.
export function usePrintComparison() {
  const [expanded, setExpanded] = useState(false)
  const [session, setSession] = useState<Session>({ drafts: {} })
  return { expanded, setExpanded, session, setSession }
}

export function PrintComparison({ partId, state, onAsk }: {
  partId: string
  state: ReturnType<typeof usePrintComparison>
  onAsk?: (text: string) => void
}) {
  const { expanded, setExpanded, session, setSession } = state
  const [items, setItems] = useState<PrintDownload[]>()
  const [error, setError] = useState("")
  useEffect(() => {
    if (!expanded) return
    let live = true
    setError("")
    printDownloads(partId).then(({ downloads }) => {
      if (!live) return
      setItems(downloads)
      setSession((previous) => ({
        selected: downloads.find((d) => d.id === previous.selected)?.id ?? downloads[0]?.id,
        drafts: Object.fromEntries(downloads.filter((d) => previous.drafts[d.id]).map((d) => [d.id, previous.drafts[d.id]])),
      }))
    }).catch((e: Error) => live && setError(e.message))
    return () => { live = false }
  }, [expanded, partId, setSession])

  const item = items?.find((d) => d.id === session.selected)
  return (
    <details open={expanded} onToggle={(e) => setExpanded(e.currentTarget.open)}
      className="group border-b border-line-soft px-3 text-xs leading-4 text-ink-soft">
      <summary className="text-label flex h-10 cursor-pointer list-none items-center gap-[9px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <Icon name="ruler" className="text-ink-soft" />
        Compare a print
        <Icon name="chevron-right" className="ml-auto text-muted transition-transform group-open:rotate-90" />
      </summary>
      {error ? <p role="alert" className="text-fail">{error}</p> : !items ? (
        <p role="status">Finding downloads…</p>
      ) : !item ? (
        <p className="pb-2">Use Download to save a single piece as STL or 3MF first. This computer keeps the last ten files up to 100 MB each.</p>
      ) : (
        <div className="flex flex-col gap-2 pt-0.5 pb-2">
          <select aria-label="Printed download" value={item.id} className={field}
            onChange={(e) => {
              const selected = e.target.value
              setSession((prev) => ({ ...prev, selected }))
            }}>
            {items.map((entry, i) => (
              <option key={entry.id} value={entry.id}>
                {label(entry)}{items.some((other) => other !== entry && label(other) === label(entry)) ? " · #" + (items.length - i) : ""}
              </option>
            ))}
          </select>
          <p className="wrap-anywhere">
            {item.printer_name || "No printer selected"} · {item.machine[1].toUpperCase()} · {item.machine[2]} mm nozzle
            {Object.entries(item.overrides).map(([name, value]) => " · " + name.replace(/_/g, " ") + " " + value)}
          </p>
          {item.changed ? (
            <p className="font-bold text-warn">The design or printer setup changed since this download.</p>
          ) : null}
          <Evidence key={item.id} partId={partId} item={item} onAsk={onAsk}
            draft={session.drafts[item.id] ?? { kind: "X", value: "" }}
            save={(draft) => setSession((prev) => ({ ...prev, drafts: { ...prev.drafts, [item.id]: draft } }))} />
        </div>
      )}
    </details>
  )
}

function Evidence({ partId, item, draft, save, onAsk }: {
  partId: string
  item: PrintDownload
  draft: Draft
  save: (draft: Draft) => void
  onAsk?: (text: string) => void
}) {
  const { kind, value, file, busy, result } = draft
  const photo = kind === "photo"
  const unit = useUnit()
  const picker = useRef<HTMLInputElement>(null)
  const error = draft.error ?? (result?.unseen ? result.message : undefined)

  async function compare(input: Draft) {
    save({ ...input, busy: true })
    try {
      const reply = await comparePrint(partId, item.id, input.kind, unit && input.value ? String(heardMm(input.value, unit)) : input.value, input.file ?? null)
      save({ ...input, result: reply })
    } catch (failure) {
      save({ ...input, error: failure instanceof Error ? failure.message : "Could not compare this print. Try again." })
    }
  }

  return (
    <>
      <form onSubmit={(e) => {
        e.preventDefault()
        if (!photo && !busy) void compare({ kind, value, file })
      }}>
        <fieldset disabled={busy} className="flex min-w-0 flex-wrap items-center gap-2">
          <select aria-label="Print evidence" className={field} value={kind} onChange={(e) => save({ kind: e.target.value, value: "" })}>
            {["X", "Y", "Z"].map((axis) => <option key={axis} value={axis}>Outside {axis}</option>)}
            <option value="photo">Photo</option>
            <option value="scan">Scan</option>
          </select>
          {photo || kind === "scan" ? (
            <>
              <p className="w-full">{photo
                ? "Look for rubbing or gaps. The photo stays on this device and can’t give an exact size."
                : "Works for a flat plate with one off-center hole. Choose an STL scan in millimeters."}</p>
              <input hidden ref={picker} type="file" accept={photo ? "image/*" : ".stl"}
                onChange={(e) => {
                  const picked = e.target.files?.[0]
                  if (!picked) return
                  e.target.value = ""
                  const next = { kind, value: "", file: picked }
                  if (photo) void compare(next)
                  else save(next)
                }} />
              <Button onClick={() => picker.current?.click()}>{photo ? "Choose photo" : "Choose scan"}</Button>
              {file ? <span className="min-w-0 flex-1 truncate" title={file.name}>{file.name}</span> : null}
            </>
          ) : (
            <input type={unit ? "text" : "number"} aria-label={"Full outside " + kind + (unit ? " in inches" : " in mm")} className={field + " w-16 flex-1"}
              required step="any" min="0.0001" placeholder={unit ?? "mm"} value={value} onChange={(e) => save({ kind, value: e.target.value })} />
          )}
          {!photo ? (
            <Button type="submit" variant="ink" disabled={busy || (kind === "scan" && !file)}>{busy ? "Checking…" : "Compare"}</Button>
          ) : null}
        </fieldset>
      </form>
      {photo && file ? <PhotoPair file={file} reference={result?.reference_png} busy={busy} /> : null}
      {error ? <p role="alert" className="font-medium text-fail">{error}</p> : null}
      {result && !photo && !error ? <Verdict item={item} result={result} onAsk={onAsk} /> : null}
    </>
  )
}

function PhotoPair({ file, reference, busy }: { file: File; reference?: string; busy?: boolean }) {
  const [url, setUrl] = useState("")
  useEffect(() => {
    const src = URL.createObjectURL(file)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [file])
  const image = "h-40 w-full rounded-[3px] bg-raised object-contain"
  return (
    <>
      <figure>
        <figcaption className="mb-1 font-bold text-ink">Your photo</figcaption>
        {url ? <img alt="Your print" src={url} className={image} /> : null}
      </figure>
      <figure>
        <figcaption className="mb-1 font-bold text-ink">Design</figcaption>
        {busy ? <p role="status">Loading the downloaded design…</p> : null}
        {reference ? <img alt="Downloaded design" src={"data:image/png;base64," + reference} className={image} /> : null}
      </figure>
    </>
  )
}

function difference(row: PrintDifference, mm: Said) {
  return row.difference_mm === 0 ? "Matches the download" :
    mm(Math.abs(row.difference_mm)) + " " + row.material + " material across " + row.feature
}

function Verdict({ item, result, onAsk }: { item: PrintDownload; result: PrintResult; onAsk?: (text: string) => void }) {
  const mm = useSizeSaid()
  const [copy, setCopy] = useState<"ready" | "copied" | "manual">("ready")
  const rows = result.result ? [result.result] : result.differences ?? []
  const coverage = result.evidence && Math.min(...Object.values(result.evidence.coverage))
  const request = "Make a small fit test for the mating area only. Leave the original unchanged. " +
    "Use the print from " + label(item) + " (export " + item.id + "). " +
    (item.changed ? "The design or printer setup changed. Check the original download first. " : "") +
    rows.map((row) => row.feature + ": measured " + mm(row.measured_mm) + ". ").join("") + result.message
  return (
    <>
      <div role="status" className="space-y-2">
        {rows.length ? rows.map((row) => (
          <div key={row.feature}>
            <p className="mb-1 text-[13px] font-bold text-ink">{difference(row, mm)}</p>
            <p>{result.evidence ? "Scan measured" : "Print measured"} {mm(row.measured_mm)}. The download was {mm(row.design_mm)}.{" "}
              {row.correction_mm ? <>Try {row.correction_mm < 0 ? "reducing" : "increasing"} that span by {mm(Math.abs(row.correction_mm))} on a small fit test first.</> : null}
            </p>
          </div>
        )) : <p>{result.message}</p>}
        {coverage !== undefined && coverage < 1 ? <p>The least visible surface was {Math.floor(coverage * 100)}% scanned. Unseen areas were excluded.</p> : null}
      </div>
      {rows.some((row) => row.correction_mm !== 0) ? (
        <Button className="self-start" onClick={async () => {
          if (onAsk) return onAsk(request)
          try {
            await navigator.clipboard.writeText(request)
            setCopy("copied")
          } catch {
            setCopy("manual")
          }
        }}>{onAsk ? "Draft fit test request" : copy === "copied" ? "Request copied" : "Copy fit test request"}</Button>
      ) : null}
      {copy === "manual" ? <textarea aria-label="Fit test request" readOnly value={request} onFocus={(e) => e.target.select()} /> : null}
    </>
  )
}

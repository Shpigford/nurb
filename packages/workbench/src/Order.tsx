import clsx from "clsx"
import { Fragment, useEffect, useState, type ReactNode } from "react"
import { Button, Icon, type Params } from "@nurb/ui"
import { activity } from "./activity"
import { exportOrder, fetchOrder, type Making, type OrderPiece, type Part } from "./api"
import { useLive } from "./live"

const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)
const heading = "text-label font-semibold text-ink"
const line = "text-[13px] leading-[18px]"
const link = "rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
const SERVICES = [{ name: "SendCutSend", url: "https://sendcutsend.com" }, { name: "OSH Cut", url: "https://www.oshcut.com" }]

export const orderRows = (making: Making | null) => making?.rows.filter((one) => one.how === "ordered") ?? []

/** What the panels of Make need to hand over an ordered piece. */
export interface OrderActions {
  save: (filename: string, blob: Blob) => Promise<string | void>
  /** Starts a message in the chat. */
  onAsk?: (text: string) => void
  onOpenLink?: (url: string) => void
}

/** The checks on each ordered piece, asked for again whenever the build or the person's units change. */
function useOrder(part: Part, values: Params, on: boolean) {
  const [found, setFound] = useState<{ unit: "in" | "mm"; pieces: OrderPiece[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const [again, setAgain] = useState(0)
  const refresh = () => setAgain((n) => n + 1)
  useLive((event) => {
    if (event.kind === "tools") refresh()
  })
  useEffect(() => {
    if (!on) return
    const controller = new AbortController()
    setBusy(true)
    fetchOrder(part.id, values, controller.signal)
      .then(
        (now) => {
          if (controller.signal.aborted) return
          setFound(now)
          setError(null)
        },
        (failure) => {
          if (controller.signal.aborted) return
          setFound(null)
          setError(message(failure, "The checks did not load."))
        }
      )
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [part.id, part.build?.id, part.build?.checking, JSON.stringify(values), on, again])
  return { found, error, busy, refresh }
}

function Said({ icon, children }: { icon?: "check" | "warning"; children: ReactNode }) {
  return (
    <li className={clsx("flex items-start gap-2", line, icon === "warning" ? "text-ink" : icon ? "text-ink-soft" : "text-muted")}>
      {icon ? <Icon name={icon} className={clsx("mt-[3px] shrink-0", icon === "check" ? "text-pass" : "text-warn")} /> : null}
      <span className="min-w-0 flex-1 text-pretty">{children}</span>
    </li>
  )
}

const and = (names: string[]) => names.join(" and ")

/**
 * What a cutting service makes: each piece with its checks, a page to try it on paper, and the file to
 * upload. `alone` is a design with nothing to cut or print, where the file is the one thing to take away.
 */
export function OrderSections({ part, making, values, building, count = 1, alone, save, onAsk, onOpenLink }: OrderActions & { part: Part; making: Making; values: Params; building: boolean; count?: number; alone?: boolean }) {
  const rows = orderRows(making)
  const { found, error, busy, refresh } = useOrder(part, values, rows.length > 0)
  const [paper, setPaper] = useState<"letter" | "a4" | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  if (!rows.length) return null
  // Checks for the shape before this one are not checks of this one.
  const waiting = busy || building || !!part.build?.checking
  const pieces: OrderPiece[] = !waiting && found ? found.pieces : rows.map((row) => ({ name: row.name, count: row.count, material: row.material ?? "" }))
  const page = paper ?? (found?.unit === "mm" ? "a4" : "letter")
  const one = pieces.length === 1

  const download = async (piece: OrderPiece, on?: "letter" | "a4") => {
    const id = `order-${part.id}-${Date.now()}`
    const title = on ? `Drawing ${piece.name} at true size` : `Writing the file for ${piece.name}`
    setSaving(piece.name)
    activity({ id, title, tone: "working" })
    try {
      const { blob, filename } = await exportOrder(part.id, values, piece.name, on)
      const where = await save(filename, blob)
      activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
    } catch (failure) {
      activity({ id, title, detail: message(failure, "The file did not finish."), tone: "fail" })
      refresh()
    } finally {
      setSaving(null)
    }
  }

  const checked = waiting ? [] : (found?.pieces ?? []).filter((piece) => piece.size)
  const paperSizes = (
    <>
      {(["letter", "a4"] as const).map((size) => (
        <button key={size} type="button" aria-pressed={page === size} onClick={() => setPaper(size)}
          className={clsx("rounded-[3px] px-1.5 py-0.5 text-xs leading-4 focus-visible:outline-2 focus-visible:outline-accent", page === size ? "font-semibold text-ink" : "text-muted hover:text-ink")}>
          {size === "letter" ? "US Letter" : "A4"}
        </button>
      ))}
    </>
  )
  const onPaper = (piece: OrderPiece) => <Button size="md" disabled={saving !== null} onClick={() => void download(piece, page)}>Print on paper</Button>
  // Several pieces inside the same limits say so once, under all of them.
  const same = checked.length > 1 && checked.length === pieces.length && !!checked[0].fits?.length && checked.every((piece) => and(piece.fits ?? []) === and(checked[0].fits!))
  const inside = ({ fits = [], read }: OrderPiece, whose: string) => (
    <Said icon="check">
      {whose} within what {and(fits)} publish{fits.length === 1 ? "es" : ""}, read {read}. {fits.length === 1 ? "Their site checks" : "Their sites check"} again when you upload.
    </Said>
  )
  const quiet = (piece: OrderPiece) => [...(piece.notes ?? []), ...(piece.other ?? []), ...(one ? piece.unknown ?? [] : [])]
  const unknown = one ? [] : [...new Set(checked.flatMap((piece) => piece.unknown ?? []))]

  return (
    <section aria-label="Order" className="border-b border-line-soft last:border-b-0">
      <h2 className={`${heading} px-4 pt-3 pb-1`}>{one && pieces[0].count * count === 1 ? "Order this" : "Order these"}</h2>
      {pieces.map((piece) => {
        const fix = [piece.refused, ...(piece.wrong ?? [])].filter(Boolean).join(" ")
        const ready = !waiting && !!piece.size
        const accent = alone && one ? "accent" : undefined
        const checks = ready ? [
          ...(piece.wrong ?? []).map((why) => <Said key={why} icon="warning">{why}</Said>),
          piece.wrong?.length && onAsk ? <li key="fix" className="pl-5"><button type="button" className={clsx(line, link)} onClick={() => onAsk(`Change ${piece.name} so a cutting service can make it. ${fix}`)}>Fix this in the chat</button></li> : null,
          piece.fits?.length ? (same ? null : <Fragment key="fits">{inside(piece, "Its shape, size and thickness are")}</Fragment>) : piece.wrong?.length ? <Said key="read">Limits read {piece.read}. They may have changed.</Said> : null,
          ...quiet(piece).map((why) => <Said key={why}>{why}</Said>),
        ].filter(Boolean) : []
        return (
          <div key={piece.name} role="group" aria-label={piece.name} className="not-first-of-type:border-t border-line-soft">
            <dl className={clsx("px-4", one ? "pb-3" : "pt-2 pb-2")}>
              {[
                [piece.name, `×${piece.count * count}`, true],
                [piece.material, piece.thick && `${piece.thick} thick`],
                ...(piece.size ? [["Size", piece.size]] : []),
              ].map(([what, value, strong]) => (
                <div key={String(what)} className="flex min-h-6 items-center gap-3">
                  <dt className="text-label min-w-0 flex-1 truncate font-normal text-ink-soft first-letter:uppercase" title={String(what)}>{what}</dt>
                  <dd className={clsx("text-label shrink-0 font-medium", strong ? "text-ink" : "text-muted")}>{value}</dd>
                </div>
              ))}
            </dl>
            {piece.refused ? (
              <div role="alert" className="flex flex-col gap-3 border-t border-line-soft px-4 py-3">
                <ul><Said icon="warning">No file yet: {piece.refused}</Said></ul>
                {onAsk ? <Button variant={accent} size="md" onClick={() => onAsk(`Fix ${piece.name} so I can order it. ${fix}`)}>Fix this in the chat</Button> : null}
              </div>
            ) : ready ? (
              <>
                {checks.length ? <ul aria-label="Checks" className={clsx("flex flex-col gap-2 px-4", one ? "border-t border-line-soft py-3" : "pb-2.5")}>{checks}</ul> : null}
                {one ? (
                  <>
                    <div className="flex flex-col gap-2 border-t border-line-soft px-4 py-3">
                      <p className={clsx(line, "text-pretty text-ink-soft")}>Print it on paper first and lay it on the real thing.</p>
                      <div className="flex items-center gap-1"><span className="mr-2">{onPaper(piece)}</span>{paperSizes}</div>
                    </div>
                    <div className="flex flex-col border-t border-line-soft px-3 pt-3 pb-2">
                      <Button variant={accent} size="md" disabled={saving !== null} onClick={() => void download(piece)}>Download DXF</Button>
                    </div>
                  </>
                ) : (
                  <div className="flex gap-2 px-4 pt-0.5 pb-3">
                    <Button size="md" disabled={saving !== null} onClick={() => void download(piece)}>Download DXF</Button>
                    {onPaper(piece)}
                  </div>
                )}
              </>
            ) : error ? (
              <div role="alert" className="flex flex-col gap-2 border-t border-line-soft px-4 py-3">
                <p className={clsx(line, "text-ink")}>{error}</p>
                <Button size="md" onClick={refresh}>Try again</Button>
              </div>
            ) : (
              <p role="status" className={clsx(line, "border-t border-line-soft px-4 py-3 text-muted")}>Checking it…</p>
            )}
          </div>
        )
      })}
      {!one && checked.length ? (
        <div className="flex flex-col gap-2 border-t border-line-soft px-4 py-3">
          {same || unknown.length ? (
            <ul aria-label="Checks" className="flex flex-col gap-2">
              {same ? inside(checked[0], "They are all") : null}
              {unknown.map((why) => <Said key={why}>{why}</Said>)}
            </ul>
          ) : null}
          <p className={clsx(line, "text-pretty text-ink-soft")}>Print them on paper first and lay them on the real thing.</p>
          <div className="-ml-1.5 flex items-center gap-1">{paperSizes}</div>
        </div>
      ) : null}
      {checked.length ? (
        <p className={clsx("pt-0.5 pb-3 text-xs leading-[17px] text-pretty text-muted", one ? "px-3" : "px-4")}>
          {one ? "The file is" : "The files are"} in {found?.unit === "in" ? "inches" : "millimeters"}. Upload {one ? "it" : "them"} at{" "}
          {SERVICES.map(({ name, url }, i) => (
            <span key={name}>
              {i ? ", " : ""}
              <a href={url} target="_blank" rel="noreferrer" className="underline decoration-1 underline-offset-2 hover:text-ink"
                onClick={(e) => {
                  if (!onOpenLink) return
                  e.preventDefault()
                  onOpenLink(url)
                }}>{name}</a>
            </span>
          ))}{" "}
          or another cutting service. You order and pay there.
        </p>
      ) : null}
    </section>
  )
}

import clsx from "clsx"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { Button, Icon, relativeTime, type Params } from "@nurb/ui"
import type { Look } from "./together"
import { previewShare, reviewShare, type ShareReview, sharePart, unsharePart, type PartShare } from "./api"

/**
 * The header's Share cell: a public link to the part on nurb.app, no account. The link
 * shows the part at the numbers on the sliders, and anyone with it can download the
 * files or open a copy in nurb. A part that has built again since keeps its link and
 * offers to bring it up to date, because the link may already be in someone's inbox.
 */
export function ShareMenu({
  partId,
  buildId,
  share,
  values,
  onCopy,
  onOpenLink,
  together,
}: {
  partId: string
  buildId?: string
  share: PartShare | null
  /** The slider values on screen, which is what the link will show. */
  values: Params
  /** The desktop copies through its own clipboard; a browser uses the page's. */
  onCopy?: (text: string) => Promise<void>
  onOpenLink?: (url: string) => void
  /** Inviting someone to look at the part live. Only a host that can stay in touch with them offers it. */
  together?: { look?: Look; invite: () => Promise<void>; end: () => void }
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<"share" | "stop" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [anchor, setAnchor] = useState<CSSProperties>()
  const [review, setReview] = useState<ShareReview>()
  const [retry, setRetry] = useState(0)
  const needsReview = open && !share?.current
  const inputs = JSON.stringify(values)
  useEffect(() => {
    setReview(undefined)
    setError(null)
    if (!needsReview) return
    let current = true
    reviewShare(partId, JSON.parse(inputs)).then(
      (data) => { if (current) setReview(data) },
      (err: Error) => { if (current) setError(err.message) }
    )
    return () => { current = false }
  }, [partId, buildId, inputs, needsReview, retry])
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setOpen(false)
    setError(null)
  }, [partId])

  useEffect(() => {
    if (!open) {
      setConfirming(false)
      setCopied(false)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    const rect = trigger.current?.getBoundingClientRect()
    if (!rect) return
    const position = () => {
      const bounds = trigger.current?.getBoundingClientRect() ?? rect
      const right = Math.max(8, Math.min(window.innerWidth - 348, window.innerWidth - bounds.right))
      setAnchor({ position: "fixed", top: bounds.bottom + 4, right, maxHeight: window.innerHeight - bounds.bottom - 12 })
    }
    position()
    panel.current?.focus()
    window.addEventListener("resize", position)
    return () => window.removeEventListener("resize", position)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!trigger.current?.contains(target) && !panel.current?.contains(target)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const run = (kind: "share" | "stop", work: () => Promise<unknown>) => {
    setBusy(kind)
    setError(null)
    work()
      .catch((failure: unknown) => setError(failure instanceof Error ? failure.message : "That did not work. Try again."))
      .finally(() => setBusy(null))
  }

  const write = onCopy ?? ((text: string) => navigator.clipboard.writeText(text))
  const copy = (url: string) => {
    write(url)
      .then(() => setCopied(true))
      .catch(() => setError("Could not copy. Select the link and copy it yourself."))
  }

  const open_ = onOpenLink ?? ((url: string) => void window.open(url, "_blank", "noopener"))

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        title={share ? "This part has a public link" : together ? "Look at this part with someone, or make a public link to it" : "Make a public link to this part"}
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "chrome flex h-[50px] items-center gap-2 border-l border-line px-3.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          open ? "bg-raised text-ink" : "text-muted hover:text-ink"
        )}
      >
        <Icon name="share" className={share ? "text-accent" : undefined} />
        <span className="mono-label max-sm:sr-only">{share ? "Shared" : "Share"}</span>
      </button>
      {open
        ? createPortal(
            <div
              ref={panel}
              role="dialog"
              tabIndex={-1}
              aria-label="Share this part"
              style={anchor}
              className="z-30 flex w-[340px] max-w-[calc(100vw-16px)] flex-col overflow-y-auto outline-none rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]"
            >
              {together ? <LookTogether key={partId} {...together} write={write} /> : null}
              <div className="flex h-8 shrink-0 items-center justify-between border-b border-line-soft px-3">
                <span className="font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase">
                  {share || together ? "Public link" : "Share"}
                </span>
                {share ? (
                  <span className="text-[12px] leading-4 text-muted">Shared {relativeTime(share.shared_at)}</span>
                ) : null}
              </div>
              <div className="flex flex-col gap-3 p-3">
                {share ? (
                  <>
                    <div className="flex gap-2">
                      <input
                        readOnly
                        aria-label="Link to this part"
                        value={share.url}
                        onFocus={(e) => e.currentTarget.select()}
                        className="mono-value h-7 min-w-0 flex-1 rounded-[3px] border border-line bg-raised px-2 text-ink focus:border-accent focus:outline-none"
                      />
                      <Button variant="accent" size="sm" onClick={() => copy(share.url)}>
                        {copied ? "Copied" : "Copy link"}
                      </Button>
                    </div>
                    {share.snapshot && <LiveSummary snapshot={share.snapshot} />}
                    {confirming ? (
                      <div className="flex items-center justify-between gap-2 border-t border-line-soft pt-3">
                        <p className="text-[13px] leading-[19px] text-ink-soft">Turn the link off?</p>
                        <div className="flex shrink-0 gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                            Keep it
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={busy !== null}
                            onClick={() => run("stop", () => unsharePart(partId).then(() => setOpen(false)))}
                          >
                            {busy === "stop" ? "Stopping…" : "Stop sharing"}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between border-t border-line-soft pt-3">
                        <Button variant="outline" size="sm" icon="eye" onClick={() => open_(share.url)}>
                          Open page
                        </Button>
                        <Button variant="ghost" size="sm" icon="stop" onClick={() => setConfirming(true)}>
                          Stop sharing
                        </Button>
                      </div>
                    )}
                  </>
                ) : null}
                {needsReview && (
                  <section className={clsx("flex flex-col gap-3 text-[13px] leading-[19px]", share && "border-t border-line pt-3")}>
                    {share && (
                      <div>
                        <h3 className="font-bold text-ink">Changed since you shared it.</h3>
                        <p className="text-muted">Visitors see the published version until you update the link.</p>
                      </div>
                    )}
                    {review ? (
                      <>
                        <p className="text-ink-soft">
                          {share && <strong className="block text-ink">After you update</strong>}
                          {review.fixed
                            ? review.fixed + " Anyone with the link can download a fixed-size copy. The original source and notes stay here."
                            : "Anyone with the link can download this part and open a copy with its source and notes."}
                        </p>
                        <Contents key={review.digest} review={review} id={partId} values={values} />
                        <Button
                          variant={share ? "ink" : "accent"}
                          size="md"
                          disabled={busy !== null}
                          onClick={() => run("share", () => sharePart(partId, values, review.digest))}
                        >
                          {share
                            ? busy === "share" ? "Updating…" : review.fixed ? "Update as fixed size" : "Update link"
                            : busy === "share" ? "Making the link…" : review.fixed ? "Share fixed size" : "Create link"}
                        </Button>
                      </>
                    ) : error ? (
                      <Button variant="outline" onClick={() => setRetry(retry + 1)}>Review again</Button>
                    ) : <p role="status" className="text-muted">Checking what’s included…</p>}
                  </section>
                )}
                {error ? <p role="alert" className="text-[13px] leading-[19px] text-fail">{error}</p> : null}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  )
}

/** Invites someone to look at the part while this window has it open. Not a public link: it ends, and it can be taken back. */
function LookTogether({ look, invite, end, write }: { look?: Look; invite: () => Promise<void>; end: () => void; write: (text: string) => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")

  const make = () => {
    setBusy(true)
    setCopied(false)
    setError("")
    // The desktop's commands fail with the sentence itself.
    invite().catch((why: unknown) => setError(typeof why === "string" ? why : "nurb could not make an invitation. Try again.")).finally(() => setBusy(false))
  }
  const copy = (url: string) => {
    write(url).then(() => setCopied(true)).catch(() => setError("Could not copy. Select the link and copy it yourself."))
  }
  const until = look && new Date(look.expiresAt)

  return (
    <section aria-label="Look together" className="shrink-0 border-b border-line text-[13px] leading-[19px]">
      <div className="flex h-8 items-center border-b border-line-soft px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase">Look together</div>
      <div className="flex flex-col gap-3 p-3">
        <p className="text-ink-soft">
          {look && look.link !== "connecting"
            ? "Anyone with this link can turn this part and point at it in their browser. The rest of your library stays private."
            : "Invite someone to turn this part and point at it in their browser, while you watch. The rest of your library stays private."}
        </p>
        {look && until && look.link !== "connecting" ? (
          <>
            <div className="flex gap-2">
              <input
                readOnly
                aria-label="Invitation link"
                value={look.url}
                onFocus={(e) => e.currentTarget.select()}
                className="mono-value h-7 min-w-0 flex-1 rounded-[3px] border border-line bg-raised px-2 text-ink focus:border-accent focus:outline-none"
              />
              <Button variant="ink" onClick={() => copy(look.url)}>{copied ? "Copied" : "Copy link"}</Button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-muted">
                Ends {until.toLocaleString(undefined, { weekday: "long", hour: "numeric", minute: "2-digit" })}, or when you quit nurb.
              </p>
              <Button variant="outline" onClick={end}>End for everyone</Button>
            </div>
          </>
        ) : (
          <Button variant="outline" size="md" disabled={busy} onClick={make}>{busy ? "Making the invitation…" : "Invite someone"}</Button>
        )}
        {error ? <p role="alert" className="text-fail">{error}</p> : null}
      </div>
    </section>
  )
}

function LiveSummary({ snapshot }: { snapshot: NonNullable<PartShare["snapshot"]> }) {
  const { fixed, size_mm, helpers, files, measurements } = snapshot
  const contents = [fixed ? "Fixed-size copy" : "Source included"]
  if (!fixed) {
    if (helpers) contents.push(helpers === 1 ? "1 helper" : helpers + " helpers")
    if (files) contents.push(files === 1 ? "1 file" : files + " files")
    if (measurements) contents.push(measurements === 1 ? "1 measurement" : measurements + " measurements")
  }
  return (
    <div className="text-[13px] leading-[19px]">
      {size_mm && <p className="font-bold text-ink">Published at {size_mm.map((n) => Number(n.toFixed(3))).join(" × ")} mm</p>}
      <p className="text-muted">{contents.join(" · ")}</p>
    </div>
  )
}

function Contents({ review, id, values }: { review: ShareReview; id: string; values: Params }) {
  const numeric = review.inputs.filter((p) => p.kind === "float" || p.kind === "int")
  const [changes, setChanges] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState("")
  const [error, setError] = useState("")
  const rows = {
    Inputs: review.inputs.map((p) => p.name.replace(/_/g, " ") + " " + (typeof p.value === "object" ? JSON.stringify(p.value) : p.value)),
    Helpers: review.helpers,
    Files: review.files,
    Measurements: review.measurements,
  }

  async function preview() {
    setBusy(true)
    setError("")
    setResult("")
    try {
      const overrides = Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, Number(value)]))
      const { size } = await previewShare(id, values, review.digest, overrides)
      setResult(size.join(" × ") + " mm")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not preview this size.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 text-[13px] leading-[19px] text-ink">
      <dl className="grid grid-cols-[106px_1fr] gap-y-1 border-y border-line-soft py-2.5 [overflow-wrap:anywhere]">
        {Object.entries(rows).map(([label, items]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd>{items.join(", ") || "None"}</dd>
          </div>
        ))}
        <dt className="text-muted">Engine</dt>
        <dd>
          <details className="font-mono text-xs">
            <summary className="cursor-pointer">{review.engine.slice(0, 8)}…</summary>
            {review.engine}
          </details>
        </dd>
      </dl>
      {review.preview && numeric.length > 0 && (
        <form className="flex flex-col gap-2" onSubmit={(event) => { event.preventDefault(); void preview() }}>
          <strong>Test another size</strong>
          <p>Send this sample to the test computer. The public link will use the inputs above.</p>
          {numeric.map(({ name, value, kind }) => (
            <label key={name} className="flex items-center justify-between gap-2 [overflow-wrap:anywhere]">
              {name.replace(/_/g, " ")}
              <input type="number" required step={kind === "int" ? 1 : "any"} disabled={busy}
                className="w-28 rounded border border-line bg-raised p-1.5 text-base focus:outline-accent"
                value={changes[name] ?? String(value)}
                onChange={(e) => {
                  setChanges({ ...changes, [name]: e.target.value })
                  setError("")
                  setResult("")
                }} />
            </label>
          ))}
          <Button type="submit" variant="outline" disabled={busy || !Object.keys(changes).length}>
            {busy ? "Testing size…" : "Preview size"}
          </Button>
          {error && <p role="alert" className="text-fail">{error}</p>}
          <strong role="status">{busy ? "The test can take a few minutes." : result}</strong>
        </form>
      )}
    </div>
  )
}

import clsx from "clsx"
import { useEffect, useRef, useState } from "react"
import { Button, Icon, useIsDark } from "@nurb/ui"
import { absolute, type AssemblyStep } from "./api"
import { stageOnTop } from "./stageOnTop"

/** One picture, which says that it is being drawn until it is. A page of twenty parts takes a few seconds. */
function Picture({ src, alt }: { src: string; alt: string }) {
  const [drawn, setDrawn] = useState<string | null>(null)
  return (
    <>
      {drawn === src ? null : <span aria-hidden className="absolute inset-0 m-auto size-4 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />}
      <img src={src} alt={alt} onLoad={() => setDrawn(src)} onError={() => setDrawn(src)} className="absolute inset-0 size-full object-contain" />
    </>
  )
}

const load = (src: string) =>
  new Promise<void>((done) => {
    const image = new Image()
    image.onload = image.onerror = () => done()
    image.src = src
  })

/** The steps for putting a part together, one at a time over the stage: the PDF's own pages. */
export default function AssemblySteps({ steps, at, onStep, onClose, onDownload }: {
  steps: AssemblyStep[]
  at: number
  onStep: (at: number) => void
  onClose: () => void
  onDownload: () => Promise<void>
}) {
  const dark = useIsDark()
  const [drawing, setDrawing] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  // The keyboard comes along, so Enter goes on to the next step.
  useEffect(() => next.current?.focus({ preventScroll: true }), [])
  const step = steps[Math.min(at, steps.length - 1)]
  const picture = (url: string) => `${absolute(url)}?theme=${dark ? "dark" : "light"}`
  const go = (by: number) => {
    const to = at + by
    if (to >= 0 && to < steps.length) onStep(to)
  }
  // The engine draws each picture when it is first asked for. The next steps' are asked for
  // while this one is read, one at a time, so going on shows them at once.
  useEffect(() => {
    let live = true
    void (async () => {
      for (const step of steps.slice(at, at + 3)) {
        for (const { url } of [...step.pictures, ...step.hardware]) {
          if (!live) return
          await load(picture(url))
        }
      }
    })()
    return () => {
      live = false
    }
  }, [steps, at, dark])
  // The whole page's arrows, because a click anywhere takes the focus off these buttons.
  const panel = useRef<HTMLElement>(null)
  const arrows = useRef(go)
  arrows.current = go
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
      if (!by || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      // Typing moves the caret, and a menu or a dialog has its own use for them.
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='dialog'], [role='menu']")) return
      if (!stageOnTop(panel.current)) return
      event.preventDefault()
      arrows.current(by)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  // Counted as the row that opens them counts: the pages of parts and hardware are not steps.
  const count = steps.filter((s) => /^\d+$/.test(s.heading)).length
  const numbered = /^\d+$/.test(step.heading)
  const last = at >= steps.length - 1
  const several = step.pictures.length > 1
  return (
    <section
      ref={panel}
      aria-label="Put it together"
      className="panel z-10 flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <header className="flex h-11 shrink-0 items-center gap-1 border-b border-line-soft pr-2 pl-4">
        <h2 className="text-label flex-1 font-semibold text-ink">Put it together</h2>
        <Button
          variant="ghost"
          size="sm"
          className="h-8"
          icon="download"
          disabled={drawing}
          onClick={() => {
            setDrawing(true)
            // A failure is reported by the caller; the button only has to come back.
            onDownload().catch(() => {}).finally(() => setDrawing(false))
          }}
        >
          {drawing ? "Drawing pages…" : "Download PDF"}
        </Button>
        <button type="button" aria-label="Close the steps" title="Back to the bed (Esc)" onClick={onClose} className="grid size-8 place-items-center rounded-[4px] text-muted hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
          <Icon name="xmark" />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 max-[1100px]:p-4">
        <p role="status" className="text-[20px] leading-[26px] font-semibold text-pretty text-ink">
          {numbered ? `${step.heading}. ` : ""}{step.text}
        </p>
        {step.hardware.length ? (
          <ul aria-label="For this step" className="flex flex-wrap gap-x-6 gap-y-2">
            {step.hardware.map((item) => (
              <li key={item.name} className="flex items-center gap-2 text-[13px] leading-[18px] text-ink-soft">
                <img src={picture(item.url)} alt="" className="h-9 w-12 object-contain" />
                {item.count} × {item.name}
              </li>
            ))}
          </ul>
        ) : null}
        <div className={clsx("grid min-h-[200px] flex-1 gap-4", several && "grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]")}>
          {step.pictures.map(({ url, label }) => (
            <figure key={url} className="flex min-h-[150px] min-w-0 flex-col items-center gap-1">
              <div className="relative min-h-0 w-full flex-1">
                <Picture src={picture(url)} alt={label || step.text} />
              </div>
              {label ? <figcaption className="text-label text-center font-normal text-ink-soft">{label}</figcaption> : null}
            </figure>
          ))}
        </div>
      </div>
      <footer className="flex h-14 shrink-0 items-center justify-between border-t border-line-soft px-3">
        <Button size="md" className="min-w-20" disabled={at === 0} onClick={() => go(-1)}>Back</Button>
        <span className="text-label font-normal text-muted tabular-nums">{numbered ? `Step ${step.heading} of ${count}` : step.heading}</span>
        <Button ref={next} variant="ink" size="md" className="min-w-20" onClick={() => (last ? onClose() : go(1))}>{last ? "Done" : "Next"}</Button>
      </footer>
    </section>
  )
}

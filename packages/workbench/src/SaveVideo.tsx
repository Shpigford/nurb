import clsx from "clsx"
import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"
import { Button, IconButton, canMakeVideo, useIsDark, useModal, videoOf, type VideoShape } from "@nurb/ui"
import { forgetVideo, smallerVideo, stopVideo, type Film, type VideoAsk, type VideoWork } from "./savedVideo"

const SHAPES: { shape: VideoShape; name: string; use: string; icon: string; room: string }[] = [
  { shape: "upright", name: "Upright", use: "For Reels, TikTok and Shorts", icon: "h-4 w-2.5", room: "h-[380px] w-[214px]" },
  { shape: "square", name: "Square", use: "For Instagram and Facebook", icon: "size-3.5", room: "size-[330px]" },
  { shape: "wide", name: "Wide", use: "For YouTube, X and everywhere else", icon: "h-2.5 w-[18px]", room: "h-[191px] w-[340px]" },
]
const KEY = "nurb.video"

function kept(): Pick<VideoAsk, "shape" | "made"> {
  try {
    const { shape, made } = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<VideoAsk>
    return { shape: SHAPES.some((one) => one.shape === shape) ? shape! : "upright", made: made !== false }
  } catch {
    return { shape: "upright", made: true }
  }
}

/** Why this computer can't make a video, in one sentence with what helps. Null when it can, and until that is known. */
export function useCantSave(): string | null {
  const [cant, setCant] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    void canMakeVideo().then((can) => live && !can && setCant(whyNoVideo()))
    return () => void (live = false)
  }, [])
  return cant
}
/** The same for this computer. The desktop app marks the page where its AppImage is the reason. */
export const whyNoVideo = () => whatHelps(navigator.userAgent, "__TAURI_INTERNALS__" in window, document.documentElement.hasAttribute("data-videos-need-deb"))
export function whatHelps(agent: string, app: boolean, needsDeb = false): string {
  if (!app) return "This browser can’t save videos. Open nurb in Chrome, Edge or Safari for that."
  if (needsDeb) return "nurb as an AppImage can’t save videos on this version of Linux. On Ubuntu and Debian, the .deb from nurb.app can."
  if (/Linux/.test(agent)) return "To save videos, install GStreamer’s H.264 plugin (on Ubuntu and Debian it’s gstreamer1.0-plugins-bad) and open nurb again."
  if (/Windows/.test(agent)) return "To save videos, update Microsoft Edge WebView2 and open nurb again."
  return "To save videos, update macOS and open nurb again."
}

/** The video itself, playing in the shape it will have. */
function Preview({ film, title, shape, made }: { film: Film | null; title: string; shape: VideoShape; made: boolean }) {
  const dark = useIsDark()
  const still = useReducedMotion() === true
  const place = useRef<HTMLDivElement>(null)
  const ends = useRef(made)
  const jump = useRef<(() => void) | null>(null)
  // Its last seconds, where the words come or go.
  useEffect(() => {
    if (ends.current === made) return
    ends.current = made
    jump.current?.()
  }, [made])
  const [here, setHere] = useState(false)
  useEffect(() => {
    if (!film) return
    const off = new AbortController()
    let frame = 0
    let video: Awaited<ReturnType<typeof videoOf>> | null = null
    setHere(false)
    void videoOf(...film, { shape, title, made: true, size: 720, signal: off.signal }).then((it) => {
      if (off.signal.aborted || !place.current) return it.dispose()
      video = it
      it.canvas.className = "block h-full w-full"
      place.current.replaceChildren(it.canvas)
      setHere(true)
      let began = performance.now()
      const draw = (now: number) => {
        it.draw((Math.max(now - began, 0) / 1000) % it.seconds, ends.current)
        if (!still) frame = requestAnimationFrame(draw)
      }
      jump.current = () => {
        began = performance.now() - (it.seconds - 2.4) * 1000
        if (still) it.draw(it.seconds - 0.1, ends.current)
      }
      draw(began)
    }).catch(() => {})
    return () => {
      off.abort()
      cancelAnimationFrame(frame)
      jump.current = null
      video?.dispose()
    }
  }, [film, title, shape, dark, still])
  return (
    <div className={clsx("relative overflow-hidden rounded-md bg-stage", SHAPES.find((one) => one.shape === shape)!.room)}>
      <div ref={place} aria-hidden className={clsx("h-full w-full transition-opacity duration-200", !here && "opacity-0")} />
      {here ? null : <span role="status" aria-label="Getting the video ready" className="absolute inset-0 m-auto size-4 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />}
    </div>
  )
}

/** Which shape, and off it goes. */
export function SaveVideoDialog({ title, film, onSave, onClose }: { title: string; film: Film | null; onSave: (ask: Omit<VideoAsk, "of">) => void; onClose: () => void }) {
  const ref = useModal()
  const go = useRef<HTMLButtonElement>(null)
  useEffect(() => go.current?.focus(), [])
  const [{ shape, made }, setAsk] = useState(kept)
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ shape, made }))
    } catch {
      // Then the next one starts upright again.
    }
    onSave({ title, shape, made })
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="save-video-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      data-tauri-drag-region="false"
      className="modal panel m-auto w-[746px] max-w-[calc(100vw-32px)] overflow-hidden p-0 text-ink backdrop:bg-scrim/30"
    >
      <div className="flex max-md:flex-col">
        <div className="flex h-[440px] flex-1 items-center justify-center bg-raised max-md:h-[400px] max-md:flex-none">
          <Preview film={film} title={title} shape={shape} made={made} />
        </div>
        <div className="flex flex-1 flex-col justify-between gap-5 px-6 pt-[22px] pb-6">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 id="save-video-title" className="text-[20px] leading-[26px] font-semibold text-ink">Save video</h2>
              <IconButton icon="xmark" label="Close" onClick={onClose} />
            </div>
            <div role="radiogroup" aria-label="Shape" className="flex flex-col gap-2">
              {SHAPES.map((one) => (
                <label key={one.shape} className={clsx("flex cursor-pointer items-center gap-3 rounded-sm border px-3 py-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent", one.shape === shape ? "border-ink" : "border-line hover:border-panel-edge")}>
                  <input type="radio" name="video-shape" className="sr-only" checked={one.shape === shape} onChange={() => setAsk({ shape: one.shape, made })} />
                  <span aria-hidden className="flex size-5 shrink-0 items-center justify-center"><span className={clsx("rounded-[2px] border-[1.5px]", one.icon, one.shape === shape ? "border-ink" : "border-muted")} /></span>
                  <span className="flex flex-col">
                    <span className="text-[14px] leading-5 font-semibold text-ink">{one.name}</span>
                    <span className="text-[13px] leading-[18px] text-ink-soft">{one.use}</span>
                  </span>
                </label>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] leading-5 text-ink">
              <input type="checkbox" className="size-4 accent-ink" checked={made} onChange={(event) => setAsk({ shape, made: event.target.checked })} />
              End with “Made with nurb”
            </label>
          </div>
          <Button ref={go} variant="ink" size="md" className="w-full" onClick={save}>Save video</Button>
        </div>
      </div>
    </dialog>
  )
}

/** What this computer calls the place where files are. */
const folder = () => (/Mac/.test(navigator.userAgent) ? "Show in Finder" : /Windows/.test(navigator.userAgent) ? "Show in Explorer" : "Show the file")
const about = (seconds: number) => (seconds < 55 ? `About ${Math.max(5, Math.ceil(seconds / 5) * 5)} seconds left` : seconds < 90 ? "About a minute left" : `About ${Math.round(seconds / 60)} minutes left`)

/** How far the video is, or where it went, in the place of the button. */
export function VideoProgress({ work, onShow, onShare }: { work: VideoWork; onShow?: (path: string) => void; onShare?: (path: string) => void }) {
  const { state, done, left, slow, path, why, ask } = work
  if (state === "making")
    return (
      <div className="flex flex-col gap-2 rounded-sm border border-line px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[13px] leading-[18px] font-medium text-ink" title={ask.title}>Video of {ask.title}</span>
          <button type="button" onClick={stopVideo} className="text-[13px] leading-[18px] font-medium text-ink-soft underline underline-offset-2 hover:text-ink">Cancel</button>
        </div>
        <div role="progressbar" aria-label="Making the video" aria-valuemin={0} aria-valuemax={100} aria-valuenow={done === null ? undefined : Math.round(done * 100)} className="h-1 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-accent transition-[width] duration-300 ease-linear" style={{ width: `${(done ?? 0) * 100}%` }} />
        </div>
        <p className="text-[12px] leading-4 text-pretty text-muted">{done === null ? "Working out how the pieces go in" : left === null ? "You can go on using nurb" : about(left)}</p>
        {slow ? <Button size="sm" onClick={smallerVideo}>Make a smaller one, it’s quicker</Button> : null}
      </div>
    )
  return (
    <div role="status" className="flex flex-col gap-2 rounded-sm border border-line px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-[13px] leading-[18px] font-medium text-pretty text-ink">{state === "saved" ? (path ? "The video is in your Downloads" : "The video is saved") : why}</p>
        <IconButton icon="xmark" label="Close" onClick={forgetVideo} />
      </div>
      {state === "saved" && path && (onShow || onShare) ? (
        <div className="flex gap-2">
          {onShare ? <Button size="sm" className="px-2.5!" onClick={() => onShare(path)}>Share…</Button> : null}
          {onShow ? <Button size="sm" className="flex-1 px-2! whitespace-nowrap" onClick={() => onShow(path)}>{folder()}</Button> : null}
        </div>
      ) : null}
    </div>
  )
}

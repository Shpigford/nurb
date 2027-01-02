import clsx from "clsx"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react"
import { useReducedMotion } from "motion/react"
import { Button, Icon, useIsDark } from "@nurb/ui"
import { absolute, type AssemblyPlan } from "./api"
import type { ShownStep } from "./closing"
import { stageOnTop } from "./stageOnTop"
import { Warning } from "./MakeParts"
import Readings from "./Readings"
import { MotorButton, SilentButton, useMotor } from "./TryMotor"
import WiringPicture, { sized } from "./WiringPicture"
import { heldAt, TURN, useServo } from "./useServo"
import { askAbout, stepsOf, useWay } from "./useWay"
import { MOVES_OPEN, useMoves, type FilmOffer, type Playing } from "./useMoves"
import { useWireCheck } from "./useWireCheck"

/** Pixels, in steps, so a window that moves a bit doesn't ask for its pictures again. */
const ROOM_STEP = 256
const PAUSE = 150
/** How long a sharper picture takes to come over the soft one, in ms. */
const FADES = 200
/** From when on somebody wonders whether anything comes, in ms. */
const PATIENCE = 700

/** One picture, which says that it is being drawn until it is. A page of twenty parts takes a few seconds. A sharper one of the same takes its place once it is here. */
function Picture({ src, alt, failed, onError }: { src: string; alt: string; failed: boolean; onError: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  // Somebody who goes through the steps quickly wants the one they stop at, and not the queue before it.
  useEffect(() => {
    const images = [...box.current!.querySelectorAll("img")]
    // React runs this twice in development, and the first run's end called the picture off.
    for (const it of images) if (!it.getAttribute("src")) it.src = src
    return () => images.forEach((it) => !it.complete && (it.src = ""))
  }, [])
  // The sharp one of the same picture fades over the one that is here, which stays until then. Added up, the two are never paler or darker than one of them.
  const what = (one: string) => one.replace(/&room=.*/, "")
  const [layers, setLayers] = useState([src])
  const [top, setTop] = useState<string | null>(null)
  if (layers.at(-1) !== src) setLayers(what(layers[0]) === what(src) ? [...layers.filter((one) => one !== src), src] : [src])
  const here = top !== null && layers.includes(top)
  // Most are here in half a second, and a spinner for that long is only a flicker.
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), PATIENCE)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (layers.length < 2 || top !== layers.at(-1)) return
    const timer = setTimeout(() => setLayers([top]), FADES + 50)
    return () => clearTimeout(timer)
  }, [top, layers])
  return (
    <div ref={box} className="absolute inset-0 isolate">
      {here || failed || !slow ? null : <span role="status" aria-label="Drawing the picture" className="absolute inset-0 m-auto size-4 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />}
      {layers.map((one, n) => (
        <img
          key={one}
          src={one}
          alt={n === layers.length - 1 ? alt : ""}
          onLoad={() => setTop((was) => (was && layers.indexOf(was) > n ? was : one))}
          onError={onError}
          style={layers.length > 1 ? { transition: `opacity ${FADES}ms linear` } : undefined}
          className={clsx("absolute inset-0 size-full object-contain mix-blend-plus-lighter", top !== one && "opacity-0")}
        />
      ))}
    </div>
  )
}

/** `came` says whether it is here, or not coming. Called off, the engine doesn't draw it. */
function load(src: string): { came: Promise<boolean>; stop: () => void } {
  const image = new Image()
  const came = new Promise<boolean>((done) => {
    image.onload = () => done(true)
    image.onerror = () => done(false)
  })
  image.src = src
  return { came, stop: () => (image.src = "") }
}

/** The button of the step in which the joints are made: it says how many somebody should have looked at. */
const jointsLine = (joints: number, comparing: boolean) =>
  comparing ? (joints === 1 ? "Fixed, it’s good" : joints === 2 ? "Fixed, both are good" : `Fixed, all ${joints} are good`) : joints === 1 ? "It looks like that" : joints === 2 ? "Both look like that" : `All ${joints} look like that`

const doneLine = (count: number) => (count > 1 ? `All ${count} steps done` : count ? "1 step done" : "Done")

/** Whether a step shows its pictures and nothing else, so its moves can take their place. */
const plainly = (step: ShownStep) =>
  step.pictures.length > 0 && !step.pictures[0].fits && !(["groups", "check", "turn", "first", "watch", "try", "feels", "code", "board", "arrived", "compare", "wire", "joints"] as const).some((key) => step[key] !== undefined)

export const firstSentence = (text: string) => /^.*?[.!?](?=\s|$)/s.exec(text)?.[0] ?? text

/** A bit over, or a film of 90 seconds would say 1:29. */
export const clock = (seconds: number) => {
  const all = Math.floor(seconds + 0.01)
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`
}

/** What reaches up behind the words fades out under them. */
const Veil = () => (
  <>
    <div aria-hidden className="pointer-events-none absolute -inset-x-6 bottom-full -z-10 h-screen bg-ground" />
    <div aria-hidden className="pointer-events-none absolute -inset-x-6 top-0 -z-10 h-8 bg-linear-to-b from-ground to-transparent" />
  </>
)

const TurnBack = ({ onClick }: { onClick: () => void }) => <Button size="md" className="mr-2" onClick={onClick}>Turn it back</Button>

/** Under the film: one button, how far it is, and the way back to the steps at the one it shows. */
function FilmBar({ playing: { state, press, film, turnBack } }: { playing: Playing }) {
  const line = useRef<HTMLInputElement>(null)
  const time = useRef<HTMLSpanElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  // Straight onto the page, sixty times a second.
  const show = (at: number) => {
    if (!line.current || !time.current) return
    line.current.value = String(at)
    line.current.style.setProperty("--pct", String(at / (film.seconds || 1)))
    time.current.textContent = `${clock(at)} / ${clock(film.seconds)}`
  }
  useLayoutEffect(() => {
    film.hear.current = show
    return () => void (film.hear.current = null)
  })
  useLayoutEffect(() => {
    show(0)
    button.current?.focus({ preventScroll: true })
  }, [])
  const held = useRef(false)
  return (
    <>
      <Button ref={button} size="md" className="min-w-24 @max-[560px]:min-w-0" onClick={press}>{film.over ? "Play again" : state.paused ? "Go on" : "Pause"}</Button>
      <input
        ref={line}
        type="range"
        min={0}
        max={film.seconds}
        step={0.05}
        defaultValue={0}
        aria-label="Where the film is"
        className="param-slider mx-4 min-w-0 flex-1"
        style={{ "--pct": 0 } as CSSProperties}
        onPointerDown={() => {
          held.current = state.paused
          film.hold(true)
        }}
        onPointerUp={() => film.hold(held.current)}
        onChange={(event) => {
          film.seek(event.target.valueAsNumber)
          show(event.target.valueAsNumber)
        }}
      />
      <span ref={time} className="text-label mr-4 font-normal text-muted tabular-nums @max-[560px]:hidden" />
      {state.turned ? <TurnBack onClick={turnBack} /> : null}
      <Button size="md" className="min-w-36 @max-[560px]:min-w-0" onClick={film.stop}>{film.step ? `Stop at step ${film.step.heading}` : "Back to the steps"}</Button>
    </>
  )
}

/** The steps for putting a part together, one at a time over the stage: the PDF's own pages. */
export default function AssemblySteps({ steps, plan = null, onFilm, onWatching, at, projectId, onStep, onRetry, onFault, onAsk, own, paint, after, end, className }: {
  steps: ShownStep[]
  /** Where the moves of these steps are asked for. */
  plan?: AssemblyPlan | null
  /** The film to offer beside the steps, or null while there is none. */
  onFilm?: (film: FilmOffer | null) => void
  /** While the film plays: the names of what goes on in the step it shows. Null once it is closed. */
  onWatching?: (uses: string[] | null) => void
  at: number
  projectId: string
  onStep: (at: number) => void
  /** Somebody heard nothing from a motor: these wires may be loose. */
  onFault?: (wires: number[]) => void
  /** Writes a message in the chat for the person to send. */
  onAsk?: (text: string) => void
  /** Works the steps out again, and gives new `steps`. */
  onRetry: () => void
  /** What a step shows under its title and its button at the right, in place of pictures and Next. */
  own?: (step: ShownStep, next: () => void, button: Ref<HTMLButtonElement>, draw: (n: number) => ReactNode) => { body: ReactNode; button?: ReactNode; /** Something comes before the step: this in place of its own words, its checks and Back. `bare` is a title without the step's number. */ first?: { title: string; more: string; back?: ReactNode; bare?: boolean } } | null
  /** Under the picture of the finished thing, once everything is done. */
  end?: ReactNode
  /** The color of their own circuit board in the pictures. */
  paint?: string
  /** What stands under a step's picture. */
  after?: (step: ShownStep) => ReactNode
  className?: string
}) {
  const dark = useIsDark()
  const next = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  // An engine that restarted no longer has these pictures, so the steps are worked out again, once,
  // without a word. A picture that fails after that says so.
  const [lost, setLost] = useState<{ steps: ShownStep[]; failed: boolean } | null>(null)
  // This, the focus and the arrows below come with the steps. A moment later, a picture that had
  // already failed would be forgotten and a key already pressed would be missed.
  useLayoutEffect(() => setLost(null), [at])
  const version = useRef({ steps, n: 0 })
  if (version.current.steps !== steps) version.current = { steps, n: version.current.n + 1 }
  const failed = lost?.steps === steps && lost.failed
  const onLost = () => {
    if (lost?.steps === steps) return
    setLost({ steps, failed: !!lost })
    if (!lost) onRetry()
  }
  // The keyboard comes along from the switch, so Enter goes on to the next step. Not from somebody who types.
  useLayoutEffect(() => {
    if (document.activeElement?.closest("input, textarea, [contenteditable='true']")) return
    // A step that waits for something has no Next to press yet, and the switch would keep the arrows to itself.
    if (next.current && !next.current.disabled) next.current.focus({ preventScroll: true })
    else panel.current?.focus({ preventScroll: true })
  }, [])
  const step = steps[Math.min(at, steps.length - 1)]
  // Less motion keeps the pictures.
  const playing = useMoves({ plan, steps, at: Math.min(at, steps.length - 1), plain: plainly(step), on: MOVES_OPEN && !useReducedMotion(), onStep })
  const { film, covers } = playing
  useEffect(() => onFilm?.(film.offer), [film.offer])
  useEffect(() => () => onFilm?.(null), [])
  useEffect(() => onWatching?.(film.on ? (film.step?.uses ?? []) : null), [film.on, film.step])
  const watched = useRef(false)
  useLayoutEffect(() => {
    // Back where the film was started or stopped, so Enter goes on.
    if (watched.current && !film.on) next.current?.focus({ preventScroll: true })
    watched.current = film.on
  }, [film.on])
  // The pixels that a step's pictures have here, on this screen. One size for all steps, whatever words stand over them, so the next ones are drawn ahead as they will be shown.
  const inside = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const measure = () => {
      const box = inside.current!
      const [w, h] = [box.clientWidth, box.clientHeight].map((n) => Math.ceil((n * window.devicePixelRatio) / ROOM_STEP) * ROOM_STEP)
      setStage((was) => (was?.w === w && was.h === h ? was : { w, h }))
    }
    measure()
    const watch = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(measure, PAUSE)
    })
    watch.observe(inside.current!)
    return () => {
      clearTimeout(timer)
      watch.disconnect()
    }
  }, [at])
  const picture = (url: string) => `${absolute(url)}?theme=${dark ? "dark" : "light"}${paint ? `&board=${paint}` : ""}`
  const sharp = (of: ShownStep, url: string) => {
    if (!stage?.w || !stage.h) return []
    const many = of.check ? 1 : of.pictures.length
    const [w, h] = of.groups ? [stage.w * 0.4, stage.h / of.groups.length] : [stage.w / many, stage.h]
    return [`${picture(url)}&room=${Math.round(w)}x${Math.round(h)}`]
  }
  // The pictures that are here with enough pixels for this window, by the plain ones, which are drawn faster and shown until then.
  const [sharper, setSharper] = useState<{ steps: ShownStep[]; by: Record<string, string> }>({ steps, by: {} })
  const best = (url: string) => (sharper.steps === steps && sharper.by[picture(url)]) || picture(url)
  const checking = useWireCheck(step.turn ? TURN : step.check, projectId)
  const letGo = useServo(heldAt(steps, at), !!step.turn, projectId)
  const motor = step.turn ? { wire: 0, servo: step.turn.device, run: "Turn the servo", states: TURN.states } : step.check?.test === "nudge" ? { wire: step.check.wire!, run: step.check.run ?? "Run it", states: step.check.states } : undefined
  const motorHere = useMotor(projectId, motor)
  // A servo that lost its board may stand anywhere, so it is turned once more.
  const strayed = !!step.turn && !checking?.here && motorHere?.phase === "asked"
  useEffect(() => void (strayed && motorHere.again()), [strayed])
  const trying = !strayed && (checking?.here || motorHere?.phase === "asked") ? motorHere : null
  const line = trying?.line ?? checking?.line
  const shut = !!checking && !checking.done
  // A test that comes to nothing never keeps somebody here: they look at the wires again, ask, or go on where that can't do harm.
  const stuck = !!checking && !trying?.wires && trying?.phase !== "asked" && (checking.stuck || !!trying?.refused)
  const way = useWay(steps, at)
  const wired = step.check?.part && stepsOf(steps, step.check.part, at).length ? step.check.part : null
  const go = (by: number, anyway = false) => {
    if (film.on) return film.skip(by)
    const to = (by > 0 ? way.next : way.back) ?? at + by
    if (by > 0 && shut && !anyway) return
    setOnward(by > 0)
    if (to >= 0 && to < steps.length) onStep(to)
  }
  // How much room the wiring has here, for the pictures of the next wires.
  const room = useRef<{ w: number; h: number } | null>(null)
  // Wires that drew themselves already. Going back and forth doesn't do it again.
  const drawn = useRef(new Set<number>())
  const [onward, setOnward] = useState(false)
  // A joint that looks different from the picture is held against a good one and two bad ones, in place of the step's own picture.
  const [comparing, setComparing] = useState(false)
  useLayoutEffect(() => setComparing(false), [at])
  const compare = comparing ? step.compare : undefined
  // The engine draws each picture when it is first asked for. The next steps' are asked for
  // while this one is read, one at a time, so going on shows them at once.
  useEffect(() => {
    if (!stage) return
    let live = true
    let stop = () => {}
    void (async () => {
      for (const step of steps.slice(at, at + 3)) {
        for (const { url, src, fits } of [...step.pictures.flatMap(({ url, fits }) => [picture(url), ...(fits ? [] : sharp(step, url))].map((src) => ({ url, src, fits }))), ...[...step.hardware, ...(step.things ?? [])].flatMap(({ url }) => (url ? [{ url, src: picture(url), fits: false }] : []))]) {
          if (!live) return
          if (fits && !room.current) continue
          const ahead = load(fits ? sized(src, room.current!) : src)
          stop = ahead.stop
          const came = await ahead.came
          if (live && came && src.includes("&room=")) setSharper((was) => ({ steps, by: { ...(was.steps === steps ? was.by : {}), [picture(url)]: src } }))
        }
      }
    })()
    return () => {
      live = false
      stop()
    }
  }, [steps, at, dark, paint, stage])
  // The whole page's arrows, because a click anywhere takes the focus off these buttons.
  const arrows = useRef(go)
  arrows.current = go
  const leave = useRef<(() => void) | null>(null)
  leave.current = film.on ? film.stop : null
  useLayoutEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && leave.current && !event.defaultPrevented && stageOnTop(panel.current)) return leave.current()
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
  // The pages of parts and hardware are not steps.
  const count = steps.filter((s) => /^\d+$/.test(s.heading)).length
  const numbered = /^\d+$/.test(step.heading)
  const closing = step.closing
  const last = at >= steps.length - 1
  // A check has a picture for each state, and shows the one the board is in.
  const shown = step.check ? step.pictures.slice(checking?.look ?? 0).slice(0, 1) : step.pictures
  const several = shown.length > 1
  const mine = own?.(step, () => go(1), next, (n) => step.pictures[n] && <Picture key={`${version.current.n}:${step.pictures[n].url}`} src={best(step.pictures[n].url)} alt={step.text} failed={failed} onError={onLost} />)
  const first = mine?.first
  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label="Assembly steps"
      className={clsx("panel z-10 outline-none flex min-h-0 flex-1 flex-col overflow-hidden", className)}
    >
      <div className="relative isolate flex min-h-0 flex-1 flex-col">
      {MOVES_OPEN ? <div ref={playing.host} data-testid="moves" aria-hidden className={clsx("pointer-events-none absolute inset-0 -z-20 transition-opacity duration-300", !covers && "opacity-0")} /> : null}
      <div ref={inside} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 max-[1100px]:p-4">
        {film.on ? (
          <>
            {/* As tall for every step, so the thing stays where it is. What else there is to say belongs to the step itself. */}
            <p role="status" className="z-10 h-[52px] shrink-0 text-[20px] leading-[26px] font-semibold text-pretty text-ink">{film.step ? `${film.step.heading}. ${firstSentence(film.step.text)}` : film.over || playing.state.beat >= 0 ? steps[steps.length - 1].text : "This is what you’re making."}</p>
            <div ref={playing.region} className="relative min-h-[200px] flex-1 cursor-grab touch-none active:cursor-grabbing"><Veil /></div>
          </>
        ) : <>
        {closing ? (
          <div className="flex flex-col gap-2">
            <p role="status" className="sr-only">{doneLine(count)}. {step.text}</p>
            <p aria-hidden className="text-[20px] leading-7 font-semibold text-pretty text-ink">Now stand back and look at it.</p>
            {closing.line ? <p className="text-[14px] leading-5 text-pretty text-ink-soft">{closing.line}</p> : null}
          </div>
        ) : (
          <p role="status" className="text-[20px] leading-[26px] font-semibold text-pretty text-ink">
            {compare ? compare.text : <>{numbered && !first?.bare ? `${step.heading}. ` : ""}{first?.title ?? step.text}</>}
          </p>
        )}
        {(compare?.more ?? first?.more ?? step.more) ? <p className="-mt-2.5 text-[13px] leading-[18px] text-pretty text-ink-soft">{compare?.more ?? first?.more ?? step.more}</p> : null}
        {step.wrong && !first ? (
          <div className="-mt-1 flex items-start gap-4">
            <Warning className="max-w-[560px] min-w-0">{step.wrong}</Warning>
            {onAsk ? <Button className="shrink-0" title="Writes the request in the chat for you to send" onClick={() => onAsk(`Fix this so I can put it together. At step ${step.heading}: ${step.wrong}`)}>Ask for a fix</Button> : null}
          </div>
        ) : null}
        {way.on ? <p role="note" className="-mt-2 text-[14px] leading-5 font-semibold text-pretty text-ink">Take the USB cable out before you touch a wire or a plug.</p> : null}
        {step.use && !first ? (
          <p className="-mt-2 text-[14px] leading-5 text-ink">
            <span className="text-muted">Use</span>&ensp;{step.use}
          </p>
        ) : null}
        {failed ? (
          <div role="alert" className="flex items-center gap-3 text-[13px] leading-[18px] text-ink-soft">
            The pictures did not load.
            <Button
              size="sm"
              onClick={() => {
                setLost(null)
                onRetry()
              }}
            >
              Try again
            </Button>
          </div>
        ) : null}
        {step.hardware.length && !first ? (
          <ul aria-label="For this step" className="flex flex-wrap gap-x-6 gap-y-2">
            {step.hardware.map((item) => (
              <li key={item.name} className="flex items-center gap-2 text-[13px] leading-[18px] text-ink-soft">
                <img src={picture(item.url)} alt="" className="h-9 w-12 object-contain" />
                {item.count} × {item.name}
              </li>
            ))}
          </ul>
        ) : null}
        {mine ? mine.body : step.pictures[0]?.fits ? (
          // To the edges of the panel, so the map has all the room there is.
          <div className={clsx("relative -mx-6 min-h-[200px] flex-1 max-[1100px]:-mx-4", !checking && !step.notes && !step.compare && !step.arrived && "-mb-6 max-[1100px]:-mb-4")}>
            <WiringPicture key={version.current.n} src={picture((step.pictures[compare ? 1 : (checking?.look ?? 0)] ?? step.pictures[0]).url)} alt={(compare ? [compare.text, "Good: a small shiny hill, all round the wire. Loose: a ball that doesn’t touch the ring. Heat ring and wire until it flows down. Too much: it touches the hole next to it. Pull the hot iron through between them."] : [step.text, step.says, step.more]).filter(Boolean).join(" ")} failed={failed} way={onward && step.draws && !drawn.current.has(step.wire!) ? absolute(step.pictures[0].url.replace(/[^/]+$/, "way")) : undefined} onDrawn={() => drawn.current.add(step.wire!)} onSize={(size) => (room.current = size)} onError={onLost} />
          </div>
        ) : step.groups ? (
          <ul className="flex min-h-0 flex-1 flex-col divide-y divide-line-soft">
            {step.groups.map(({ title, text, each }, i) => each && step.things?.length ? (
              <li key={title} className="flex flex-col gap-3 py-4">
                <h3 className="text-[16px] leading-[22px] font-semibold text-ink">{title}</h3>
                <ul aria-label={title} className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-5">
                  {[...step.things].sort((a, b) => Number(!a.url) - Number(!b.url)).map(({ url, count, name }) => (
                    <li key={name} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
                      {url ? (
                        <div className="relative h-[84px] w-full">
                          <Picture key={`${version.current.n}:${url}`} src={picture(url)} alt="" failed={failed} onError={onLost} />
                        </div>
                      ) : null}
                      <p className="text-[13px] leading-[18px] text-pretty text-ink">{count > 1 ? `${count} × ` : ""}{name}</p>
                    </li>
                  ))}
                </ul>
              </li>
            ) : !step.pictures[i] ? (
              // Words alone, like what to check before buying: nothing of it can be shown.
              <li key={title} className="flex flex-col gap-1 py-4">
                <h3 className="text-[16px] leading-[22px] font-semibold text-ink">{title}</h3>
                <p className="text-[14px] leading-5 text-pretty text-ink-soft">{text}</p>
              </li>
            ) : (
              <li key={title} className="flex min-h-[150px] flex-1 items-center gap-8 py-4 max-[1100px]:gap-4">
                <div className="relative h-full min-h-[118px] w-2/5 shrink-0">
                  <Picture key={`${version.current.n}:${step.pictures[i].url}`} src={best(step.pictures[i].url)} alt={title} failed={failed} onError={onLost} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="text-[16px] leading-[22px] font-semibold text-ink">{title}</h3>
                  <p className="text-[14px] leading-5 text-pretty text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
        <div ref={playing.region} className={clsx("relative grid min-h-[200px] flex-1 gap-4", covers && "cursor-grab touch-none active:cursor-grabbing", several && "grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]")}>
          {shown.map(({ url, label }) => (
            // New steps can have new pictures at the same address.
            <figure key={`${version.current.n}:${url}`} className={clsx("flex min-h-[150px] min-w-0 flex-col items-center gap-1", MOVES_OPEN && "transition-opacity duration-300", covers && "opacity-0")}>
              <div data-picture className="relative min-h-0 w-full flex-1">
                <Picture src={best(url)} alt={label || step.text} failed={failed} onError={onLost} />
              </div>
              {label ? <figcaption className="text-label text-center font-normal text-ink-soft">{label}</figcaption> : null}
            </figure>
          ))}
          {covers ? <Veil /> : null}
        </div>
        )}
        {step.compare ? (
          <button type="button" aria-expanded={comparing} onClick={() => setComparing(!comparing)} className="-my-2 flex h-9 shrink-0 items-center gap-2 self-center rounded-sm px-3 text-[14px] leading-5 font-medium text-ink-soft hover:text-ink">
            {comparing ? "Back to the boards" : "One looks different"}
            <Icon name="chevron-down" className={clsx("size-3", comparing && "rotate-180")} />
          </button>
        ) : null}
        {after?.(step)}
        {closing ? end : null}
        {step.notes && !first ? (
          <dl className="flex shrink-0 flex-col gap-3">
            {step.notes.map(({ title, text }) => (
              <div key={title}>
                <dt className="text-[14px] leading-5 font-semibold text-ink">{title}</dt>
                <dd className="text-[14px] leading-5 text-pretty text-ink-soft">{text}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {checking && !first ? (
          <div className="flex shrink-0 flex-col gap-3 pb-2">
            {step.check?.test === "feel" ? <div className="h-[78px]">{checking.readings.length ? <Readings values={checking.readings} words={checking.fault ? undefined : step.check.wet} done={checking.done} /> : null}</div> : null}
            <div role="status" className="flex min-h-[52px] flex-col items-center gap-1 text-center">
              <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{line![0]}</p>
              <p className="text-[13px] leading-[18px] text-balance text-ink-soft">{line![1]}</p>
            </div>
            {step.turn || step.check?.test !== "unplug" ? (
              // Its room is kept, so nothing moves when they come.
              <div className="flex min-h-9 flex-wrap items-center justify-center gap-2">
                {stuck ? (
                  <>
                    {wired ? <Button size="md" onClick={() => {
                      const first = way.start(wired)
                      setOnward(false)
                      if (first !== null) onStep(first)
                    }}>{step.check!.wires?.length ? "Show me the wires" : "Show me how it goes on"}</Button> : null}
                    {onAsk ? <Button size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(askAbout(step, line!, checking.readings))}>Ask in the chat</Button> : null}
                    {step.check?.harmless ? <Button variant="ghost" size="md" onClick={() => go(1, true)}>Go on without it</Button> : null}
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
        {letGo ? (
          <div role="alert" className="flex shrink-0 flex-col items-center gap-2 pb-2 text-center">
            <p className="text-[20px] leading-7 font-semibold text-balance text-ink">{letGo.line[0]}</p>
            <p className="text-[13px] leading-[18px] text-balance text-ink-soft">{letGo.line[1]}</p>
            {letGo.again ? <Button variant="accent" size="md" onClick={letGo.again}>Turn it again</Button> : null}
          </div>
        ) : null}
        </>}
      </div>
      </div>
      <footer className={clsx("@container h-14 shrink-0 items-center border-t border-line-soft px-3", film.on ? "flex" : "grid grid-cols-[1fr_auto_1fr] gap-2")}>
        {film.on ? <FilmBar playing={playing} /> : <>
        <div className="flex gap-2">
        {first?.back ?? (trying?.phase === "asked" ? (
          <SilentButton trying={trying} onSilent={() => onFault?.(trying.wires ?? step.check?.wires ?? [])} />
        ) : (
          <Button size="md" className="min-w-20 @max-[480px]:min-w-0" disabled={at === 0} onClick={() => go(-1)}>Back</Button>
        ))}
        {covers && !closing ? (
          // One button, which says what it does next. Somebody who asks a third time didn't catch it, so then it goes slower.
          <Button size="md" className="min-w-28 @max-[480px]:min-w-0" onClick={playing.press}>{playing.state.playing ? (playing.state.paused ? "Go on" : "Pause") : playing.state.seen > 1 ? "Play slower" : "Play again"}</Button>
        ) : null}
        </div>
        <span className={clsx("text-label font-normal whitespace-nowrap text-muted tabular-nums", covers && "@max-[480px]:invisible @max-[480px]:w-0")}>{closing ? doneLine(count) : numbered ? `Step ${step.heading} of ${count}` : step.groups ? "Before you start" : step.heading}</span>
        <div className="flex justify-end">
        {covers && playing.state.turned ? <TurnBack onClick={playing.turnBack} /> : null}
        {mine?.button ? mine.button : trying && motor ? (
          <MotorButton ref={next} trying={trying} motor={motor} onHums={() => onStep(at + 1)} />
        ) : checking?.update ? (
          <Button ref={next} variant="accent" size="md" onClick={checking.update}>Update the board</Button>
        ) : (
        <Button ref={next} disabled={shut} variant={closing ? "outline" : "ink"} size="md" className={closing ? "px-[18px]! text-ink!" : "min-w-20 @max-[480px]:min-w-0"} onClick={() => (last ? onStep(0) : go(1))}>{last ? "Start over" : way.last ? "Test it again" : step.joints ? jointsLine(step.joints, comparing) : "Next"}</Button>
        )}
        </div>
        </>}
      </footer>
    </section>
  )
}

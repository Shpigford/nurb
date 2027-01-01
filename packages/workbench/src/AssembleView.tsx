import clsx from "clsx"
import { NeedsList, type GoesWith } from "./needs"
import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Button, duration, EmptyProject, HardwareList, PlainCount, plainRow, StageBuilding, StageColumn, StageWaiting, type HardwareItem, type Params } from "@nurb/ui"
import { circuitOf, fetchSteps, type AssemblyPlan, type AssemblyStep, type LooseWires, type Needed, type Part } from "./api"
import AssemblySteps from "./AssemblySteps"
import { MOVES_OPEN, type FilmOffer } from "./useMoves"
import { SaveVideoDialog, useCantSave, VideoProgress } from "./SaveVideo"
import { filmFor, saveVideo, useVideoWork, type Film } from "./savedVideo"
import type { Desk } from "./board"
import { TakeOff, usePlaces } from "./onHand"
import { withClosing, type ShownStep } from "./closing"
import CodeStep, { CodeButton } from "./CodeStep"
import { whichOne } from "./WhichOne"
import { useFirstTry } from "./FirstTry"
import { pressButtons, pressing, usePresses } from "./PressButtons"
import FirstDrink from "./FirstDrink"
import TryIt from "./TryIt"
import DryAndWet from "./DryAndWet"
import Fault from "./Fault"
import LooseWire from "./LooseWire"
import { useOwnBoard } from "./OwnBoard"
import WireList from "./WireList"
import { pageOf, placeBefore, usePlace } from "./place"
import { progressLine, progressWords, type Progress } from "./progress"

/** Whether nurb has to talk to the board at this step. */
const needsBoard = (step: ShownStep) => !!(step.code || step.try || step.feels || step.watch || step.turn || step.first?.is === "wheels" || (step.check && step.check.test !== "unplug"))

/** What the page shows of these steps, without the build they are from. */
const told = ({ place: _, moves: __, shapes: ___, ...plan }: AssemblyPlan) => JSON.stringify(plan).replace(/\/steps\/[^/"]+\//g, "/steps/")

/** The steps, worked out again whenever the part's build changes. The old ones stay until the new are here, and `busy` says so
 * unless they are for the very same shape: nurb builds that again by itself after an update, and nobody has to wait for it. `renew` gets them
 * again for pictures the engine no longer has. Nobody waits for that either, and a film stays. */
function usePlan(part: Part, values: Params, failed: boolean) {
  const [plan, setPlan] = useState<AssemblyPlan | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const [again, setAgain] = useState(0)
  const at = JSON.stringify(values)
  // The same shape keeps its address, whichever build it is from.
  const shape = part.build?.glb_url ? `${part.build.glb_url} ${at}` : null
  const shown = useRef<string | null>(null)
  const renewed = useRef(false)
  useEffect(() => {
    if (failed) return setBusy(false)
    const controller = new AbortController()
    setBusy(!shape || shown.current !== shape)
    setError(null)
    fetchSteps(part.id, values, controller.signal)
      .then(
        (now) => {
          if (controller.signal.aborted) return
          const again = shown.current !== null && !renewed.current
          renewed.current = false
          shown.current = shape
          // The very same steps stay the ones on the page, or it would load and draw each of their pictures anew.
          setPlan((was) => (again && was?.moving && told(was) === told(now) ? was : now))
        },
        (failure) => {
          if (controller.signal.aborted) return
          shown.current = null
          setPlan(null)
          setError(failure instanceof Error ? failure.message : "The steps did not load.")
        }
      )
      .finally(() => !controller.signal.aborted && setBusy(false))
    return () => controller.abort()
  }, [part.id, part.build?.id, at, failed, again])
  const renew = () => {
    renewed.current = true
    setAgain((n) => n + 1)
  }
  return { plan, error, busy, renew, refresh: () => {
    shown.current = null
    renew()
  } }
}

const words = (step: AssemblyStep) => `${step.heading} ${step.text}`

const stayedKey = (partId: string) => `nurb.assemble.stayed.${partId}`
/** Somebody who builds it is on a step for longer than this. Somebody who looks ahead isn't. */
const STAY_MS = 10_000

/** The steps somebody stayed on, by their words. */
function stayedOn(partId: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(stayedKey(partId)) ?? "[]") as string[]
  } catch {
    return []
  }
}

function keepStayed(partId: string, steps: string[]) {
  try {
    localStorage.setItem(stayedKey(partId), JSON.stringify(steps))
  } catch {
    // Then nurb doesn't know that it was built, and never says so.
  }
}

/** How many steps were done, or 0 for somebody who only went through the pages. */
export function stepsBuilt(steps: ShownStep[], stayed: string[]): number {
  const real = steps.filter((step) => /^\d+$/.test(step.heading))
  return real.filter((step) => stayed.includes(words(step))).length * 2 >= real.length ? real.length : 0
}

/** What is all in its place before this step: no step from here on takes it again. Only the numbered steps put anything in. */
export function inPlace(steps: ShownStep[], at: number): string[] {
  const takes = (some: ShownStep[]) => new Set(some.filter((step) => /^\d+$/.test(step.heading)).flatMap((step) => step.uses))
  const later = takes(steps.slice(at))
  return [...takes(steps.slice(0, at))].filter((name) => !later.has(name))
}

function Rows({ items, using, done, places = {} }: { items: Needed[]; using: string[]; done: string[]; /** Where somebody keeps each, by its name. */ places?: Record<string, string> }) {
  return (
    <ul className="flex flex-col">
      {items.map(({ name, count, letter }) => {
        const used = using.includes(name)
        return (
          <li key={name} aria-current={used ? "step" : undefined} className={plainRow(used)}>
            {letter ? <span className="text-label w-4 shrink-0 font-bold text-ink">{letter}</span> : null}
            <span className="min-w-0 flex-1 text-[13px] leading-[18px]">{name}{places[name] ? <span className="block text-[12px] leading-4 font-normal text-muted">{places[name]}</span> : null}</span>
            <PlainCount count={count} used={used} done={done.includes(name)} />
          </li>
        )
      })}
    </ul>
  )
}

/** The pieces under what each is made of. All of them are prints when none says how it is made. */
function grouped(pieces: Needed[], title: string): { title: string; items: Needed[] }[] {
  if (!pieces.some((piece) => piece.how)) return [{ title, items: pieces }]
  const groups = new Map<string, Needed[]>()
  for (const piece of pieces) {
    const under = { printed: "Printed", ordered: "Ordered", loose: "Other pieces", sheet: piece.material ?? "Cut from sheet", cnc: piece.tool ? `${piece.material ? `${piece.material}, with` : "With"} your ${piece.tool}` : piece.material ? `${piece.material}, on your CNC` : "Cut on your CNC", laser: piece.material ? `${piece.material}, laser-cut` : "Laser-cut", cutter: piece.material ?? "Cut on your machine", leather: piece.material ?? "Leather", bought: "" }[piece.how ?? "printed"]
    groups.set(under, [...(groups.get(under) ?? []), piece])
  }
  return [...groups].map(([title, items]) => ({ title: title[0].toUpperCase() + title.slice(1), items }))
}

const heading = "text-label px-4 pb-1.5 font-semibold text-ink"

/** How do I put it together? One step at a time in place of the design, beside what the job takes. */
export default function AssembleView({ ref, part, named, values, building, progress = null, expected = [], hardware, savedHardware, onManageHardware, notices, onInstructions, onDesign, needs = [], desk = null, projectId, fault = null, onFault, toCode = false, toBoard = false, onShowFolder, onShareVideo, onAsk, onKeepFile, onBuilt, onOpenLink, onMake, onShopping, closing }: {
  ref?: Ref<HTMLDivElement>
  part: Part
  projectId: string
  /** Other parts that this one can't be used without. */
  needs?: GoesWith[]
  /** What the page calls a part, from its name. */
  named: (name: string) => string
  values: Params
  /** A change is on its way, so these steps are for the shape before it. */
  building: boolean
  /** What the engine is doing for this part right now. */
  progress?: Progress | null
  /** The pieces as the design shows them, for the list before the steps are here. */
  expected?: { part: string }[]
  hardware: HardwareItem[]
  savedHardware: HardwareItem[] | null
  onManageHardware?: () => void
  notices?: ReactNode
  /** Saves the steps as a PDF. */
  onInstructions: () => Promise<void>
  onDesign: () => void
  /** The board on the desk, for a design with a program. */
  desk?: Desk | null
  /** Wires that may be loose, in place of the steps, and `onFault` with null when somebody is done with them. */
  fault?: number[] | null
  onFault?: (wires: number[] | null) => void
  /** Opens on the step for the code. */
  toCode?: boolean
  /** Opens on the step in which their circuit board is ordered. */
  toBoard?: boolean
  /** Shows a folder on this computer. */
  onShowFolder?: (path: string) => void
  /** Opens the Mac's own Share menu for a video that was saved. */
  onShareVideo?: (path: string) => void
  /** Writes a message in the chat for the person to send. */
  onAsk?: (text: string) => void
  /** Puts a file on this computer, and says where when it knows. */
  onKeepFile?: (filename: string, blob: Blob) => Promise<string | void>
  onOpenLink?: (url: string) => void
  /** Goes to Make, where the prints and the shopping list are. */
  onMake?: () => void
  /** Goes to the shopping list of the whole project. Without one it is in Make. */
  onShopping?: () => void
  /** They have put it together, in this many steps. */
  onBuilt?: (steps: number) => void
  /** What stands under the finished thing on the page after the last step. */
  closing?: ReactNode
}) {
  const failed = part.build?.status === "error"
  const { plan, error, busy, refresh, renew } = usePlan(part, values, failed)
  // With the page that closes them.
  const circuit = circuitOf(part)
  // By what is in it: the page gets the same list as a new one whenever something in the project changes.
  const listed = JSON.stringify(hardware)
  const steps = useMemo<ShownStep[]>(() => (plan && !plan.trouble ? withClosing(plan, hardware) : []), [plan, listed])
  const [at, setAt] = useState(0)
  const place = usePlace(part.id, (there) => steps.length && setAt(pageOf(there, steps)))
  const [placed, setPlaced] = useState<AssemblyPlan | null>(null)
  // Before the first of them is drawn, so the page never shows one step and jumps to another.
  if (plan && plan !== placed) {
    setPlaced(plan)
    const opened = place.open(plan.place)
    setAt(toCode || toBoard ? Math.max(0, steps.findIndex((step) => (toCode ? step.code : step.board))) : opened ? pageOf(opened, steps) : placeBefore(part.id, steps))
  }
  const step = steps[at]
  useEffect(() => {
    if (!step) return
    if (step.closing) {
      const count = stepsBuilt(steps, stayedOn(part.id))
      if (count) onBuilt?.(count)
      // The next one they build counts anew.
      keepStayed(part.id, [])
      return
    }
    const timer = setTimeout(() => keepStayed(part.id, [...new Set([...stayedOn(part.id), words(step)])]), STAY_MS)
    return () => clearTimeout(timer)
  }, [part.id, step])
  const go = (to: number) => {
    setAt(to)
    if (steps[to]?.id) place.go(steps, to)
  }
  // Wires somebody is looking at because a motor stayed silent, in place of the step they came from.
  const [loose, setLoose] = useState<number[] | null>(null)
  const presses = usePresses(desk ?? null, at)
  const ordering = useOwnBoard({ part, values, on: !!onKeepFile && steps.some((step) => step.board), onKeepFile: onKeepFile!, onShowFile: onShowFolder, onOpenLink, onAsk, onMake, onShopping: onShopping ?? onMake })
  // Nobody solders the board they ordered by the steps for another one.
  const order = ordering?.older ? steps.findIndex((step) => step.board) : -1
  useEffect(() => {
    if (order >= 0 && at > order) go(order)
  }, [order])
  const firstTry = useFirstTry({ step: steps[at], desk, circuit, wires: plan?.wires ?? [], projectId, onAsk, onShowFolder, toWheels: () => go(Math.max(0, steps.findIndex((step) => step.first?.is === "wheels"))) })
  const [drawing, setDrawing] = useState(false)
  const still = useReducedMotion() === true
  const waiting = !failed && !plan && !error
  const waited = useRef(false)
  if (waiting) waited.current = true
  // While the film plays, the list is the pieces and marks what goes on in it.
  const [watching, setWatching] = useState<string[] | null>(null)
  const [film, setFilm] = useState<FilmOffer | null>(null)
  // Less motion hides the film, and somebody can want to send one all the same.
  const several = (plan?.needs.pieces.reduce((sum, { count }) => sum + Math.max(count, 1), 0) ?? 0) + (plan?.needs.things.length ?? 0) > 1
  const filmed = !!onKeepFile && !!plan?.moves && (film !== null || (MOVES_OPEN && still && several))
  const [saving, setSaving] = useState<{ film: Film | null } | null>(null)
  // One that is being made shows wherever somebody is, and what became of it only beside its own design.
  const work = useVideoWork()
  const video = work?.state === "making" || work?.ask.of === part.id ? work : null
  const cant = useCantSave()
  useEffect(() => {
    if (!saving || saving.film || !plan) return
    const off = new AbortController()
    // What nurb knows by now is enough to see the shape. The video itself waits for all of it.
    filmFor(plan, steps, off.signal, false).then((film) => film && setSaving((was) => was && { film }), () => {})
    return () => off.abort()
  }, [saving, plan, steps])
  const using = (!failed && (watching ?? steps[at]?.uses)) || []
  const done = useMemo(() => (failed || watching ? [] : inPlace(steps, at)), [steps, at, failed, watching])
  const counts = new Map<string, number>()
  for (const { part: of } of expected) if (of) counts.set(of, (counts.get(of) ?? 0) + 1)
  const pieces = plan?.needs.pieces ?? [...counts].map(([name, count]) => ({ name: named(name), count }))
  const things = plan?.needs.things ?? []
  const takes = [...things.map(({ name, count }) => ({ name, count, have: false })), ...hardware.map((item) => ({ name: item.name, count: item.count, have: false, item }))]
  const places = usePlaces(takes, `${part.id} assemble`)
  // While somebody wires it, the list is the wires: which are in, and which is this one.
  const wire = steps[at]?.wire
  const these = steps[at]?.wires ?? wire
  const wires = plan?.wires ?? []
  // The step for the code has all of them in, and so has a check.
  const coding = steps[at]?.code
  const checked = steps[at]?.check ?? steps[at]?.first
  const next = (steps[at]?.wires?.length ? Math.min(...steps[at].wires) : wire) ?? steps.slice(at).flatMap((step) => (step.wires?.length ? [Math.min(...step.wires)] : step.wire ?? [])).find((n) => wires.some(({ rows }) => rows.some((row) => row.n === n))) ?? (checked || coding ? Infinity : undefined)
  // Nothing plugs in before their own circuit board is here and soldered.
  const soldering = steps.some((step) => step.board) && steps.slice(at).some((step) => step.board || step.arrived || (step.joints && !step.wires))
  const wiring = !watching && wires.length && next !== undefined && !soldering && steps.slice(0, at + 1).some((step) => step.wire !== undefined || step.wires) ? wires : null
  const trouble = !failed && plan?.trouble
  // The wires beside a fault, and the ones it looks at.
  const [allWires, setAllWires] = useState<LooseWires["wires"] | null>(null)
  const [looking, setLooking] = useState<number[]>([])
  const card = useRef<HTMLElement>(null)
  // A long list follows the steps.
  useEffect(() => {
    card.current?.querySelector("[aria-current]")?.scrollIntoView?.({ block: "nearest" })
  }, [at, plan, watching])

  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div ref={ref} data-testid="assemble-stage" className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          <div className="hidden flex-col items-center gap-2 has-[>:not(:empty)]:flex">{notices}</div>
          {fault && circuit && desk ? (
            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <Fault key={fault.join()} part={part} projectId={projectId} circuit={circuit} desk={desk} wires={fault} onWires={setAllWires} onLook={setLooking} onClose={() => onFault?.(null)} onAsk={onAsk} />
            </div>
          ) : failed ? (
            <EmptyProject title="The last change did not build" caption="The steps appear here once the design builds." />
          ) : trouble ? (
            <div role="alert" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
              <EmptyProject title={trouble} caption="The steps come back once the wiring is right." />
              {onAsk ? <Button size="md" icon="chat" title="Writes the request in the chat for you to send" onClick={() => onAsk(`Fix the wiring: ${trouble}`)}>Ask for a fix</Button> : null}
            </div>
          ) : plan ? (
            // They come in over the wait, and can be used from the first moment.
            <motion.div initial={waited.current && !still ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: duration.settle, ease: "linear" }} className="relative z-10 flex min-h-0 flex-1 flex-col">
              <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center">
                <StageBuilding open={building || busy} label={(progress && progressLine(progress, named)) ?? undefined} />
              </div>
              {loose ? (
                <LooseWire
                  part={part}
                  projectId={projectId}
                  wires={loose}
                  closed={false}
                  onClose={() => setLoose(null)}
                  onHums={() => {
                    setLoose(null)
                    go(at + 1)
                  }}
                  onSilent={onAsk && (() => onAsk("The motor still doesn’t run. I tugged its wires, and they are tight. What else can it be?"))}
                />
              ) : (
              <AssemblySteps steps={steps} plan={plan} onWatching={setWatching} onFilm={setFilm} at={at} end={<><TakeOff rows={takes} of={`${part.id} assemble`} />{closing}</>} projectId={projectId} onStep={go} onFault={setLoose} onAsk={onAsk} onRetry={renew} paint={ordering?.color} after={(step) => (step.arrived ? ordering?.fits : null)} own={(step, next, button, draw) => (step.board && ordering ? ordering.order(next, button) : desk && pressing(desk.board) && needsBoard(step) ? pressButtons(desk, presses, !!step.code, button) : desk && (desk.connecting || (desk.board.state === "which" && (desk.board.step === "yes" || !(step.try || step.feels || step.watch)))) && needsBoard(step) ? whichOne(desk, button) : step.first && firstTry ? firstTry.show(next, button, draw) : step.watch ? { body: <FirstDrink desk={desk} watch={step.watch} projectId={projectId} picture={draw(0)} /> } : step.try && circuit ? { body: <TryIt desk={desk} circuit={circuit} tries={step.try} picture={draw(0)} onFault={onFault} onAsk={onAsk} /> } : step.feels ? { body: <DryAndWet desk={desk} value={step.feels} picture={draw(0)} onAsk={onAsk} /> } : step.code && circuit ? {
                body: <CodeStep desk={desk} circuit={circuit} projectId={projectId} onShowFolder={onShowFolder} />,
                button: <CodeButton ref={button} desk={desk} circuit={circuit} onNext={next} onFix={onAsk} />,
              } : null)} className={clsx("transition-opacity duration-300", (building || busy) && "opacity-45")} />
              )}
            </motion.div>
          ) : error ? (
            <div role="alert" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
              <EmptyProject title="The steps did not load" caption={error} />
              <Button size="md" onClick={refresh}>Try again</Button>
            </div>
          ) : null}
          <StageWaiting
            open={waiting && !fault}
            title="Getting the steps ready"
            doing={progress ? progressWords(progress, named) : "Reading the design"}
            done={progress?.done}
            total={progress?.total}
            longer="You can go somewhere else and come back, it carries on."
          />
        </div>
      </StageColumn>

      <aside ref={card} aria-label="What you need" className={clsx("panel z-10 flex max-h-full w-[288px] shrink-0 flex-col self-start overflow-hidden", plan?.wires && "max-[1280px]:w-[232px]")}>
        <div className="min-h-0 overflow-y-auto">
          {fault && allWires ? <WireList groups={allWires} now={looking} next={Infinity} /> : wiring ? <WireList groups={wiring} now={loose ?? firstTry?.looking ?? these} next={next!} /> : null}
          {!wiring && !fault && pieces.length ? grouped(pieces, `Pieces of ${named(part.name)}`).map(({ title, items }) => (
            <div key={title} className="border-line-soft pt-3.5 pb-2.5 not-first:border-t">
              <h2 className={heading}>{title}</h2>
              <Rows items={items} using={using} done={done} />
            </div>
          )) : null}
          {!wiring && !fault && (things.length || hardware.length) ? (
            <div className="border-line-soft pt-3.5 pb-2.5 not-first:border-t">
              <h2 className={heading}>You’ll also need</h2>
              <Rows items={things} using={using} done={done} places={places} />
              {hardware.length ? <HardwareList plain items={hardware} places={places} using={using} done={done} saved={savedHardware} onManage={onManageHardware} /> : null}
            </div>
          ) : null}
        </div>
        {!wiring && !fault ? <div className="border-t border-line-soft empty:hidden"><NeedsList needs={needs} /></div> : null}
        <div className={clsx("flex shrink-0 flex-col gap-2 p-3", (pieces.length > 0 || hardware.length > 0) && "border-t border-line-soft")}>
          {failed ? (
            <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
          ) : (
            <>
            {film && !trouble && !fault && !loose ? (
              <Button size="md" disabled={film.waits || building || busy} onClick={film.watch}>{film.waits ? "Getting it ready…" : "Watch it go together"}</Button>
            ) : null}
            {video && !fault ? <VideoProgress work={video} onShow={onShowFolder} onShare={onShareVideo} /> : null}
            <div className="flex gap-2">
            {filmed && !trouble && !fault && !loose && video?.state !== "making" ? (
              <Button size="md" className="flex-1 px-2!" disabled={!!cant || building || busy} aria-describedby={cant ? "cant-save-video" : undefined} onClick={() => setSaving({ film: null })}>Save video</Button>
            ) : null}
            <Button
              size="md"
              className="flex-1 px-2!"
              disabled={drawing || building || busy || !plan || !!trouble}
              onClick={() => {
                setDrawing(true)
                // A failure is reported by the caller; the button only has to come back.
                onInstructions().catch(() => {}).finally(() => setDrawing(false))
              }}
            >
              {drawing ? "Drawing pages…" : "Download PDF"}
            </Button>
            </div>
            {cant && filmed && !fault ? <p id="cant-save-video" className="text-[12px] leading-4 text-pretty text-muted">{cant}</p> : null}
            {saving && plan ? (
              <SaveVideoDialog
                title={named(part.name)}
                film={saving.film}
                onClose={() => setSaving(null)}
                onSave={(ask) => {
                  setSaving(null)
                  saveVideo({ ...ask, of: part.id }, (signal) => filmFor(plan, steps, signal), onKeepFile!)
                }}
              />
            ) : null}
            {/* Under both, so nothing moves when it goes. */}
            {film?.looking && !trouble && !fault && !loose ? <p role="status" className="text-[12px] leading-4 text-pretty text-muted">nurb is still working out how some pieces go in.</p> : null}
            </>
          )}
        </div>
      </aside>
    </>
  )
}

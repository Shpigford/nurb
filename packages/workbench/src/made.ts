import { useEffect, useMemo, useState } from "react"
import { fetchCnc, fetchCutter, fetchLaser, fetchLeather, fetchOrder, fetchSheets, makingOf, type Part } from "./api"
import { useLive } from "./live"
import { verdictOf } from "./verdict"

/** How pieces are made that aren't printed or bought, in the order somebody does them. */
export type Way = "sheet" | "cnc" | "laser" | "cutter" | "leather" | "ordered"
export const WAYS: Way[] = ["sheet", "cnc", "laser", "cutter", "leather", "ordered"]

/** One file that Make saves for a design: a sheet by its number, or an ordered piece by its name. */
export type MadeFile = { sheet: number } | { name: string }

/** What one design needs from one tool, from its checked plan. */
export interface Plan {
  part: Part
  way: Way
  /** How many pieces its build has. */
  pieces: number
  /** "waiting" is still being worked out. "fix" is a failed build or check, "unsaved" has sizes that nobody saved,
   * "refused" is a plan the engine won't give, and "error" is one that did not load. */
  state: "waiting" | "ready" | "fix" | "unsaved" | "refused" | "error"
  /** What it is made from, each once. */
  materials: string[]
  /** One for each sheet, mat or ordered piece. A saw's sheets are pages of one PDF. */
  files: MadeFile[]
  /** Why there is no file, or why one piece of an order has none. */
  why: string[]
  unit?: "in" | "mm"
  /** A cut list with pages to drill or cut a corner from. */
  drawings?: boolean
  /** The drawing of the person's own saw, once the plan says which one it is. */
  saw?: string
  /** The name of their cutting machine, or null while nobody said. */
  machine?: string | null
  /** nurb still has to know which machine it is. Make gives no file before that, and neither does Export. */
  asks?: true
  /** It is a Shaper Origin, with a file for each different piece. */
  origin?: true
}

type Known = Pick<Plan, "state" | "materials" | "files" | "why" | "unit" | "saw" | "machine" | "drawings" | "asks" | "origin">

// A plan holds for one build and one list of tools, so opening the page again asks for nothing.
const known = new Map<string, Known>()
let tools = 0
const keyOf = (part: Part, way: Way) => JSON.stringify([part.id, part.revision_id, part.build?.id, way, tools])
/** For tests, and for nothing else. */
export const forgetPlans = () => known.clear()

const once = (names: string[]) => [...new Set(names)]

async function ask(part: Part, way: Way, signal: AbortSignal): Promise<Known> {
  if (way === "ordered") {
    const { pieces, unit } = await fetchOrder(part.id, {}, signal)
    const good = pieces.filter((piece) => !piece.refused)
    return {
      state: good.length ? "ready" : "refused", unit, /* The build says them with their thickness. */ materials: [],
      files: good.map(({ name }) => ({ name })), why: pieces.flatMap((piece) => (piece.refused ? [piece.refused] : [])),
    }
  }
  if (way === "leather") {
    const leather = await fetchLeather(part.id, {}, signal)
    // The pattern is one PDF, whatever it is cut with.
    return "refused" in leather ? { state: "refused", materials: [], files: [], why: leather.refused }
      : { state: "ready", unit: leather.plan.unit, materials: once(leather.plan.pieces.map((piece) => piece.material)), files: [{ sheet: 1 }], why: [] }
  }
  const found = await { sheet: fetchSheets, cnc: fetchCnc, laser: fetchLaser, cutter: fetchCutter }[way](part.id, {}, signal)
  const { unit, ...sizes } = "refused" in found ? found : found.plan
  const cuts = "laser" in sizes ? sizes.laser : "machine" in sizes ? sizes.machine : null
  const own = { unit, saw: "saw" in sizes && sizes.saw.name ? sizes.saw.kind : undefined, machine: "machine" in sizes ? sizes.machine.name : undefined, ...(cuts?.models ? { asks: true as const } : {}), ...(cuts && "origin" in cuts && cuts.origin ? { origin: true as const } : {}) }
  if ("refused" in found) return { ...own, state: "refused", materials: once(found.stocks.map((stock) => stock.material)), files: [], why: found.refused }
  const { sheets } = found.plan
  return { ...own, state: "ready", materials: once(sheets.map((sheet) => sheet.material)), files: ("files" in found.plan && found.plan.files ? found.plan.files : sheets).map(({ number }) => ({ sheet: number })), why: [], drawings: "panels" in found.plan && found.plan.panels.some((panel) => panel.drawing) }
}

/** The designs of a project: what is in no assembly, since an assembly's own build already has every piece in it. */
export const designsOf = (parts: Part[]) => parts.filter((part) => !part.archived && !part.assembly)

/** Has it been built as it is saved now, with its checks done? A build that failed counts: what is stale then is the shape before it, which stays on screen. */
export const builtNow = ({ build }: Part) => !!build?.finished_at && !build.checking && (!build.stale || build.status === "error")

/** Every checked plan in a project. They are asked for one at a time, only for what has a build, and kept. */
export function useMade(parts: Part[]): Plan[] {
  const [, redraw] = useState(0)
  useLive((event) => {
    if (event.kind !== "tools") return
    tools += 1
    known.clear()
    redraw((n) => n + 1)
  })
  const wanted = useMemo(() => designsOf(parts).flatMap((part) => WAYS.flatMap((way): Plan[] => {
    const rows = makingOf(part)?.rows.filter((row) => row.how === way) ?? []
    if (!rows.length) return []
    const state = !builtNow(part) ? "waiting" : verdictOf(part.build) === "fail" ? "fix" : Object.keys(part.overrides).length ? "unsaved" : "waiting"
    const failed = part.build!.status === "error" ? [part.build!.error ?? "The last change did not build."] : part.build!.findings.filter((one) => one.severity === "fail").map((one) => one.message)
    return [{ part, way, state, pieces: rows.reduce((sum, row) => sum + row.count, 0), materials: once(rows.flatMap((row) => row.material ?? [])), files: [], why: state === "fix" ? failed : [] }]
  })), [parts])
  const due = wanted.filter((plan) => plan.state === "waiting" && builtNow(plan.part))
  const asked = due.map((plan) => keyOf(plan.part, plan.way)).join()
  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      for (const { part, way } of due) {
        const key = keyOf(part, way)
        if (known.has(key)) continue
        let found: Known
        try {
          found = await ask(part, way, controller.signal)
        } catch (failure) {
          found = { state: "error", materials: [], files: [], why: [failure instanceof Error ? failure.message : String(failure)] }
        }
        if (controller.signal.aborted) return
        known.set(key, found)
        redraw((n) => n + 1)
      }
    })()
    return () => {
      controller.abort()
      // One that did not load is asked for again the next time.
      for (const [key, { state }] of known) if (state === "error") known.delete(key)
    }
  }, [asked])
  return wanted.map((plan) => {
    const found = plan.state === "waiting" && builtNow(plan.part) ? known.get(keyOf(plan.part, plan.way)) : undefined
    return found ? { ...plan, ...found, materials: found.materials.length ? found.materials : plan.materials } : plan
  })
}

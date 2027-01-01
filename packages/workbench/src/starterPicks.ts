import { PRINTER, toolUnits } from "@nurb/ui"
import type { Owned, Starter } from "./api"
import { both, ORIGIN, shortName, tileOf } from "./toolKinds"
import { NOT_LISTED, sides, type Draft } from "./toolsDraft"

/** The tools somebody has: each kind, and the name they know theirs by. */
export type Have = Record<string, string>
/** How far their machines reach, both ways in mm. One nurb knows no size of isn't here. */
export type Reach = Record<string, [number, number]>

const WOOD = "wood"
const MACHINES = [PRINTER, "Laser cutter", "Cricut", "CNC machine"]
/** A saw and a drill are one way of making something, and each machine is its own. */
export const wayOf = (tool: string) => (MACHINES.includes(tool) ? tool : WOOD)
const TURNS = [PRINTER, "Laser cutter", WOOD, "Cricut", "CNC machine"]

/** What a tile counts as for a starter: a Shaper Origin cuts what a CNC machine cuts. */
const kindOf = (tile: string) => (tile === ORIGIN ? "CNC machine" : tile)

export function haveOf(owned: Pick<Owned, "tools" | "common" | "printers" | "has_printer">): Have {
  const have: Have = {}
  if (owned.printers.length || owned.has_printer) have[PRINTER] = owned.printers.length === 1 ? owned.printers[0].name : PRINTER
  for (const tool of owned.tools) {
    const tile = tileOf(tool, owned.common)
    if (tile) have[kindOf(tile)] ??= shortName(tool.name)
  }
  return have
}

const inMm = ([a, b]: [string, string], unit = 1): [number, number] => [Number(a) * unit, Number(b) * unit]

export function reachOf(owned: Pick<Owned, "tools" | "common">): Reach {
  const reach: Reach = {}
  const seen = new Set<string>()
  for (const tool of owned.tools) {
    const tile = tileOf(tool, owned.common)
    if (!tile || seen.has(tile)) continue
    seen.add(tile)
    if (tool.reach) reach[tile] = inMm(sides(tool.reach.mm))
  }
  // Held in the hand it has no end, whatever the CNC machine beside it has room for.
  if (seen.has(ORIGIN)) delete reach["CNC machine"]
  return reach
}

/** What the starters go by: the saved tools, or null while nobody said. A printer nobody was asked about may be there,
 *  so its prints stay. An engine from before the tools has starters to print. */
export function knownOf(owned: Owned | null): Have | null {
  if (!owned) return { [PRINTER]: PRINTER }
  return owned.tools.length || owned.printers.length || owned.has_printer ? { ...haveOf(owned), ...(owned.printers.length || owned.has_printer !== null ? {} : { [PRINTER]: PRINTER }) } : null
}

export function tickedOf(draft: Draft, common: Owned["common"]): Have {
  return Object.fromEntries(draft.ticked.map((tool) => {
    const model = common.find((one) => one.name === tool)?.models?.find((one) => one.name === draft.choices[tool]?.model)
    return [kindOf(tool), model ? shortName(model.name) : tool]
  }))
}

/** The same for tools that are ticked and not saved yet, with a size they typed before the model's own. */
export function tickedReach(draft: Draft, { common, unit }: Pick<Owned, "common" | "unit">): Reach {
  return Object.fromEntries(draft.ticked.flatMap((tool) => {
    if (tool === "CNC machine" && draft.ticked.includes(ORIGIN)) return []
    const choice = draft.choices[tool]
    const listed = common.find((one) => one.name === tool)?.models?.find((one) => one.name === choice?.model)?.reach
    const typed = choice && (choice.typing || choice.model === NOT_LISTED)
    const size = typed ? inMm(choice.size, toolUnits(unit) === "in" ? 25.4 : 1) : listed && inMm(sides(listed.mm))
    // Half typed, or a fraction, says nothing yet.
    return size && size.every((side) => side > 0) ? [[tool, size]] : []
  }))
}

/** Is their machine big enough, either way round? One without a size may be. */
const fits = (least?: [number, number], reach?: [number, number]) =>
  !least || !reach || (Math.max(...reach) >= Math.max(...least) && Math.min(...reach) >= Math.min(...least))

const small = (name: string) => (/^[A-Z][a-z]/.test(name) && name !== "Cricut" ? name[0].toLowerCase() + name.slice(1) : name)
const anyOf = (tools: string[]) => (tools.length > 1 && tools.every((tool) => /saw$/i.test(tool)) ? "Saw" : tools.join(" or "))

export type StarterPick = {
  starter: Starter
  /** The tools it takes, by the person's own names. Empty where every card would say the same. */
  line: string
  /** The nice-to-have tools they lack, which it is opened without. */
  without: string[]
}

/** One starter somebody asked for by name, which opens whether or not they have the tools: set up as its card would be,
 *  or without what they lack when there is no card, with every tool it takes. */
export function pickOne(starter: Starter, have: Have | null, reach: Reach = {}): StarterPick {
  const offered = pickStarters([starter], have, false, reach)[0]
  if (offered) return offered
  const without = (starter.nice ?? []).filter((tool) => have && !have[tool])
  const needed = { ...starter, nice: starter.nice?.filter((tool) => !without.includes(tool)) }
  return { starter, line: pickStarters([needed], null)[0].line, without }
}

/** The starters for what somebody has and their machines have room for: the ones that combine the most ways of making first, then a turn for each way.
 *  With null nobody knows yet, so there is something for everybody. All of them, or a `short` choice for the empty library. */
export function pickStarters(starters: Starter[], have: Have | null, short = false, reach: Reach = {}): StarterPick[] {
  const onlyPrints = have !== null && Object.keys(have).every((tool) => tool === PRINTER)
  const rows = starters.flatMap((starter) => {
    const nice = starter.nice ?? []
    const needs = [...(starter.needs ?? [[PRINTER]]), ...nice.filter((tool) => !have || have[tool]).map((tool) => [tool])]
    const used = needs.map((any) => (have ? any.find((tool) => have[tool]) : any[0]))
    if (used.some((tool) => !tool || (have && !fits(starter.area?.[tool], reach[tool])))) return []
    const said = needs.map((any, at) => {
      const name = have ? have[used[at]!] : anyOf(any)
      // Their own name for a machine keeps its capitals.
      return at && (!have || name === used[at]) ? small(name) : name
    })
    const line = onlyPrints ? "" : have ? said.join(", ") : both(said)
    const ways = new Set(used.map((tool) => wayOf(tool!)))
    return [{ starter, line, without: have ? nice.filter((tool) => !have[tool]) : [], ways }]
  })
  const most = rows.filter((row) => row.ways.size > 1).sort((a, b) => b.ways.size - a.ways.size)
  const lanes = TURNS.map((way) => rows.filter((row) => row.ways.size === 1 && row.ways.has(way)))
  const turns = Array.from({ length: Math.max(0, ...lanes.map((lane) => lane.length)) }, (_, at) => lanes.flatMap((lane) => lane[at] ?? [])).flat()
  // Two rows under the question when it is a mix. Prints alone are all there.
  const few = have === null && lanes.filter((lane) => lane.length).length > 1
  return [...most, ...turns].slice(0, !short ? undefined : few ? 7 : 10).map(({ starter, line, without }) => ({ starter, line, without }))
}

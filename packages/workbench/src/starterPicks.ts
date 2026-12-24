import { PRINTER } from "@nurb/ui"
import type { Owned, Starter } from "./api"
import { both, shortName, tileOf } from "./toolKinds"
import type { Draft } from "./toolsDraft"

/** The tools somebody has: each kind, and the name they know theirs by. */
export type Have = Record<string, string>

const WOOD = "wood"
const MACHINES = [PRINTER, "Laser cutter", "Cricut", "CNC machine"]
/** A saw and a drill are one way of making something, and each machine is its own. */
export const wayOf = (tool: string) => (MACHINES.includes(tool) ? tool : WOOD)
const TURNS = [PRINTER, "Laser cutter", WOOD, "Cricut", "CNC machine"]

export function haveOf(owned: Pick<Owned, "tools" | "common" | "printers" | "has_printer">): Have {
  const have: Have = {}
  if (owned.printers.length || owned.has_printer) have[PRINTER] = owned.printers.length === 1 ? owned.printers[0].name : PRINTER
  for (const tool of owned.tools) {
    const tile = tileOf(tool, owned.common)
    if (tile) have[tile] ??= shortName(tool.name)
  }
  return have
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
    return [tool, model ? shortName(model.name) : tool]
  }))
}

const small = (name: string) => (/^[A-Z][a-z]/.test(name) && name !== "Cricut" ? name[0].toLowerCase() + name.slice(1) : name)
const anyOf = (tools: string[]) => (tools.length > 1 && tools.every((tool) => /saw$/i.test(tool)) ? "Saw" : tools.join(" or "))

export type StarterPick = {
  starter: Starter
  /** The tools it takes, by the person's own names. Empty where every card would say the same. */
  line: string
  /** The nice-to-have tools they lack, which it is opened without. */
  without: string[]
}

/** The starters for what somebody has: the ones that combine the most ways of making first, then a turn for each way.
 *  With null nobody knows yet, so there is something for everybody. All of them, or a `short` choice for the empty library. */
export function pickStarters(starters: Starter[], have: Have | null, short = false): StarterPick[] {
  const onlyPrints = have !== null && Object.keys(have).every((tool) => tool === PRINTER)
  const rows = starters.flatMap((starter) => {
    const nice = starter.nice ?? []
    const needs = [...(starter.needs ?? [[PRINTER]]), ...nice.filter((tool) => !have || have[tool]).map((tool) => [tool])]
    const used = needs.map((any) => (have ? any.find((tool) => have[tool]) : any[0]))
    if (used.some((tool) => !tool)) return []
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

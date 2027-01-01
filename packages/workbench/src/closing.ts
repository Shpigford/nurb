import type { HardwareItem } from "@nurb/ui"
import type { AssemblyPlan, AssemblyStep } from "./api"

/** A step as the page shows it. The last one closes the job, with a line about its screws or none. */
export type ShownStep = AssemblyStep & { closing?: { line: string | null } }

/** What a list calls a thing, without its size and what comes with it. */
const thing = (name: string) => name.split(/[,(]| with /)[0].trim()
const FASTENER = /screw|bolt|\bnuts?\b|nail|staple|rivet|insert|hinge|hook|bracket|anchor/i

/**
 * What to say about the screws, counted from the same list that stands beside the steps. Nothing where the list can't
 * say how many there are: "some", a pack, or screws that come with something else.
 */
export function screwsLine(things: { name: string; count: number }[], hardware: Pick<HardwareItem, "kind" | "name" | "count">[]): string | null {
  const rows = [...things.map(({ name, count }) => ({ name, count, kind: "" })), ...hardware.map(({ kind, name, count }) => ({ name, count, kind: kind as string }))]
  if (!rows.some(({ name, kind }) => kind === "screw" || FASTENER.test(name))) return hardware.length ? null : "No screws left over. It didn’t take any."
  let all = 0
  for (const { name, count, kind } of rows) {
    const screw = kind === "screw" || kind === "wall_screw" || /\bscrews?$/i.test(thing(name))
    if (screw ? !count || /\b(pack|box|set|kit|bag|assortment)\b/i.test(name.replace(/\bset screws?/i, "")) : /screws?\b(?!\s*(driver|hole))/i.test(name)) return null
    if (screw) all += count
  }
  if (!all) return null
  return `Any screws left over? There shouldn’t be. This took ${all === 1 ? "one" : all === 2 ? "both" : `all ${all}`}.`
}

/**
 * The steps with the page that closes them. It takes the place of "Done", which says less over the same picture. Where that page
 * says what to try before somebody uses the thing, it stays, and this one comes after it.
 */
export function withClosing({ title, steps, needs }: AssemblyPlan, hardware: Pick<HardwareItem, "kind" | "name" | "count">[]): ShownStep[] {
  const done = steps.at(-1)
  if (done?.heading !== "Done") return steps
  const { careful, ...rest } = done
  return [...(careful ? steps : steps.slice(0, -1)), { ...rest, ...(careful ? { id: "closing" } : {}), heading: "Closing", text: `That is the whole ${title}.`, closing: { line: screwsLine(needs.things, hardware) } }]
}

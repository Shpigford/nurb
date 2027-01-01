import { sizeIn, type Feature, type Measurement, type Selected } from "@nurb/ui"

type Vec3 = [number, number, number]

const mm = (v: number) => String(Math.round(v * 10) / 10)

// Which way the clicked face points, in words a person reads and an agent can act on.
function facing([x, y, z]: Vec3): string {
  if (Math.abs(z) > 0.9) return z > 0 ? "a face pointing up" : "a face pointing down"
  if (Math.abs(x) > 0.9) return `a side face pointing ${x > 0 ? "+" : "-"}X`
  if (Math.abs(y) > 0.9) return `a side face pointing ${y > 0 ? "+" : "-"}Y`
  return "a sloped face"
}

export const facingWords = facing

/** The sentence a click drops into the chat, ahead of whatever the person asks: on the
 * part, or on the object shown beside it (a scan of the thing the part is for). */
export function spotText(point: Vec3, normal: Vec3, on: "part" | "object" = "part"): string {
  return `This spot on the ${on}: ${point.map(mm).join(", ")} mm, on ${facing(normal)}.`
}

const SPOT_LINE = /^This spot on the (?:part|object): (.+) mm, on .+\.$/

/** Where a spot sentence sits, as the chip shows it, or null for any other line. */
export function spotPlace(line: string): string | null {
  return SPOT_LINE.exec(line.trim())?.[1] ?? null
}

/** A message split into its spot sentences, which show as chips, and the words the person typed. */
export function splitSpots(text: string): { spots: string[]; rest: string } {
  const spots: string[] = []
  const rest: string[] = []
  for (const line of text.split("\n")) (spotPlace(line) || featureChip(line) ? spots : rest).push(line)
  return { spots: spots.map((line) => line.trim()), rest: rest.join("\n").trim() }
}

/** The spots ahead of the typed words: the agent reads them as one message. */
export function joinSpots(spots: string[], text: string): string {
  return [...spots, text].filter(Boolean).join("\n")
}

/** To a hundredth, because a tenth is what decides whether two printed parts fit. */
const fine = (v: number) => String(Math.round(v * 100) / 100)

const NAMES: Record<Feature["kind"], string> = {
  hole: "hole", groove: "round groove", post: "round post", round: "rounded side", face: "flat face", curved: "curved face",
  edge: "straight edge", rim: "round edge", arc: "curved edge", corner: "corner", spot: "spot",
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** What a feature is and the one number it has, such as "hole, 5.2 mm across". */
function described({ kind, across, length }: Feature, unit?: "in"): string {
  if (across !== undefined) return `${NAMES[kind]}, ${sizeIn(across, unit, 2)} across`
  return length !== undefined ? `${NAMES[kind]}, ${sizeIn(length, unit, 2)} long` : NAMES[kind]
}

export interface MeasureReadout {
  /** The answer. */
  main: string
  /** What else is worth knowing, and how far to trust the answer. */
  more: string[]
}

/** A measurement in words. `where` says what became of the pieces: "pulled apart", or "at 90°". */
export function measureReadout({ first, second, gap, centers, spots, moved }: Measurement, where?: string, unit?: "in"): MeasureReadout {
  if (!second || !gap) return { main: capital(described(first, unit)), more: [] }
  const plain = (kind: Feature["kind"]) => kind === "spot" || kind === "corner"
  // The same face twice, or two spots: only the spots are left to measure between.
  const between = (plain(first.kind) && plain(second.kind)) || gap.mm === spots
  const touching = gap.mm < 0.005 && !between
  const main = touching ? "These touch" : `${between ? "Distance" : "Gap"} ${gap.about ? "about " : ""}${sizeIn(gap.mm, unit, gap.about ? 1 : 2)}`
  const more = []
  if (centers !== undefined && centers > 0.005) more.push(`Centers ${sizeIn(centers, unit, 2)} apart`)
  if (!between && spots !== undefined && centers === undefined) more.push(`${sizeIn(spots, unit)} between the spots you clicked`)
  if (moved) more.push(where ? `With the pieces ${where}` : "The pieces are not where they were built")
  return { main, more }
}

const at = (p: Vec3) => `(${p.map(mm).join(", ")})`

/** A plain-English measurement sentence ready to drop into the chat composer. */
export function measureText(measurement: Measurement, where?: string): string {
  const { first, second } = measurement
  const { main, more } = measureReadout(measurement, where)
  if (!second) return `Measured a ${described(first)}, at ${at(first.at)} mm.`
  const said = main === "These touch" ? "They touch" : `Measured ${main.charAt(0).toLowerCase()}${main.slice(1)}`
  return `${said} between the ${described(first)} at ${at(first.at)} and the ${described(second)} at ${at(second.at)} mm.${more.map((line) => ` ${line}.`).join("")}`
}

/** The sentence a picked feature puts ahead of the next message. `param` is the setting that drives it, when the build knows. */
export function featureText({ kind, across, length, count, at: spot, normal, on }: Selected, param?: string): string {
  if (kind === "spot") return spotText(spot, normal, on)
  const round = across === undefined ? facing(normal).replace(/^a (?:side )?face |^a /, "") : `${fine(across)} mm across${length ? `, ${fine(length)} mm long` : ""}`
  const more = [round, count > 1 ? `${count} alike` : ""].filter(Boolean).join(", ")
  return `This feature on the ${on}: ${NAMES[kind]}, ${more}, at ${spot.map(mm).join(", ")} mm.${param ? ` The setting ${param} drives it.` : ""}`
}

const FEATURE_LINE = /^This feature on the (?:part|object): ([^,]+), (.+), at [-\d., ]+ mm\.(?: The setting \w+ drives it\.)?$/

// The sides as the view cube names them. The agent gets the axis, a person gets the side.
const SIDES: Record<string, string> = { "+X": "right", "-X": "left", "-Y": "to the front", "+Y": "to the back" }

/** A picked feature as its chip shows it, or null for any other line. */
export function featureChip(line: string): { name: string; detail: string } | null {
  const found = FEATURE_LINE.exec(line.trim())
  return found ? { name: capital(found[1]), detail: found[2].replace(/, [\d.]+ mm long/, "").replace(" mm across", " mm").replace(/[+-][XY]/, (axis) => SIDES[axis]) } : null
}

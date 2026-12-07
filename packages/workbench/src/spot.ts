type Vec3 = [number, number, number]

const mm = (v: number) => String(Math.round(v * 10) / 10)

// Which way the clicked face points, in words a person reads and an agent can act on.
function facing([x, y, z]: Vec3): string {
  if (Math.abs(z) > 0.9) return z > 0 ? "a face pointing up" : "a face pointing down"
  if (Math.abs(x) > 0.9) return `a side face pointing ${x > 0 ? "+" : "-"}X`
  if (Math.abs(y) > 0.9) return `a side face pointing ${y > 0 ? "+" : "-"}Y`
  return "a sloped face"
}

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
  for (const line of text.split("\n")) (spotPlace(line) ? spots : rest).push(line)
  return { spots: spots.map((line) => line.trim()), rest: rest.join("\n").trim() }
}

/** The spots ahead of the typed words: the agent reads them as one message. */
export function joinSpots(spots: string[], text: string): string {
  return [...spots, text].filter(Boolean).join("\n")
}

export interface MeasureReadout {
  distance: string
  dx: string
  dy: string
  dz: string
  midpoint: Vec3
}

/** Euclidean distance, axis deltas and midpoint between two picked spots, in mm. */
export function measureReadout(a: Vec3, b: Vec3): MeasureReadout {
  const dx = Math.abs(b[0] - a[0])
  const dy = Math.abs(b[1] - a[1])
  const dz = Math.abs(b[2] - a[2])
  return {
    distance: mm(Math.hypot(dx, dy, dz)),
    dx: mm(dx),
    dy: mm(dy),
    dz: mm(dz),
    midpoint: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
  }
}

/** A plain-English measurement sentence ready to drop into the chat composer. */
export function measureText(a: Vec3, b: Vec3): string {
  const { distance, dx, dy, dz } = measureReadout(a, b)
  return `Measured ${distance} mm between (${a.map(mm).join(", ")}) and (${b.map(mm).join(", ")}) mm (X ${dx}, Y ${dy}, Z ${dz} mm).`
}

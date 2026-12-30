/** How richly the moving steps are drawn. A computer without a graphics chip draws them with less, and what cost it the most goes first. */
export interface Grade {
  /** Four samples for each pixel. A canvas has that or not from the start. */
  smooth: boolean
  /** Edges one pixel wide, which any computer draws by itself, in place of ones made of triangles. */
  thin: boolean
  /** Lit in a simple way, without the room mirrored in each face. */
  plain: boolean
  shadow: boolean
  /** So many pixels at most, however large the window is. */
  pixels: number
}

export const GRADES: Grade[] = [
  { smooth: true, thin: false, plain: false, shadow: true, pixels: Infinity },
  { smooth: false, thin: true, plain: false, shadow: true, pixels: 1_300_000 },
  { smooth: false, thin: true, plain: true, shadow: false, pixels: 600_000 },
]

/** ms until one picture is really drawn. Up to the first a film runs well, and up to the second it still reads as moving. That is longer than
 * from one picture of a film to the next, because the next one is begun before: measured without a graphics chip, 45 ms were 50 pictures a second, 90 ms 20 and 125 ms 14. */
export const [WELL, MOST] = [40, 120]
/** What draws without a graphics chip, by the names it goes under. It begins with the last grade, because one picture of the first can take it seconds. */
const BY_HAND = /swiftshader|llvmpipe|softpipe|basic render|software/i

let byHand: boolean | undefined
function drawsByHand(): boolean {
  if (byHand !== undefined) return byHand
  const gl = document.createElement("canvas").getContext("webgl2")
  const more = gl?.getExtension("WEBGL_debug_renderer_info")
  byHand = !!more && BY_HAND.test(String(gl!.getParameter(more.UNMASKED_RENDERER_WEBGL)))
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  return byHand
}

/** What this computer was found to need, for as long as the page is open. It is never asked twice for the same design, and a slow one doesn't become fast. */
let least = 0
const known = new Map<string, number>()

/** The first grade that this computer keeps up with, or null when it can't with any just now. That isn't kept, because it can have been busy with something else. `tries` draws a design in a grade and says how long
 * a picture takes, or null when nobody can say because the page was hidden meanwhile: then nothing is concluded from it. */
export async function gradeFor(design: string, tries: (grade: Grade) => Promise<number | null>): Promise<Grade | null> {
  const had = known.get(design)
  if (had !== undefined) return GRADES[had]
  const last = GRADES.length - 1
  for (let n = drawsByHand() ? last : least; n <= last; n++) {
    const took = await tries(GRADES[n])
    if (took === null) return GRADES[n]
    if (took > (n < last ? WELL : MOST)) continue
    least = n
    known.set(design, n)
    return GRADES[n]
  }
  return null
}

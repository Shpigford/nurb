import { useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { useIsDark, type Params } from "@nurb/ui"
import { exportCutter, fetchCutter, type CutterPlan, type CutterSizes, type Making, type Part } from "./api"
import { lowered } from "./LaserView"
import MachineMake, { type Known, type Step, type Tool } from "./MakePanel"
import SheetView, { useChecked } from "./SheetView"

type Cutter = { plan: CutterPlan } | ({ refused: string[] } & CutterSizes)
const INCH = 25.4
// `bare` is the mat where the material doesn't reach.
const MATS = {
  light: { sheet: "#F2F6FA", bare: "#DFE8F0", line: "#C3D2E0", edge: "#9DB2C6", rim: "#141A22" },
  dark: { sheet: "#1B222C", bare: "#12171E", line: "#2F3A48", edge: "#465365", rim: "#EDF1F6" },
}

/** The material's color, or a lighter one of the same hue where it would sink into the dark mat, as navy and black do. */
export function lifted(color: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
  const light = (of: number[]) => of.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
  // 4.5 to 1 against the mat, whose own light is 0.016.
  const seen = (of: number[]) => (light(of) + 0.05) / 0.066 >= 4.5
  const [most, least] = [Math.max(...rgb), Math.min(...rgb)]
  if (seen(rgb) || rgb.some(Number.isNaN)) return color
  const wide = most - least
  const [r, g, b] = rgb
  const hue = !wide ? 0 : most === r ? (g - b) / wide + 6 : most === g ? (b - r) / wide + 2 : (r - g) / wide + 4
  const own = wide ? wide / (1 - Math.abs(most + least - 1)) : 0
  const deep = own > 0.4 ? Math.max(own, 0.65) : own
  for (let bright = 0.3; bright < 1; bright += 0.01) {
    const now = [0, 8, 4].map((n) => {
      const k = (n + hue * 2) % 12
      return bright - deep * Math.min(bright, 1 - bright) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    })
    if (seen(now)) return `#${now.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`
  }
  return color
}

export const cutterRows = (making: Making | null) => making?.rows.filter((one) => one.how === "cutter") ?? []

/** The checked files for the cutting machine. */
export const useCutter = (part: Part, values: Params, on: boolean) => useChecked<Cutter>(part, values, on, fetchCutter, "The cutting file did not load.")

/** One mat with its grid, the material in its corner and the pieces where the file has them. */
function Mat({ plan, at, picked, onPick }: { plan: CutterPlan; at: number; picked: string | null; onPick: (letter: string | null) => void }) {
  const sheet = plan.sheets[at]
  const names = new Map(plan.pieces.map((p) => [p.letter, p]))
  const room = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const [[width, down], place] = useState([0, 0])
  const [across, tall] = sheet.mat
  const dark = useIsDark()
  const mat = MATS[dark ? "dark" : "light"]
  useLayoutEffect(() => {
    const el = room.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      const stage = el.closest("[data-testid$=-stage]")?.clientHeight ?? box.height
      const wide = Math.max(0, Math.floor(Math.min(box.width - 26, Math.min(0.75 * stage, box.height - (words.current?.offsetHeight ?? 0) - 28) * (across / tall))))
      place([wide, lowered(el, wide * (tall / across), 0.4525)])
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [across, tall, sheet.mirrored, sheet.places.length])
  const scale = width / across
  const lines = (long: number) => Array.from({ length: Math.ceil(long / INCH - 0.01) - 1 }, (_, i) => (i + 1) * INCH)
  return (
    <div ref={room} className="flex min-h-0 w-full flex-1 flex-col items-center gap-5">
      {width ? (
        <div role="img" aria-label={`Mat ${sheet.number}: ${sheet.pieces.map((p) => `${p.letter}, ${names.get(p.letter)?.name}, ${names.get(p.letter)?.about}`).join("; ")}${sheet.mirrored ? ". Mirrored" : ""}`}
          className="shrink-0" style={{ marginTop: down }} onPointerLeave={() => onPick(null)}>
          <svg aria-hidden width={width} height={tall * scale} viewBox={`0 0 ${across} ${tall}`} className="block overflow-visible">
            <rect width={across} height={tall} rx={8 / scale} fill={mat.bare} stroke={mat.edge} strokeWidth={1 / scale} />
            <rect width={sheet.lies[0]} height={sheet.lies[1]} rx={sheet.lies[0] < across || sheet.lies[1] < tall ? 0 : 8 / scale} fill={mat.sheet} stroke={mat.edge} strokeWidth={1 / scale} />
            <path d={[...lines(across).map((x) => `M${x} 0V${tall}`), ...lines(tall).map((y) => `M0 ${y}H${across}`)].join("")} stroke={mat.line} strokeWidth={1 / scale} />
            <g transform={`translate(${sheet.at} ${sheet.at})`}>
              {sheet.pieces.map((p, i) => {
                const on = picked === p.letter
                return (
                  <g key={i} onPointerEnter={() => onPick(p.letter)}>
                    {/* Letters are thin: the whole piece answers the pointer, not only its strokes. */}
                    <rect x={p.box[0] - 1.5} y={p.box[1] - 1.5} width={p.box[2] + 3} height={p.box[3] + 3} fill="transparent" className={on ? "stroke-ink" : undefined} strokeWidth={2 / scale} />
                    <path d={p.path} fillRule="evenodd" fill={dark ? lifted(sheet.color) : sheet.color} stroke={mat.rim} strokeOpacity={dark ? 0.35 : 0.5} strokeWidth={0.75 / scale} />
                    {p.folds ? <path d={p.folds} fill="none" stroke="#1F5FFF" strokeWidth={1.5 / scale} strokeDasharray={`${5 / scale} ${3 / scale}`} /> : null}
                  </g>
                )
              })}
            </g>
          </svg>
        </div>
      ) : null}
      <div ref={words} className="flex max-w-[620px] shrink-0 flex-col items-center gap-[3px] pb-1 text-center text-[13px] leading-[18px] text-ink-soft">
        {sheet.mirrored ? <p>Shown mirrored, the way it’s cut. It reads the right way once it’s pressed on.</p> : null}
        {sheet.places.map((where) => <p key={where}>{where}</p>)}
      </div>
    </div>
  )
}

const TOOL: Tool = {
  way: "cutter", picture: "cricut", called: "Cutting machine", file: "cutting file", sheet: "mat", elsewhere: "your machine’s program",
  area: { kind: "mat", words: "Mat", name: "Mat size", title: "How big is your mat?", ask: "Pick your machine, or type the size of its mat." },
}

type Sheet = CutterPlan["sheets"][number]

/** What to do once the file is open in the machine's own program, in the order it runs, and the size to check. */
const steps = (sheet: Sheet): Step[] => [
  ...(sheet.mirrored && sheet.cricut ? [["Material", /infusible/i.test(sheet.material) ? "Pick Infusible Ink" : "Pick iron-on"] as Step] : []),
  ...(sheet.folds ? [["Score", "the blue lines"], ["Cut", "the rest"], ["Attach", "everything"]] as Step[] : []),
  ["Mirror", sheet.mirrored ? (sheet.cricut ? "Check that it’s on" : "Turn it on") : "Off"],
  // Cricut doesn't say how it works out a file's size, so the person checks it once.
  ["Check the size", `${sheet.selected}\nwith all of it selected.\nType it in if it’s different.`],
]

const safety = (sheet: Sheet) => (!sheet.mirrored ? null
  : sheet.cricut ? "This file isn’t mirrored. Design Space goes by the material you pick there, so check Mirror on every mat."
  : "This file isn’t mirrored. Mirror it in your machine’s program before you cut, on every mat.")

const knownOf = (found: Cutter | null): Known<Sheet> | null => {
  const sizes = found && ("plan" in found ? found.plan : found)
  return sizes && { unit: sizes.unit, machine: { ...sizes.machine, area: sizes.machine.mat }, stocks: sizes.stocks, plan: "plan" in found! ? found.plan : null, refused: "refused" in found! ? found.refused : null }
}

/** Make, at the cutting machine. */
export default function CutterView({ cutter, ...rest }: Omit<ComponentProps<typeof SheetView>, "sheets"> & { cutter: ReturnType<typeof useCutter> }) {
  const plan = cutter.found && "plan" in cutter.found ? cutter.found.plan : null
  return (
    <MachineMake {...rest} {...cutter} tool={TOOL} known={knownOf(cutter.found)} listed={cutterRows(rest.making)}
      drawing={(at, picked, onPick) => <Mat plan={plan!} at={at} picked={picked} onPick={onPick} />}
      steps={steps} safety={safety}
      write={(what) => exportCutter(rest.part.id, rest.values, "sheet" in what ? what.sheet : 1)} />
  )
}

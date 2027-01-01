import { useLayoutEffect, useRef, useState } from "react"
import type { Params } from "@nurb/ui"
import { exportLaser, fetchLaser, type LaserPlan, type LaserSizes, type Making, type Part } from "./api"
import MachineMake, { type Known, type Step, type Tool } from "./MakePanel"
import type { MakeProps } from "./MakeParts"
import { useChecked } from "./sizes"

type Laser = { plan: LaserPlan } | ({ refused: string[] } & LaserSizes)
// Wood and card keep their color in the dark, as the model beside them does. Acrylic and the rest are gray.
const LOOKS = {
  wood: { plain: "#DDB780", picked: "#C99C58", edge: "#8A6A3A", rim: "#B08D54", ink: "#2A2114" },
  other: { plain: "#C3CAD4", picked: "#A3ADBA", edge: "#5F6B7A", rim: "#8793A2", ink: "#141A22" },
}
const look = (material: string) => (/ply|wood|mdf|birch|oak|maple|walnut|cherry|bamboo|balsa|cork|card|kraft|leather/i.test(material) ? LOOKS.wood : LOOKS.other)
// Each kind of line by the color it has in the file, which is what the laser's program lists it as.
const LINES: Record<LaserPlan["sheets"][number]["colors"][number]["kind"], Step> = { engrave: ["Engrave", "the black shapes"], score: ["Score", "the blue lines"], inside: ["Cut first", "the red lines"], outside: ["Cut last", "the magenta lines"] }

export const laserRows = (making: Making | null) => making?.rows.filter((one) => one.how === "laser") ?? []

/** The checked files for the laser. */
export const useLaser = (part: Part, values: Params, on: boolean) => useChecked<Laser>(part, values, on, fetchLaser, "The laser file did not load.")

/** What a sheet needs to be drawn: a laser's, or a CNC router's, whose pockets are only a shade darker than burned wood. */
interface Laid {
  pieces: { letter: string; name: string; about: string }[]
  sheets: { number: number; material: string; size: [number, number]; pieces: { letter: string; path: string; engraved: string; /** Lines to fold on, open. */ folds?: string; box: [number, number, number, number]; label: [number, number, number] }[] }[]
}

/** How far down in its room something this tall goes, to have its middle at this share of the whole stage, tabs or no tabs. */
export function lowered(room: HTMLElement, tall: number, middle: number) {
  const box = room.getBoundingClientRect()
  const stage = room.closest("[data-testid$=-stage]")?.getBoundingClientRect() ?? box
  return Math.round(Math.max(6, Math.min(box.height - tall - 2, stage.top + stage.height * middle - tall / 2 - box.top)))
}

/** One sheet as it lies in the machine, drawn to scale in the room there is. */
export function Layout({ plan, at, picked, onPick, called = "Laser", shade = 0.8, loose = false }: { plan: Laid; at: number; picked: string | null; onPick: (letter: string | null) => void; called?: string; shade?: number; /** Lying about on their own, on no sheet. */ loose?: boolean }) {
  const sheet = plan.sheets[at]
  const names = new Map(plan.pieces.map((p) => [p.letter, p]))
  const room = useRef<HTMLDivElement>(null)
  const [[width, down], place] = useState([0, 0])
  const [across, tall] = sheet.size
  const color = look(sheet.material)
  useLayoutEffect(() => {
    const el = room.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      const wide = Math.max(0, Math.floor(Math.min(box.width - 26, (box.height - 32) * (across / tall))))
      place([wide, lowered(el, wide * (tall / across), 0.464)])
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [across, tall])
  const scale = width / across
  return (
    <div ref={room} className="flex min-h-0 w-full flex-1 flex-col items-center">
      <div className="shrink-0" style={{ marginTop: down }}>
        {width ? (
          <div role="img" aria-label={`${called} sheet ${sheet.number}: ${sheet.pieces.map((p) => `${p.letter}, ${names.get(p.letter)?.name}, ${names.get(p.letter)?.about}`).join("; ")}`}
            className={loose ? "relative box-content" : "relative box-content bg-ground"} style={{ width, height: tall * scale, border: `1px solid ${loose ? "transparent" : color.rim}` }} onPointerLeave={() => onPick(null)}>
            <svg aria-hidden width={width} height={tall * scale} viewBox={`0 0 ${across} ${tall}`} className={loose ? "absolute inset-0 overflow-visible" : "absolute inset-0"}>
              {sheet.pieces.map((p, i) => {
                const on = picked === p.letter
                return (
                  <g key={i} onPointerEnter={() => onPick(p.letter)}>
                    <path d={p.path} fillRule="evenodd" fill={on ? color.picked : color.plain} stroke={on ? "var(--color-ink)" : color.edge} strokeWidth={(on ? 2 : 1) / scale} />
                    {p.engraved ? <path d={p.engraved} fillRule="evenodd" fill={color.ink} fillOpacity={shade} /> : null}
                    {p.folds ? <path d={p.folds} fill="none" stroke={color.ink} strokeWidth={1 / scale} strokeDasharray={`${5 / scale} ${3 / scale}`} /> : null}
                  </g>
                )
              })}
            </svg>
            {sheet.pieces.map((p, i) => {
              const [x, y, clear] = p.label.map((v) => v * scale)
              const piece = names.get(p.letter)
              const said = `${p.letter} · ${piece?.name ?? ""}`
              const whole = clear > 20 && 2 * Math.min(x - p.box[0] * scale, (p.box[0] + p.box[2]) * scale - x) > Math.max(said.length * 7.4, (piece?.about.length ?? 0) * 7) + 16 && clear * 2.2 > said.length * 7.4
              return (
                <div key={i} className="pointer-events-none absolute flex -translate-1/2 flex-col items-center whitespace-nowrap" style={{ left: x, top: y, color: color.ink }}>
                  <span className="font-semibold" style={{ fontSize: Math.max(8, Math.min(13, clear * 1.6)), lineHeight: 1.4 }}>{whole ? said : p.letter}</span>
                  {whole ? <span className="text-[12px] leading-[17px]">{piece?.about}</span> : null}
                </div>
              )
            })}
          </div>
        ) : null}
      </div>
    </div>
  )
}

const TOOL: Tool = {
  way: "laser", picture: "laser-cutter", called: "Laser cutter", file: "laser file", sheet: "sheet", elsewhere: "your laser’s program",
  area: { kind: "area", words: "Cuts up to", name: "Cutting area", title: "How much can it cut at once?", ask: "Pick your laser, or type its cutting area." },
}

/** What to set once the file is open in the laser's own program, in the order it should run. */
function steps(sheet: LaserPlan["sheets"][number]): Step[] {
  const holes = sheet.colors.some(({ kind }) => kind === "inside")
  return [
    ...sheet.colors.map(({ kind }): Step => (kind === "outside" && !holes ? ["Cut", "the magenta lines"] : LINES[kind])),
    ["Set kerf", "to 0"],
    ["Check the size", `${sheet.selected}\nwith all of it selected`],
  ]
}

const knownOf = (found: Laser | null): Known<LaserPlan["sheets"][number]> | null => {
  const sizes = found && ("plan" in found ? found.plan : found)
  return sizes && { unit: sizes.unit, machine: sizes.laser, stocks: sizes.stocks, plan: "plan" in found! ? found.plan : null, refused: "refused" in found! ? found.refused : null }
}

/** Make, at the laser. */
export default function LaserView({ laser, ...rest }: MakeProps & { laser: ReturnType<typeof useLaser> }) {
  const plan = laser.found && "plan" in laser.found ? laser.found.plan : null
  return (
    <MachineMake {...rest} {...laser} tool={TOOL} known={knownOf(laser.found)} listed={laserRows(rest.making)}
      drawing={(at, picked, onPick) => <Layout plan={plan!} at={at} picked={picked} onPick={onPick} />}
      steps={steps} safety={() => "Stay with the laser while it runs, with its venting on."}
      write={(what) => exportLaser(rest.part.id, rest.values, what)} />
  )
}

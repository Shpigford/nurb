import type { ComponentProps } from "react"
import type { Params } from "@nurb/ui"
import { exportCnc, fetchCnc, type CncPlan, type CncSizes, type Making, type Part } from "./api"
import { Layout } from "./LaserView"
import MachineMake, { type Known, type Step, type Stock, type Tool } from "./MakePanel"
import SheetView, { useChecked } from "./SheetView"

type Cnc = { plan: CncPlan } | ({ refused: string[] } & CncSizes)

export const cncRows = (making: Making | null) => making?.rows.filter((one) => one.how === "cnc") ?? []

/** The checked files for the CNC router. */
export const useCnc = (part: Part, values: Params, on: boolean) => useChecked<Cnc>(part, values, on, fetchCnc, "The CNC file did not load.")

const TOOL: Tool = {
  way: "cnc", picture: "cnc-machine", called: "CNC machine", file: "CNC file", sheet: "sheet", elsewhere: "your CAM program",
  area: { kind: "reach", words: "Cuts up to", name: "Cutting area", title: "How much can it cut at once?", ask: "Pick your CNC, or type its cutting area." },
}

/** What to set once the file is open in the person's own CAM program, in the order to cut. By what each line is and not
    by a color: no program promises to keep one. */
function steps(sheet: CncPlan["sheets"][number], stock: Stock | undefined, unit: string): Step[] {
  const has = (kind: string) => sheet.kinds.some((one) => one === kind)
  // Only what somebody measured, and never the size in the design: a hair too shallow leaves the pieces uncut.
  const measured = stock?.differs ? null : stock?.measured
  return [
    ...(has("pocket") ? [["Clear", `the gray pockets, ${sheet.deep} deep`] as Step] : []),
    ...(has("drill") ? [["Drill", "the small holes"] as Step] : []),
    ...(has("inside") ? [["Cut inside", "the slots and holes"] as Step] : []),
    ["Cut outside", has("inside") || has("pocket") || has("drill") ? "the outlines, last" : "the outlines"],
    ["Cut depth", measured ? `All the way through, ${measured} ${unit}` : "All the way through"],
    ["Check the size", `${sheet.selected}\nwith all of it selected`],
  ]
}

const knownOf = (found: Cnc | null): Known<CncPlan["sheets"][number]> | null => {
  const sizes = found && ("plan" in found ? found.plan : found)
  return sizes && { unit: sizes.unit, machine: sizes.machine, stocks: sizes.stocks, bit: { said: sizes.machine.bit, guess: sizes.machine.bit_guess, room: sizes.machine.room }, plan: "plan" in found! ? found.plan : null, refused: "refused" in found! ? found.refused : null }
}

/** Make, at the CNC router. */
export default function CncView({ cnc, ...rest }: Omit<ComponentProps<typeof SheetView>, "sheets"> & { cnc: ReturnType<typeof useCnc> }) {
  const plan = cnc.found && "plan" in cnc.found ? cnc.found.plan : null
  const drawn = plan && { ...plan, sheets: plan.sheets.map((sheet) => ({ ...sheet, pieces: sheet.pieces.map((p) => ({ ...p, engraved: p.pocket })) })) }
  return (
    <MachineMake {...rest} {...cnc} tool={TOOL} known={knownOf(cnc.found)} listed={cncRows(rest.making)}
      drawing={(at, picked, onPick) => <Layout plan={drawn!} at={at} picked={picked} onPick={onPick} called="CNC" shade={0.3} />}
      steps={steps} safety={(_, program) => `Add holding tabs, and keep clamps clear of the bit. nurb gives no feeds or speeds: ${program} sets them.`}
      write={(what) => exportCnc(rest.part.id, rest.values, "sheet" in what ? what.sheet : 1)} />
  )
}

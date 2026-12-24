import { useId } from "react"
import Icon from "./Icon"

/** A model nurb knows, and how far it reaches as its maker or its owners say. */
export interface ToolModel {
  name: string
  /** Its name in the list, where one row stands for several models. */
  label: string
  reach?: { in: string; mm: string }
  /** False when the size is worth a check. */
  sure?: boolean
}

/** A tool to tick, from the engine's one list. */
export interface CommonTool {
  name: string
  group?: string
  blade?: boolean
  /** What the size of its biggest piece is called. */
  takes?: string
  bit?: boolean
  models?: ToolModel[]
}

export type Units = "in" | "mm"

/** Which machine it is. `takes` is null while the size is the model's own, so a guess is never saved as a fact. */
export interface PickedModel {
  model: string
  takes: string | null
}

export interface PickedTools {
  ticked: string[]
  machines: Record<string, PickedModel>
  other: string
}

/** The 3D printer among the tools. Its model is saved with the printers, and its bed is set there. */
export const PRINTER = "3D printer"

export const NO_MODEL: PickedModel = { model: "", takes: null }
export const NO_TOOLS: PickedTools = { ticked: [], machines: {}, other: "" }

/** The person's units, or before they chose any, the ones their country uses. */
export function toolUnits(units?: Units | null): Units {
  return units ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm")
}

/** What was ticked, as the engine takes it: a name, or a row when somebody typed a size. */
export function pickedTools(common: CommonTool[], picked: PickedTools): (string | { name: string; takes: string })[] {
  return common.filter((tool) => picked.ticked.includes(tool.name)).map((tool) => {
    const { model, takes } = picked.machines[tool.name] ?? NO_MODEL
    const name = tool.name === PRINTER ? PRINTER : model || tool.name
    return takes?.trim() ? { name, takes: takes.trim() } : name
  })
}

/** The printer model somebody picked, or "" when they have none or aren't sure which. */
export function pickedPrinter(picked: PickedTools): string {
  return picked.ticked.includes(PRINTER) ? (picked.machines[PRINTER]?.model ?? "") : ""
}

const field = "h-8 w-full rounded-[4px] border border-line bg-ground text-[13px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"

/** "Which one?" and the size that comes with it, for a laser, a cutting machine or a CNC. A printer has the model alone. */
export function WhichOne({ tool, units, value, onChange }: { tool: CommonTool; units?: Units | null; value: PickedModel; onChange: (value: PickedModel) => void }) {
  const hint = useId()
  const model = tool.models?.find((one) => one.name === value.model)
  const check = model?.sure === false && value.takes === null
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-x-2.5 gap-y-1.5">
        {/* In the chat both take a line of their own, or the longest sizes are cut off. */}
        <label className="flex min-w-0 grow-[3] basis-[200px] flex-col gap-1">
          <span className="text-caption text-muted">Which one?</span>
          <span className="relative block">
            <select
              className={`${field} appearance-none truncate pr-7 pl-2.5`}
              value={value.model}
              onChange={(e) => onChange({ model: e.target.value, takes: null })}
            >
              <option value="">Not listed, or not sure</option>
              {tool.models?.map((one) => <option key={one.name} value={one.name}>{one.label}</option>)}
            </select>
            <Icon name="chevron-down" className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted" />
          </span>
        </label>
        {tool.takes ? <label className="flex min-w-0 grow basis-[145px] flex-col gap-1">
          <span className="text-caption text-muted">{tool.takes}</span>
          <input
            className={`${field} px-2.5`}
            autoComplete="off"
            maxLength={60}
            aria-describedby={check ? hint : undefined}
            placeholder={tool.takes === "Mat size" ? "12 x 12 in" : toolUnits(units) === "in" ? "12 x 20 in" : "300 x 500 mm"}
            value={value.takes ?? model?.reach?.[toolUnits(units)] ?? ""}
            onChange={(e) => onChange({ ...value, takes: e.target.value })}
          />
        </label> : null}
      </div>
      {check ? (
        <p id={hint} className="text-caption text-muted">
          {tool.takes === "Mat size" ? "Change this if your mat is another size." : "nurb isn’t sure of this size. Check it on your machine."}
        </p>
      ) : null}
    </div>
  )
}

/** The common tools to tick, in their groups, and a line for anything else. The library's setup and the chat's card. */
export default function ToolPicker({ common, units, value, onChange, printers = [], onFindPrinter }: { common: CommonTool[]; units?: Units | null; value: PickedTools; onChange: (value: PickedTools) => void; /** The printers already saved, by name. */ printers?: string[]; /** Looks for a Bambu printer on the network, in place of picking a model. */ onFindPrinter?: () => void }) {
  const groups = [...new Set(common.map((tool) => tool.group))]
  return (
    <div className="flex flex-col gap-3.5">
      {printers.length ? (
        <label className="flex min-h-[30px] items-center gap-2.5 text-[13px] leading-[18px] font-medium text-ink">
          <span className="relative grid size-4 shrink-0 place-items-center text-ground">
            <input type="checkbox" checked disabled className="absolute inset-0 appearance-none rounded-[3px] bg-ink" />
            <Icon name="check" className="pointer-events-none relative size-3" />
          </span>
          {PRINTER}
          <span className="min-w-0 flex-1 truncate text-right font-normal text-muted">{printers.join(", ")}</span>
        </label>
      ) : null}
      {groups.map((group) => {
        const tools = common.filter((tool) => tool.group === group)
        // A machine opens fields of its own, so those stand one under another.
        const wide = tools.some((tool) => tool.models)
        return (
          <fieldset key={group ?? ""} className="flex min-w-0 flex-col">
            {group ? <legend className="pb-1 text-[13px] leading-[18px] font-semibold text-ink">{group}</legend> : null}
            <div className={wide ? "flex flex-col" : "grid grid-cols-2 gap-x-2"}>
              {tools.map((tool) => {
                const on = value.ticked.includes(tool.name)
                return (
                  <div key={tool.name}>
                    <label className="flex min-h-[30px] items-center gap-2.5 text-[13px] leading-[18px] text-ink-soft has-checked:font-medium has-checked:text-ink">
                      {/* Drawn here, because macOS takes the box off a ticked one while the window is behind another. */}
                      <span className="relative grid size-4 shrink-0 place-items-center text-ground">
                        <input
                          type="checkbox"
                          className="absolute inset-0 appearance-none rounded-[3px] border-[1.5px] border-panel-edge bg-ground checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          checked={on}
                          onChange={(e) => onChange({ ...value, ticked: e.target.checked ? [...value.ticked, tool.name] : value.ticked.filter((had) => had !== tool.name) })}
                        />
                        {on ? <Icon name="check" className="pointer-events-none relative size-3" /> : null}
                      </span>
                      {tool.name}
                    </label>
                    {on && tool.models ? (
                      <div role="group" aria-label={tool.name} className="pt-0.5 pb-2.5 pl-[26px]">
                        <WhichOne tool={tool} units={units} value={value.machines[tool.name] ?? NO_MODEL} onChange={(next) => onChange({ ...value, machines: { ...value.machines, [tool.name]: next } })} />
                        {tool.name === PRINTER && onFindPrinter ? (
                          <button type="button" onClick={onFindPrinter} className="chrome mt-2 text-[13px] leading-[18px] font-medium text-ink-soft underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
                            Find a Bambu printer on your network
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </fieldset>
        )
      })}
      <input
        aria-label="Other tools you have"
        autoComplete="off"
        placeholder="Anything else, like a router or a band saw"
        maxLength={200}
        value={value.other}
        onChange={(e) => onChange({ ...value, other: e.target.value })}
        className={`${field} px-2.5`}
      />
    </div>
  )
}

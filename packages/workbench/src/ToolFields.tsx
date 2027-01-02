import clsx from "clsx"
import { Icon, PRINTER, type CommonTool } from "@nurb/ui"
import type { OwnedTool } from "./api"
import { cutsWith } from "./toolKinds"
import { NOT_LISTED, NONE, sides, type Choice } from "./toolsDraft"

export const field = "h-8 rounded-[4px] border border-line bg-ground px-[11px] text-[13px] leading-[18px] text-ink placeholder:text-muted hover:border-panel-edge focus:border-accent focus:outline-none"
export const link = "chrome shrink-0 text-[13px] leading-[18px] font-medium text-ink-soft underline decoration-panel-edge decoration-1 underline-offset-4 hover:text-ink hover:decoration-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"

/** The box of a tool to tick. Drawn here, because macOS takes the box off a ticked one while the window is behind another. */
export function Tick({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <span className="relative grid size-4 shrink-0 place-items-center text-ground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="absolute inset-0 appearance-none rounded-[3px] bg-ground shadow-[inset_0_0_0_1.5px_var(--color-faint)] outline-none checked:bg-ink checked:shadow-none"
      />
      {checked ? <Icon name="check" className="pointer-events-none relative size-2.5" /> : null}
    </span>
  )
}

/** The bit of a tool that is asked for nothing else, as text with a way to change it. */
export function Bit({ tool, choice, own, units, onChange }: { tool: CommonTool; choice: Choice; own?: OwnedTool; units: "in" | "mm"; onChange: (choice: Choice) => void }) {
  const known = own?.bit ?? tool.usual_bit![units]
  if (choice.typing) {
    return (
      <span className="flex items-center gap-2 text-[13px] leading-[18px] text-ink-soft">
        Bit width
        <input aria-label={`${tool.name}, bit width`} autoComplete="off" autoFocus maxLength={12} value={choice.bit ?? known} onChange={(event) => onChange({ ...choice, bit: event.target.value })} className={clsx(field, "w-20")} />
      </span>
    )
  }
  return (
    <>
      <span className="text-[13px] leading-[18px] text-ink-soft">{cutsWith(known)}</span>
      <button type="button" aria-label={`Change the bit of the ${tool.name}`} className={link} onClick={() => onChange({ ...choice, typing: true })}>Change</button>
    </>
  )
}

/** How much a machine takes: nurb's size as text, with a way to correct one it isn't sure of, or two boxes for one it doesn't know. */
export function Reach({ tool, choice = NONE, own, units, onChange, words = true }: {
  tool: CommonTool
  choice?: Choice
  /** The saved tool, whose own size counts while its model stands. */
  own?: OwnedTool
  units: "in" | "mm"
  onChange: (choice: Choice) => void
  /** Without them it is the size alone, for a place that says the rest. */
  words?: boolean
}) {
  const model = tool.models?.find((one) => one.name === choice.model)
  const known = choice.model && own?.model === choice.model ? own : model
  const reach = known?.reach?.[units]
  const text = "text-[13px] leading-[18px] text-ink-soft"
  if ((choice.model === NOT_LISTED || choice.typing) && tool.name !== PRINTER) {
    return (
      <span className={clsx("flex items-center gap-2", text)}>
        {words ? "Cuts up to" : null}
        {([0, 1] as const).map((side) => (
          <span key={side} className="contents">
            {side ? <span aria-hidden="true">×</span> : null}
            <input
              aria-label={`${tool.name}, ${side ? "other side" : "one side"} in ${units === "in" ? "inches" : "millimeters"}`}
              autoComplete="off"
              autoFocus={choice.typing && !side}
              maxLength={12}
              value={choice.size[side]}
              onChange={(event) => onChange({ ...choice, size: side ? [choice.size[0], event.target.value] : [event.target.value, choice.size[1]] })}
              className={clsx(field, units === "in" ? "w-14" : "w-16")}
            />
          </span>
        ))}
        {units}
      </span>
    )
  }
  if (!reach) return null
  return (
    <>
      <span className={clsx("min-w-0 truncate", text)}>{words ? `${tool.name === PRINTER ? "Prints" : "Cuts"} up to ${reach}` : reach}</span>
      {tool.name !== PRINTER && (known?.sure === false || (known === own && own?.takes)) ? (
        <button type="button" aria-label={`Change how much the ${tool.name} cuts`} className={link} onClick={() => onChange({ ...choice, size: sides(reach), typing: true })}>Change</button>
      ) : null}
    </>
  )
}

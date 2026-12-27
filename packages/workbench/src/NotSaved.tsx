import { StageNotice, currentVariant, type Param, type Params } from "@nurb/ui"
import type { Part } from "./api"
import { nameOf, valueSaid } from "./useTypedSizes"

/** Sizes on the page that the part does not have, for every place something is made from them. */
export interface Loose {
  said: string
  onUndo: () => void
}

/** What a part was last built at and has saved nowhere, neither as its own nor in one of its saved sizes. */
export function looseIn(part: Part): string[] {
  if (currentVariant(part.params, part.overrides, part.variants ?? [])) return []
  return part.params.filter((p) => p.name in part.overrides && part.overrides[p.name] !== p.default).map((p) => p.name)
}

/** "Height 90 mm", or only the name of what is too long to say in a row. */
export function looseSizeSaid(params: Param[], values: Params, name: string): string {
  const param = params.find((p) => p.name === name)
  if (!param) return name
  const said = param.kind === "layout" ? "" : valueSaid(param, values[name] ?? param.default)
  return said && said.length <= 28 ? `${nameOf(param)} ${said}` : nameOf(param)
}

/** "Height 90 mm is not saved", or how many. */
export function looseSaid(params: Param[], values: Params, names: string[]): string {
  return names.length === 1 ? `${looseSizeSaid(params, values, names[0])} is not saved` : `${names.length} sizes are not saved`
}

/** Over the bed and the cutting files: what is made here has a size the part itself does not. */
export function LooseNotice({ loose }: { loose: Loose | null }) {
  if (!loose) return null
  return (
    <StageNotice>
      <span role="status">{loose.said}, but it is what you get here</span>
      <button type="button" onClick={loose.onUndo} className="ml-3 rounded-[2px] font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Undo</button>
    </StageNotice>
  )
}

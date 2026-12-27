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

/** "Height 90 mm is not saved", or how many. */
export function looseSaid(params: Param[], values: Params, names: string[]): string {
  const [param] = params.filter((p) => names.includes(p.name))
  if (names.length !== 1 || !param) return `${names.length} sizes are not saved`
  const value = values[param.name] ?? param.default
  const said = param.kind === "layout" ? "" : valueSaid(param, value)
  return said && said.length <= 28 ? `${nameOf(param)} ${said} is not saved` : `${nameOf(param)} is not saved`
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

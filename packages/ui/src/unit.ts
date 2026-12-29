import { createContext, useContext } from "react"
import { sizeIn } from "./format"

/** What the open project's sizes read in: "in" for somebody who writes in inches, and nothing for mm. The engine decides it
 * by their words, so nothing here is a setting, and every number stays in mm underneath. */
export const UnitContext = createContext<"in" | undefined>(undefined)

export const useUnit = () => useContext(UnitContext)

/** Says a size in that unit: "4-3/4 in" or "120 mm". `places` is how fine it reads in mm. */
export function useSizeSaid(): (mm: number, places?: number) => string {
  const unit = useUnit()
  return (mm, places = 3) => sizeIn(mm, unit, places)
}

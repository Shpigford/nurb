import { expect, it } from "vitest"
import { part } from "./fixtures"
import { partsSaid, sharedSaid } from "./sharedSizes"

const all = ["spoon_tray", "knife_tray", "box", "lid"].map((name) => part(name, "/g"))
const size = (plain: boolean, parts: string[]) => ({ name: "height", kind: "float" as const, default: 60, shared: { file: "system", name: "HEIGHT", plain, parts } })

it("calls parts by the word they share, and says all only when it is all", () => {
  expect(partsSaid(["spoon_tray", "knife_tray"], all)).toEqual({ said: "2 trays", all: true })
  expect(partsSaid(["spoon_tray", "box"], all)).toEqual({ said: "2 parts", all: false })
  expect(partsSaid(["spoon_tray", "knife_tray"], [...all, part("wide_tray", "/g")]).all).toBe(false)
  expect(partsSaid(["a_box", "b_box"], [part("a_box", "/g"), part("b_box", "/g")]).said).toBe("2 boxes")
  // One of them has gone, and its word with it.
  expect(partsSaid(["spoon_tray", "gone_tray"], all).said).toBe("2 parts")
})

it("says nothing about a size that changes only this part", () => {
  expect(sharedSaid(size(true, ["box"]), all[2], all)).toBeNull()
  expect(sharedSaid(size(true, ["spoon_tray", "knife_tray"]), all[0], all)?.said).toBe("Changes both trays")
  expect(sharedSaid(size(true, ["lid"]), all[2], all)?.said).toBe("Changes Lid")
})

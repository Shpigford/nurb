import { describe, expect, it } from "vitest"
import { closure, compartments, join, parse, serialize, split, withCols, withRows } from "./layoutGrid"

const grid = (s: string) => parse(s)!

describe("layout grid", () => {
  it("reads rows from the back and refuses what the engine refuses", () => {
    expect(compartments(grid("AAB/CDB"))).toEqual([
      { name: "A", col: 0, row: 0, cols: 2, rows: 1 },
      { name: "B", col: 2, row: 0, cols: 1, rows: 2 },
      { name: "C", col: 0, row: 1, cols: 1, rows: 1 },
      { name: "D", col: 1, row: 1, cols: 1, rows: 1 },
    ])
    expect(parse("ABA")).toBeNull()
    expect(parse("AB/C")).toBeNull()
    expect(parse("A!")).toBeNull()
  })

  it("grows a join to whole compartments so it stays a rectangle", () => {
    // C and D picked: D does not reach into A or B, so only those two join.
    expect(serialize(join(grid("AAB/CDB"), { c0: 0, r0: 1, c1: 1, r1: 1 }))).toBe("AAB/CCB")
    // D and B picked: B runs the full depth, so the join takes A's column too.
    expect(closure(grid("AAB/CDB"), { c0: 1, r0: 1, c1: 2, r1: 1 })).toEqual({ c0: 0, r0: 0, c1: 2, r1: 1 })
  })

  it("splits a compartment into its cells with fresh names", () => {
    expect(serialize(split(grid("AAB/CDB"), "B")!)).toBe("AAB/CDE")
  })

  it("adds cells at the right and the front, and takes them from there", () => {
    expect(serialize(withCols(grid("AB/CD"), 3)!)).toBe("ABE/CDF")
    expect(serialize(withCols(grid("AAB/CDB"), 1)!)).toBe("A/C")
    expect(serialize(withRows(grid("AB/CD"), 3)!)).toBe("AB/CD/EF")
    expect(withRows(grid("AB"), 0)).toBeNull()
  })
})

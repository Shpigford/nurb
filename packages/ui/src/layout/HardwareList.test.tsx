import { describe, it, expect, afterEach, vi } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import HardwareList, { totalHardware } from "./HardwareList"
import type { HardwareItem } from "../types"

afterEach(cleanup)

const screw: HardwareItem = { kind: "screw", size: "M3", length: 10, head: "flat", name: "M3 × 10 mm flat-head screw", count: 4 }
const insert: HardwareItem = { kind: "insert", size: "M3", length: 4, od: 5, name: "M3 × 4 mm heat-set insert", count: 5 }

describe("HardwareList", () => {
  it("marks nothing until the person has said what they own", () => {
    render(<HardwareList items={[screw, insert]} saved={[]} />)
    expect(screen.queryByText("Not in your hardware")).toBeNull()
  })

  it("marks only what the saved hardware lacks", () => {
    render(<HardwareList items={[screw, insert]} saved={[{ ...insert, count: 0 }]} />)
    expect(screen.getAllByText("Not in your hardware")).toHaveLength(1)
    expect(screen.getByText("M3 × 10 mm flat-head screw").parentElement?.textContent).toContain("Not in your hardware")
  })

  it("leads to where the saved hardware is kept", async () => {
    const onManage = vi.fn()
    render(<HardwareList items={[screw]} saved={[]} onManage={onManage} />)
    await userEvent.click(screen.getByRole("button", { name: "Add the hardware you own" }))
    expect(onManage).toHaveBeenCalledOnce()
  })
})

describe("totalHardware", () => {
  it("adds the same piece across parts and lists screws first", () => {
    expect(totalHardware([[insert], [insert, screw], undefined]).map((h) => [h.name, h.count])).toEqual([
      [screw.name, 4],
      [insert.name, 10],
    ])
  })
})

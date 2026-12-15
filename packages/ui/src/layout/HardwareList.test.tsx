import { describe, it, expect, afterEach, vi } from "vitest"
import { render, screen, cleanup } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import HardwareList, { onHand, totalHardware } from "./HardwareList"
import type { HardwareItem } from "../types"

afterEach(cleanup)

const screw: HardwareItem = { kind: "screw", size: "M3", length: 10, head: "flat", name: "M3 × 10 mm flat-head screw", count: 4 }
const insert: HardwareItem = { kind: "insert", size: "M3", length: 4, od: 5, name: "M3 × 4 mm heat-set insert", count: 5 }
const magnet: HardwareItem = { kind: "magnet", size: "6x3", name: "6 × 3 mm round magnet", count: 2, note: "Pause the print at 9.4 mm and drop them in" }

describe("HardwareList", () => {
  it("distinguishes head and nut styles with the same thread", () => {
    const nut: HardwareItem = { kind: "nut", size: "M3", name: "M3 hex nut", count: 1 }
    expect(onHand(nut, [{ ...nut, style: "nyloc" }])).toBe(false)
    expect(onHand(nut, [{ ...nut, style: "hex" }])).toBe(true)
    expect(onHand(screw, [{ ...screw, head: "button" }])).toBe(false)
  })

  it("marks nothing until the person has said what they own", () => {
    render(<HardwareList items={[screw, insert]} saved={[]} />)
    expect(screen.queryByText("Not in your hardware")).toBeNull()
  })

  it("marks only what the saved hardware lacks", () => {
    render(<HardwareList items={[screw, insert]} saved={[{ ...insert, count: 0 }]} />)
    expect(screen.getAllByText("Not in your hardware")).toHaveLength(1)
    expect(screen.getByText("M3 × 10 mm flat-head screw").parentElement?.textContent).toContain("Not in your hardware")
  })

  it("knows a saved bearing by its number and a saved pin by its length", () => {
    const bearing: HardwareItem = { kind: "bearing", size: "608", name: "608 ball bearing (8 × 22 × 7 mm)", count: 2 }
    const pin: HardwareItem = { kind: "pin", size: "3", length: 20, name: "3 × 20 mm dowel pin", count: 1 }
    expect(onHand(bearing, [{ ...bearing, count: 0 }])).toBe(true)
    expect(onHand(pin, [{ ...pin, length: 30, count: 0 }])).toBe(false)
    expect(totalHardware([[pin], [bearing]]).map((r) => r.kind)).toEqual(["bearing", "pin"])
  })

  it("says where to pause for an embedded magnet, and knows a saved one by its size", () => {
    render(<HardwareList items={[magnet]} saved={[{ kind: "magnet", size: "6x3", name: magnet.name, count: 0 }]} />)
    expect(screen.getByText(magnet.note!)).toBeTruthy()
    expect(screen.queryByText("Not in your hardware")).toBeNull()
  })

  it("knows a saved bumper by its size alone", () => {
    const bumper: HardwareItem = { kind: "bumper", size: "12.7x3.6", name: "12.7 × 3.6 mm rubber bumper", count: 4 }
    render(<HardwareList items={[bumper]} saved={[{ ...bumper, count: 0 }]} />)
    expect(screen.getByText(bumper.name)).toBeTruthy()
    expect(screen.queryByText("Not in your hardware")).toBeNull()
  })

  it("knows a saved zip tie by its width alone, and lists ties after the rest", () => {
    const tie: HardwareItem = { kind: "zip_tie", size: "3.6", name: "3.6 mm zip tie", count: 3 }
    render(<HardwareList items={[tie]} saved={[{ ...tie, count: 0 }]} />)
    expect(screen.queryByText("Not in your hardware")).toBeNull()
    expect(totalHardware([[tie, magnet]]).map((r) => r.kind)).toEqual(["magnet", "zip_tie"])
  })

  it("lists a circuit board without asking whether it is saved", () => {
    const board: HardwareItem = { kind: "board", size: "pi4", name: "Raspberry Pi 4 Model B", count: 1 }
    render(<HardwareList items={[board, screw]} saved={[{ ...insert, count: 0 }]} />)
    expect(screen.getByText("Raspberry Pi 4 Model B").parentElement?.textContent).not.toContain("Not in your hardware")
    expect(totalHardware([[screw, board]])[0].kind).toBe("board")
  })

  it("never marks a wall screw or a strip missing, which Settings cannot save, and says how to hang it", () => {
    const wall: HardwareItem = { kind: "wall_screw", size: "#8", name: "#8 (4 mm) wall screw", count: 2, note: "Screw them into the wall 67 mm apart and leave the heads 2.5 mm out of the wall" }
    const strip: HardwareItem = { kind: "strip", size: "medium", name: "Medium adhesive strip (Command size)", count: 2 }
    render(<HardwareList items={[wall, strip]} saved={[{ ...insert, count: 0 }]} />)
    expect(screen.getByText(wall.note!)).toBeTruthy()
    expect(screen.queryByText("Not in your hardware")).toBeNull()
  })

  it("never marks a weight as missing, since any heavy thing that fits will do", () => {
    const weight = { kind: "weight" as const, size: "25x3", name: "25 × 3 mm round weight", count: 3, note: "Pause the print at 3.8 mm and drop them in" }
    render(<HardwareList items={[weight]} saved={[{ kind: "nut", size: "M3", name: "M3 hex nut", count: 0 }]} />)
    expect(screen.getByText(weight.note)).toBeTruthy()
    expect(screen.queryByText("Not in your hardware")).toBeNull()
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

  it("drops a pause height, which belongs to one part's print", () => {
    expect(totalHardware([[magnet], [magnet]])).toEqual([{ ...magnet, count: 4, note: undefined }])
  })
})

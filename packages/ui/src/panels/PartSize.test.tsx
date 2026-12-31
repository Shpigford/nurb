import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PartSize, meshNames } from "./PartSize"

afterEach(cleanup)

describe("PartSize", () => {
  it("separates finished and printed sizes until a rebuild removes the fins", () => {
    const { container, rerender } = render(<PartSize stats={{ size_mm: [59.4, 33.8, 58.4], finished_bbox: [59.4, 30, 58.4] }} />)
    expect(container.textContent).toBe("Finished 59.4 × 30 × 58.4 mmWith fins 59.4 × 33.8 × 58.4 mm")
    rerender(<PartSize stats={{ size_mm: [59.4, 30, 58.4] }} />)
    expect(container.textContent).toBe("59.4 × 30 × 58.4 mm")
  })

  it("names the attached files a mesh part was made from, and nothing for a solid", () => {
    const { rerender } = render(
      <PartSize stats={{ size_mm: [221.7, 124, 128.7], meshes: ["meshes/truck_insert.stl", "meshes/holster.stl"] }} />
    )
    expect(screen.getByTestId("mesh-sources").textContent).toBe("Made from truck_insert.stl and holster.stl")
    rerender(<PartSize stats={{ size_mm: [50, 50, 50], meshes: [{ path: "meshes/boat.stl", mended: "Two pinholes closed and 14 stray triangles removed." }] }} />)
    expect(screen.getByTestId("mesh-sources").textContent).toBe("Made from boat.stl")
    expect(screen.getByText("Two pinholes closed and 14 stray triangles removed.")).toBeTruthy()
    rerender(<PartSize stats={{ size_mm: [50, 50, 50], meshes: ["meshes/a.stl", { path: "meshes/boat.stl", mended: "One pinhole closed." }] }} />)
    expect(screen.getByText("boat.stl: One pinhole closed.")).toBeTruthy()
    rerender(<PartSize stats={{ size_mm: [10, 10, 10] }} />)
    expect(screen.queryByTestId("mesh-sources")).toBeNull()
  })

  it("says how a split part's pieces join, and offers the choice where there is somebody to ask", async () => {
    const choose = vi.fn()
    const split = { size_mm: [420, 40, 10] as [number, number, number], pieces: 2, joint: "dovetail" as const }
    const { rerender } = render(<PartSize stats={split} onChooseJoint={choose} />)
    expect(screen.getByText("Prints in 2 pieces, joined with dovetails")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Choose how the pieces join" }))
    expect(choose).toHaveBeenCalledOnce()
    rerender(<PartSize stats={split} />)
    expect(screen.queryByRole("button", { name: "Choose how the pieces join" })).toBeNull()
  })
})

describe("meshNames", () => {
  it("reads as a list in words", () => {
    expect(meshNames(["meshes/a.stl"])).toBe("a.stl")
    expect(meshNames(["meshes/a.stl", "meshes/b.3mf", "meshes/c.obj"])).toBe("a.stl, b.3mf and c.obj")
  })
})

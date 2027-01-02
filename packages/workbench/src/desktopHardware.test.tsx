import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import type { ComponentType } from "react"
import { afterEach, expect, it, vi } from "vitest"

const saved = vi.hoisted(() => vi.fn(async () => ({ hardware: [] })))
vi.mock("@nurb/workbench/api", async (importOriginal) => ({ ...(await importOriginal<object>()), saveHardware: saved }))

// By a glob, so this package's type check stays out of the desktop's files.
const load = import.meta.glob<{ default: ComponentType<Record<string, unknown>> }>("../../../desktop/src/HardwareSetting.tsx")["../../../desktop/src/HardwareSetting.tsx"]

// The test page has no layout, so nothing there can scroll.
Element.prototype.scrollIntoView = () => {}
afterEach(() => saved.mockClear())

it("takes an insert's sizes with a decimal comma, and says when it can't read the hole", async () => {
  const { default: HardwareSetting } = await load()
  render(<HardwareSetting items={[]} take={() => {}} onlyCuts agents={[]} checking={false} onAgents={() => {}} />)
  fireEvent.click(screen.getByRole("button", { name: "Add a size" }))
  const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
  type("Length mm", "5,7")
  type("Width mm", "4,6")
  type("Hole mm", "wide")
  fireEvent.click(screen.getByRole("button", { name: "Add" }))
  expect(screen.getByRole("alert")).toHaveTextContent("Write the hole in mm, like 5.6, or leave it empty.")
  expect(saved).not.toHaveBeenCalled()
  type("Hole mm", "4,1")
  fireEvent.click(screen.getByRole("button", { name: "Add" }))
  await waitFor(() => expect(saved).toHaveBeenCalledExactlyOnceWith({ kind: "insert", size: "M3", length: 5.7, od: 4.6, hole: 4.1 }))
})

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import type { ViewerAnchor } from "@nurb/ui"

const say = vi.hoisted(() => vi.fn())
vi.mock("./channel", () => ({ canJoin: async () => true }))
vi.mock("@nurb/ui", () => ({
  Lockup: () => null,
  ViewerIsland: ({ anchors }: { anchors: ViewerAnchor[] }) => <>{anchors.map((anchor) => <div key={anchor.key}>{anchor.node}</div>)}</>,
}))
vi.mock("./session", () => ({
  NOBODY: { status: "joining", part: null, you: null, people: [] },
  join: (_link: unknown, _relay: string, _name: string, show: (seen: unknown) => void) => {
    const labels = [{ name: "Screw hole", point: [0, 0, 0] }, { name: "Shelf edge", point: [5, 0, 0] }]
    const people = [{ id: 1, name: "Sam", owner: false, camera: null, point: { run: "r1", at: [9, 0, 0], label: "Cable exit" } }]
    show({ status: "here", you: 1, people, part: { run: "r1", title: "Bracket", size: null, url: "blob:1", labels } })
    return { say, leave: vi.fn() }
  },
}))
import { Look } from "./Look"

afterEach(cleanup)

test("a tap in the room around one label points at the label it is nearest", () => {
  render(<Look link={{ room: new Uint8Array(32), secret: new Uint8Array(32) }} relay="ws://relay" />)
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Sam" } })
  fireEvent.click(screen.getByRole("button", { name: "Open the part" }))
  for (const [name, x] of [["Screw hole", 100], ["Shelf edge", 115], ["Cable exit", 130]] as const) {
    document.querySelector<HTMLElement>(`[data-dot="${name}"]`)!.getBoundingClientRect = () => new DOMRect(x, 100, 10, 10)
  }
  const edge = screen.getByRole("button", { name: "Shelf edge" })
  const pointed = () => say.mock.lastCall![0].label
  // Over the screw hole, in the room around the shelf edge's button.
  fireEvent.click(edge, { detail: 1, clientX: 106, clientY: 104 })
  expect(pointed()).toBe("Screw hole")
  fireEvent.click(edge, { detail: 1, clientX: 121, clientY: 104 })
  expect(pointed()).toBe("Shelf edge")
  // A pointer hides the label it is on, and still counts as that spot.
  fireEvent.click(edge, { detail: 1, clientX: 131, clientY: 104 })
  expect(pointed()).toBe("Cable exit")
  // The name itself, and a key press, mean what they say.
  fireEvent.click(screen.getByText("Shelf edge"), { detail: 1, clientX: 106, clientY: 104 })
  expect(pointed()).toBe("Shelf edge")
  fireEvent.click(edge, { detail: 0 })
  expect(pointed()).toBe("Shelf edge")
  // A name someone already points at can still be chosen, by a double-click or by the next person.
  fireEvent.click(screen.getByRole("button", { name: /Cable exit/ }))
  expect(pointed()).toBe("Cable exit")
})

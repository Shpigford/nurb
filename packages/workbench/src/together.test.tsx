import { render, screen } from "@testing-library/react"
import { fireEvent } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { LookBar, pointedAt, pointers, viewFor, type Look, type Person } from "./together"

const person = (id: number, name: string, point: Person["point"] = null): Person => ({ id, name, owner: id === 0, point, camera: null })
const hole = { run: "r1", at: [1, 2, 3] as [number, number, number], label: "Left screw hole" }

test("a pointer is drawn on its own build and on no other", () => {
  const people = [person(0, "Owner"), person(1, "Sam", hole)]
  expect(pointers(people, "r1", 0).map((a) => a.point)).toEqual([[1, 2, 3]])
  expect(pointers(people, "r2", 0)).toEqual([])
  expect(pointers(people, undefined, 0)).toEqual([])
  expect(pointedAt(people, "r1")).toEqual(new Set(["Left screw hole"]))
  expect(pointedAt(people, "r2")).toEqual(new Set())
})

test("a pointer says who and what, and calls you You", () => {
  const [sam] = pointers([person(1, "Sam", hole)], "r1", 0)
  const { rerender } = render(<>{sam.node}</>)
  expect(screen.getByText("Sam")).toBeInTheDocument()
  expect(screen.getByText("Left screw hole")).toBeInTheDocument()
  rerender(<>{pointers([person(1, "Sam", hole)], "r1", 1)[0].node}</>)
  expect(screen.getByText("You")).toBeInTheDocument()
})

test("a followed view backs off for a narrow stage and stays as it is for a wide one", () => {
  const camera = { position: [0, -100, 0], target: [0, 0, 0] } as NonNullable<Person["camera"]>
  const sam = { ...person(1, "Sam"), camera }
  expect(viewFor(sam, 1.5)).toBe(camera)
  expect(viewFor(sam, 0.4)).toMatchObject({ position: [0, -200, 0] })
  expect(viewFor(undefined, 0.4)).toBeNull()
})

test("following someone who has not turned the part shows it as it opened", () => {
  expect(viewFor(person(1, "Sam"), 0.4)).toBe("home")
})

const look = (people: Person[], link: Look["link"] = "online"): Look => ({ part: "p", url: "https://nurb.app/look#1.a.b", expiresAt: 0, link, most: 4, people })
const bar = (over: Partial<Parameters<typeof LookBar>[0]>) => {
  const did = { onFollow: vi.fn(), onShow: vi.fn(), onClear: vi.fn(), onEnd: vi.fn(), onCopy: vi.fn(async () => {}) }
  render(<LookBar look={look([person(0, "Owner"), person(1, "Sam")])} following={null} showing={false} {...did} {...over} />)
  return did
}

test("the bar follows only when asked, and can always end it", () => {
  const did = bar({})
  fireEvent.click(screen.getByRole("button", { name: "Follow Sam's view" }))
  expect(did.onFollow).toHaveBeenCalledWith(1)
  fireEvent.click(screen.getByRole("button", { name: "End for everyone" }))
  expect(did.onEnd).toHaveBeenCalled()
})

test("with nobody there the bar hands over the link, and offline it says so", () => {
  const did = bar({ look: look([person(0, "Owner")]) })
  fireEvent.click(screen.getByRole("button", { name: "Copy link" }))
  expect(did.onCopy).toHaveBeenCalledWith("https://nurb.app/look#1.a.b")
  expect(screen.queryByRole("button", { name: "Show them a spot" })).toBeNull()
  bar({ look: look([person(0, "Owner")], "waiting") })
  expect(screen.getByRole("status")).toHaveTextContent("No connection. Trying again…")
})

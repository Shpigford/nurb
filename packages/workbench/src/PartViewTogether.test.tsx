import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import type { CameraState, ViewerAnchor } from "@nurb/ui"
import PartView from "./PartView"
import { part, project } from "./fixtures"
import type { Person, Together } from "./together"

const turned: CameraState = { position: [9, 9, 9], target: [0, 0, 0] }

vi.mock("@nurb/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@nurb/ui")>()),
  ViewerIsland: ({ camera, onCamera, onPick, anchors }: {
    camera?: unknown
    onCamera?: (camera: CameraState) => void
    onPick?: ((spot: unknown) => void) | null
    anchors?: ViewerAnchor[]
  }) => (
    <div data-testid="viewer" data-camera={JSON.stringify(camera ?? null)}>
      <button onClick={() => onCamera?.({ position: [9, 9, 9], target: [0, 0, 0] })}>Turn it</button>
      <button onClick={() => onPick?.({ point: [1, 2, 3], normal: [0, 0, 1], from: [1, 2, 90], on: "part" })}>Pick a spot</button>
      {anchors?.map((anchor) => <div key={anchor.key} data-testid={anchor.key}>{anchor.node}</div>)}
    </div>
  ),
}))

const bracket = project("p1", "Bracket", [part("bracket", "/glb/p1/bracket.glb?run=b1")], [])
const { id } = bracket.parts[0]!
const person = (over: Partial<Person>): Person => ({ id: 1, name: "Sam", owner: false, point: null, camera: null, ...over })
const owner = person({ id: 0, name: "Owner", owner: true })
const sharing = (...guests: Person[]): Together => ({
  looks: [{ part: id, url: "https://nurb.app/look#1.a.b", expiresAt: 0, link: "online", most: 4, people: [owner, ...guests] }],
  invite: vi.fn(async () => {}),
  end: vi.fn(),
  point: vi.fn(),
  camera: vi.fn(),
})
const camera = () => JSON.parse(screen.getByTestId("viewer").dataset.camera!)
const follow = () => screen.queryByRole("button", { name: "Follow Sam's view" })

test("following someone lasts until you turn the part, or they leave", () => {
  const theirs: CameraState = { position: [0, -50, 0], target: [0, 0, 0] }
  const { rerender } = render(<PartView project={bracket} partName="bracket" together={sharing(person({ camera: theirs }))} />)
  expect(camera()).not.toEqual(theirs)
  fireEvent.click(follow()!)
  expect(screen.getByRole("button", { name: "Stop following Sam" })).toHaveAttribute("aria-pressed", "true")
  expect(camera()).toMatchObject({ target: [0, 0, 0] })

  fireEvent.click(screen.getByText("Turn it"))
  expect(follow()).toBeInTheDocument()
  expect(camera()).toEqual(turned)

  fireEvent.click(follow()!)
  rerender(<PartView project={bracket} partName="bracket" together={sharing()} />)
  rerender(<PartView project={bracket} partName="bracket" together={sharing(person({ camera: theirs }))} />)
  expect(follow()).toBeInTheDocument()
})

test("the spot you show goes to the others with the build it is on", () => {
  const together = sharing(person({}))
  render(<PartView project={bracket} partName="bracket" together={together} />)
  fireEvent.click(screen.getByRole("button", { name: "Show them a spot" }))
  fireEvent.click(screen.getByText("Pick a spot"))
  expect(together.point).toHaveBeenCalledWith(id, { run: bracket.parts[0]!.build!.id, at: [1, 2, 3], from: [1, 2, 90] })
})

test("a guest's pointer from an earlier build is not drawn", () => {
  const run = bracket.parts[0]!.build!.id
  const at = { at: [1, 2, 3] as [number, number, number], label: null }
  const { rerender } = render(<PartView project={bracket} partName="bracket" together={sharing(person({ point: { run, ...at } }))} />)
  expect(screen.getByTestId("pointer:1")).toHaveTextContent("Sam")
  rerender(<PartView project={bracket} partName="bracket" together={sharing(person({ point: { run: "before", ...at } }))} />)
  expect(screen.queryByTestId("pointer:1")).toBeNull()
})

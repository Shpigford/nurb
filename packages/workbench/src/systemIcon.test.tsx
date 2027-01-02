import { Icon, ProjectCard, type IconName } from "@nurb/ui"
import { render } from "@testing-library/react"
import type { ComponentType } from "react"
import { expect, it } from "vitest"

// By a glob, so this package's type check stays out of the desktop's files.
const load = import.meta.glob<{ default: ComponentType<Record<string, unknown>> }>("../../../desktop/src/HeaderTabs.tsx")["../../../desktop/src/HeaderTabs.tsx"]

const drawn = (name: IconName) => render(<Icon name={name} />).container.querySelector("svg")!.innerHTML
const shows = (within: Element, name: IconName) => [...within.querySelectorAll("svg")].some((svg) => svg.innerHTML === drawn(name))

it("marks a system with its own icon and a project with the folder, on a tab and on a card", async () => {
  const { default: HeaderTabs } = await load()
  const tab = { folder: true, system: false, renamable: false, only: null, thumbnail: null, busy: false, unseen: false }
  const { getByRole } = render(<HeaderTabs tabs={[{ ...tab, key: "t", label: "Tiles", system: true }, { ...tab, key: "l", label: "Lamps" }]} active={null} />)
  const project = { id: "p", name: "Lamps", parts: 2, pictures: [{}] }
  const card = (system?: { says: string; parts: number; printed: number; picture: null }) => render(<ProjectCard project={{ ...project, system }} onOpen={() => {}} />).container
  const system = [getByRole("tab", { name: /Tiles/ }), card({ says: "Drops in.", parts: 2, printed: 0, picture: null })]
  const folder = [getByRole("tab", { name: /Lamps/ }), card()]
  expect(system.map((it) => [shows(it, "system"), shows(it, "folder")])).toEqual([[true, false], [true, false]])
  expect(folder.map((it) => [shows(it, "system"), shows(it, "folder")])).toEqual([[false, true], [false, true]])
})

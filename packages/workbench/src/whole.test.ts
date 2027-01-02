import { expect, it } from "vitest"
import cases from "../../../engine/tests/main_things.json"
import { mainThings } from "./whole"

it.each(cases)("shows $why", ({ parts, project, shown }) => {
  expect(mainThings(parts as unknown as Parameters<typeof mainThings>[0], project).map((part) => part.name)).toEqual(shown)
})

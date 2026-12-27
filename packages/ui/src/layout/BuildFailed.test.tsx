import { afterEach, expect, it } from "vitest"
import { cleanup, render } from "@testing-library/react"
import { StageNotice } from "./BuildFailed"

afterEach(cleanup)

it("says a stage notice in a panel of its own", () => {
  const { container } = render(<StageNotice>Showing rev 4 · rev 5 did not build</StageNotice>)
  const pill = container.firstElementChild as HTMLElement
  expect(pill.className).toContain("panel")
  expect(pill.textContent).toBe("Showing rev 4 · rev 5 did not build")
})

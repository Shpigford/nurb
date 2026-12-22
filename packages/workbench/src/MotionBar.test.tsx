import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"
import type { MotionTrack } from "@nurb/ui"
import { MotionControls, usePlayback } from "./MotionBar"

const flap: MotionTrack = {
  name: "flap", pieces: [0], at: 0, origin: [1, 2, 3], axis: [1, 0, 0],
  positions: [-2, 0, 2, 3, 3.0625], states: ["overlap", "contact", "near", "clear", "overlap"],
}

function Preview({ run, ready = true, on }: { run: string; ready?: boolean; on?: boolean }) {
  const playback = usePlayback(run, ready ? [flap] : undefined, on)
  return playback ? <MotionControls key={run} playback={playback} /> : null
}

it("jumps in either direction, snaps to a checked pose and forgets it on rebuild", async () => {
  const user = userEvent.setup()
  const view = render(<Preview run="a" />)
  const position = () => screen.getByRole<HTMLInputElement>("textbox").value
  expect(screen.getByRole("status").textContent).toContain("rest here")
  await user.pointer([{ keys: "[TouchA]", target: screen.getByRole("button", { name: /Jam at 3/ }) }])
  expect(position()).toBe("3.0625")
  expect(screen.getByRole("status").textContent).toContain("Jams at 3.0625°")
  expect(screen.queryByRole("button", { name: /Jam at 3/ })).toBeNull()
  expect(screen.getByRole("slider")).toHaveFocus()
  await user.click(screen.getByRole("button", { name: /Jam at -2/ }))
  expect(position()).toBe("-2")
  await user.clear(screen.getByRole("textbox"))
  await user.type(screen.getByRole("textbox"), "1.9{Enter}")
  expect(position()).toBe("2")
  expect(screen.getByRole("status").textContent).toContain("May rub")
  view.rerender(<Preview run="b" />)
  expect(position()).toBe("0")
  await user.click(screen.getByRole("button", { name: /Jam at -2/ }))
  view.rerender(<Preview run="b" ready={false} />)
  expect(screen.queryByRole("slider")).toBeNull()
  view.rerender(<Preview run="b" />)
  expect(position()).toBe("0")
  // So does putting the tool away.
  await user.click(screen.getByRole("button", { name: /Jam at -2/ }))
  view.rerender(<Preview run="b" on={false} />)
  view.rerender(<Preview run="b" />)
  expect(position()).toBe("0")
})

it("counts a slide in millimetres, and says how the clear ones were checked", async () => {
  const user = userEvent.setup()
  const slide: MotionTrack = {
    name: "drawer", at: 0, pieces: [0], positions: [0, 1], states: ["clear", "touch"],
    matrices: [[[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0]]],
  }
  function Drawer() {
    const playback = usePlayback("a", [slide])
    return playback ? <MotionControls playback={playback} /> : null
  }
  render(<Drawer />)
  expect(screen.getByRole("status").title).toContain("Checked at 2 positions")
  await user.type(screen.getByRole("textbox", { name: /millimetres/ }), "1{Enter}")
  expect(screen.getByRole("slider", { name: "Drawer preview" })).toHaveAttribute("aria-valuetext", "1 mm")
  expect(screen.getByRole("status").title).toBe("")
})

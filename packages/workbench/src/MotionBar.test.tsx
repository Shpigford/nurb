import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"
import type { MotionTrack } from "@nurb/ui"
import { MotionBar, usePlayback } from "./MotionBar"

const flap: MotionTrack = {
  name: "flap", pieces: [0], at: 0, origin: [1, 2, 3], axis: [1, 0, 0],
  positions: [-2, 0, 2, 3, 3.0625], states: ["overlap", "contact", "near", "clear", "overlap"],
}

function Preview({ run, ready = true }: { run: string; ready?: boolean }) {
  const playback = usePlayback(run, ready ? [flap] : undefined)
  return playback ? <MotionBar key={run} playback={playback} /> : null
}

it("jumps in either direction, snaps to a checked pose and forgets it on rebuild", async () => {
  const user = userEvent.setup()
  const view = render(<Preview run="a" />)
  const position = () => screen.getByRole<HTMLInputElement>("textbox").value
  expect(screen.getByRole("status").textContent).toContain("contact")
  await user.pointer([{ keys: "[TouchA]", target: screen.getByRole("button", { name: /First overlap · 3/ }) }])
  expect(position()).toBe("3.0625")
  expect(screen.getByRole("status").textContent).toContain("Jams at 3.0625°")
  expect(screen.queryByRole("button", { name: /First overlap · 3/ })).toBeNull()
  expect(screen.getByRole("slider")).toHaveFocus()
  await user.click(screen.getByRole("button", { name: /First overlap · -2/ }))
  expect(position()).toBe("-2")
  await user.clear(screen.getByRole("textbox"))
  await user.type(screen.getByRole("textbox"), "1.9{Enter}")
  expect(position()).toBe("2")
  expect(screen.getByRole("status").textContent).toContain("May rub")
  view.rerender(<Preview run="b" />)
  expect(position()).toBe("0")
  await user.click(screen.getByRole("button", { name: /First overlap · -2/ }))
  view.rerender(<Preview run="b" ready={false} />)
  expect(screen.queryByRole("slider")).toBeNull()
  view.rerender(<Preview run="b" />)
  expect(position()).toBe("0")
})

it("keeps slide guidance until a piece is dragged and explains how to resume after pulling apart", async () => {
  const user = userEvent.setup()
  const slide: MotionTrack = {
    name: "drawer", at: 0, pieces: [0], positions: [0, 1], states: ["clear", "touch"],
    matrices: [[[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0]]],
  }
  function Drawer() {
    const [apart, setApart] = useState(0)
    const playback = usePlayback("a", apart ? undefined : [slide])
    return <>
      <MotionBar playback={playback} apart={apart} setApart={setApart} />
      <button onClick={() => playback?.seek(slide, 0, true)}>Drag piece</button>
    </>
  }
  render(<Drawer />)
  expect(screen.getByText(/Checked at 2 positions/)).toBeVisible()
  await user.type(screen.getByRole("textbox", { name: /millimetres/ }), "1{Enter}")
  expect(screen.getByRole("slider", { name: "Drawer preview" })).toHaveAttribute("aria-valuetext", "1 mm")
  expect(screen.getByText("Drag along the slide")).toBeVisible()
  expect(screen.queryByText(/Checked at/)).toBeNull()
  await user.click(screen.getByText("Drag piece"))
  expect(screen.queryByText("Drag along the slide")).toBeNull()
  fireEvent.change(screen.getByRole("slider", { name: "Pull apart" }), { target: { value: "0.5" } })
  expect(screen.queryByRole("textbox")).toBeNull()
  await user.click(screen.getByRole("button", { name: "Reassemble" }))
  expect(screen.getByRole("button", { name: "Back to 0 mm" })).toBeDisabled()
})

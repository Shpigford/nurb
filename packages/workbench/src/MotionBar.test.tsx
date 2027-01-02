import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"
import type { MotionTrack } from "@nurb/ui"
import { MotionControls, RunGoal, usePlayback } from "./MotionBar"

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

it("counts a slide in millimeters, and says how the clear ones were checked", async () => {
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
  await user.type(screen.getByRole("textbox", { name: /millimeters/ }), "1{Enter}")
  expect(screen.getByRole("slider", { name: "Drawer preview" })).toHaveAttribute("aria-valuetext", "1 mm")
  expect(screen.getByRole("status").title).toBe("")
})

it("says how many runs worked and failed, and only names them where a design is just better than another", async () => {
  const user = userEvent.setup()
  const run = (which: string, count?: number): MotionTrack => ({
    name: "lands", at: 0, pieces: [], matrices: [], positions: [0, 1], states: ["clear", "clear"],
    run: { job: "lands", goal: "The marble has to land in the cup.", which, count, things: [], rows: new Float32Array() },
  })
  function Runs({ tracks }: { tracks: MotionTrack[] }) {
    const playback = usePlayback("a", tracks)
    return <><RunGoal playback={playback} />{playback ? <MotionControls playback={playback} /> : null}</>
  }
  const names = () => screen.getAllByRole("radio").map((one) => one.textContent || one.getAttribute("aria-label"))
  const view = render(<Runs tracks={[run("worked", 197), run("failed", 3)]} />)
  expect(names()).toEqual(["197 worked", "3 failed"])
  await user.click(screen.getByRole("radio", { name: "3 failed" }))
  expect(screen.getByRole("radio", { name: "3 failed" })).toBeChecked()
  view.unmount()
  const handful = run("failed", 12)
  handful.run!.average = "5.8 of 10 screws"
  const all = render(<Runs tracks={[handful]} />)
  expect(screen.getByText("All 12 failed")).toBeVisible()
  expect(screen.getByText("5.8 of 10 screws get there on average")).toBeVisible()
  all.unmount()
  render(<Runs tracks={[run("chosen"), run("first")]} />)
  expect(names()).toEqual(["First", "Chosen"])
  expect(screen.getByRole("radio", { name: "Chosen" })).toBeChecked()
})

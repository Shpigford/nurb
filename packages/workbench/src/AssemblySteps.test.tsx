import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import AssemblySteps from "./AssemblySteps"

afterEach(() => vi.unstubAllGlobals())

const step = (n: number) => ({ heading: String(n), text: `Step ${n}`, pictures: [{ url: `/s/${n}/0.png`, label: "" }], hardware: [] })

it("has the next steps drawn while this one is read, one at a time, and says when a picture is still coming", async () => {
  const asked: { src: string; done: () => void }[] = []
  class Ahead {
    onload = () => {}
    onerror = () => {}
    set src(src: string) {
      asked.push({ src: src.replace(/\?.*/, "").replace(/^https?:\/\/[^/]+/, ""), done: () => this.onload() })
    }
  }
  vi.stubGlobal("Image", Ahead)
  const steps = [1, 2, 3, 4, 5].map(step)
  const at = (n: number) => <AssemblySteps steps={steps} at={n} onStep={() => {}} onClose={() => {}} onDownload={async () => {}} />
  const { rerender, container } = render(at(0))
  const finish = () => act(async () => asked.at(-1)!.done())
  expect(asked.map((a) => a.src)).toEqual(["/s/1/0.png"])
  await finish()
  await finish()
  await finish()
  expect(asked.map((a) => a.src)).toEqual(["/s/1/0.png", "/s/2/0.png", "/s/3/0.png"])
  // Going on starts from there, and nothing carries on for the step that was left.
  rerender(at(3))
  expect(asked.at(-1)!.src).toBe("/s/4/0.png")

  expect(container.querySelector(".animate-spin, [class*=animate-spin]")).not.toBeNull()
  fireEvent.load(screen.getByAltText("Step 4"))
  expect(container.querySelector("[class*=animate-spin]")).toBeNull()
})

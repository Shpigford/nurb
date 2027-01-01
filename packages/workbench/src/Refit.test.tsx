import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import Refit from "./Refit"
import type { Part, Refit as Said } from "./api"

const part = (id: string, title: string) => ({ id, name: id, title, build: null }) as unknown as Part
const parts = [part("rail", "Long rail"), part("hook", "Hook"), part("shelf", "Shelf"), part("bin", "Bin")]
const said = (more: Partial<Said>): Said => ({ id: "m", closed: false, public: [], version: null, parts: [], ...more })

it("says what to print again, what can stay and what nurb doesn't know", async () => {
  const onPrint = vi.fn(async () => {}), onSay = vi.fn(async () => {})
  render(<Refit parts={parts} onPrint={onPrint} onSay={onSay} onOpen={() => {}} refit={said({ version: 2, public: ["rail"], parts: [
    { id: "rail", verdict: "again", says: "1.9 mm too short" }, { id: "hook", verdict: "still" }, { id: "shelf", verdict: "unknown", says: "You saved a print file of it." }, { id: "bin", verdict: "not_yet" }] })} />)
  expect(screen.getByRole("heading", { name: "Print this one again" })).toBeInTheDocument()
  expect(screen.getByText("1.9 mm too short")).toBeInTheDocument()
  expect(screen.getByRole("heading", { name: "This one still fits" })).toBeInTheDocument()
  expect(screen.getByText("Made with the old fit. Keep using it.")).toBeInTheDocument()
  expect(screen.getByText(/Long rail is on nurb.app with the old fit. This is version 2/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "I printed Shelf before the change" }))
  expect(onSay).toHaveBeenCalledWith({ printed: ["shelf"] })
  await userEvent.click(screen.getByRole("button", { name: "I have printed it" }))
  await userEvent.click(screen.getByRole("button", { name: "I printed it: Bin" }))
  expect(onSay).toHaveBeenLastCalledWith({ printed: ["bin"] })
  await userEvent.click(screen.getByRole("button", { name: "Print it" }))
  expect(onPrint).toHaveBeenCalledWith(["rail"])
})

it("asks for the prints when nurb knows of none, and says when something goes wrong", async () => {
  render(<Refit parts={parts} onSay={async () => { throw new Error("nurb is busy.") }} onOpen={() => {}} refit={said({ parts: [{ id: "hook", verdict: "not_yet" }] })} />)
  expect(screen.getByRole("heading", { name: "Have you printed any of these?" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "I printed it: Hook" }))
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("nurb is busy."))
})

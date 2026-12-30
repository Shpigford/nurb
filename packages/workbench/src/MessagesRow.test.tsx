import { render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import type { Circuit } from "./api"
import MessagesRow from "./MessagesRow"

const freezer: Circuit = { devices: [], joins: [], programs: [], messages: ["The freezer is getting warm."] }

it("shows the exact sentences, and nothing for a design that sends none", () => {
  const { container, rerender } = render(<MessagesRow circuit={{ ...freezer, messages: undefined }} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<MessagesRow circuit={freezer} />)
  expect(screen.getByText("“The freezer is getting warm.”")).toBeInTheDocument()
  expect(screen.getByText("Also when your computer is off.")).toBeInTheDocument()
  expect(screen.queryByRole("button")).toBeNull()
  const onCode = vi.fn()
  rerender(<MessagesRow circuit={freezer} onCode={onCode} />)
  screen.getByRole("button", { name: "Put the code on the board" }).click()
  expect(onCode).toHaveBeenCalledOnce()
})

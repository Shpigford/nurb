import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import AssistantMarkdown from "./AssistantMarkdown"
import { MessageLinks } from "./MessageLink"

describe("AssistantMarkdown", () => {
  it("never emits remote image resources", () => {
    const { container } = render(
      <AssistantMarkdown content={"**Safe text**\n\n![tracker](https://tracker.test/pixel.gif)\n\n1. List still renders"} />
    )
    const html = container.innerHTML

    expect(html).not.toMatch(/<img|preload|tracker\.test/)
    expect(html).toMatch(/<strong[^>]*>Safe text<\/strong>/)
    expect(html).toMatch(/<ol/)
  })

  // react-markdown puts the fence's language on the code element; the package
  // styling has to merge with it rather than replace it.
  it("keeps both the package class and react-markdown's language class", () => {
    const { container } = render(<AssistantMarkdown content={"```js\nconst a = 1\n```"} />)
    const code = container.querySelector("code")

    expect(code).not.toBeNull()
    expect(code).toHaveClass("bg-raised")
    expect(code).toHaveClass("language-js")
  })

  it("marks the streaming variant so the caret can ride the last node", () => {
    const { container } = render(<AssistantMarkdown content="Thinking" streaming />)
    expect(container.firstElementChild).toHaveClass("md-streaming")
  })

  // A reply's size comparison is a GFM table; without the plugin it shows as pipes.
  it("renders a table instead of its pipes", () => {
    const { container } = render(
      <AssistantMarkdown content={"| Part | Before | Now |\n| --- | --- | --- |\n| Base | 6 mm | 12 mm |"} />
    )
    expect(container.querySelectorAll("th")).toHaveLength(3)
    expect(container.querySelector("td")).toHaveTextContent("Base")
    expect(container.textContent).not.toContain("|")
  })

  it("leads from the number of a message to it, and only when this chat has that message", () => {
    const go = vi.fn()
    render(
      <MessageLinks.Provider value={(n) => (n === 4 ? () => go(n) : undefined)}>
        <AssistantMarkdown content={"I went back to **message 4**, not message 9 or `message 4`."} />
      </MessageLinks.Provider>
    )
    expect(screen.getAllByRole("button")).toHaveLength(1)
    fireEvent.click(screen.getByRole("button", { name: "message 4" }))
    expect(go).toHaveBeenCalledWith(4)
  })
})

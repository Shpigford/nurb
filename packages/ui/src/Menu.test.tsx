import { describe, it, expect, afterEach, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import Menu, { useContextMenu, type MenuItem } from "./Menu"

afterEach(cleanup)

describe("Menu", () => {
  it("opens on the trigger and selects an item", () => {
    const seen: string[] = []
    render(<Menu label="More" items={[{ label: "Rename", onSelect: () => seen.push("rename") }]} />)
    const trigger = screen.getByRole("button", { name: "More" })
    expect(screen.queryByRole("menu")).toBeNull()
    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }))
    expect(seen).toEqual(["rename"])
    expect(screen.queryByRole("menu")).toBeNull()
  })

  it("closes on Escape", () => {
    render(<Menu label="More" items={[{ label: "Delete", onSelect: () => {}, tone: "danger" }]} />)
    fireEvent.click(screen.getByRole("button", { name: "More" }))
    expect(screen.getByRole("menu")).toBeTruthy()
    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("menu")).toBeNull()
  })

  it("closes when Escape comes from the focused trigger", () => {
    render(<Menu label="View" items={[{ label: "Grid", onSelect: vi.fn() }]} />)
    const trigger = screen.getByRole("button", { name: "View" })
    trigger.focus()
    fireEvent.click(trigger)
    expect(screen.getByRole("menu")).toBeInTheDocument()
    fireEvent.keyDown(trigger, { key: "Escape" })
    expect(screen.queryByRole("menu")).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it("filters a long list by name and takes the first match on Enter", () => {
    const pick = vi.fn()
    render(
      <Menu
        label="Parts"
        filter="Find a part"
        items={["bin", "hook", "hinge"].map((name) => ({ label: name, checked: name === "bin", onSelect: () => pick(name) }))}
      />
    )
    fireEvent.click(screen.getByRole("button", { name: "Parts" }))
    const find = screen.getByRole("textbox", { name: "Find a part" })
    fireEvent.change(find, { target: { value: "h" } })
    expect(screen.queryByRole("menuitemradio", { name: "bin" })).toBeNull()
    expect(screen.getAllByRole("menuitemradio")).toHaveLength(2)
    fireEvent.change(find, { target: { value: "zzz" } })
    expect(screen.getByText("Nothing matches")).toBeTruthy()
    fireEvent.change(find, { target: { value: "hin" } })
    fireEvent.keyDown(find, { key: "Enter" })
    expect(pick).toHaveBeenCalledWith("hinge")
  })

  it("takes nothing on Enter in a find field nobody typed in, and never a row that is off", () => {
    const pick = vi.fn()
    const items = [{ label: "New conversation", disabled: true }, { label: "Newer model" }].map((item) => ({ ...item, onSelect: () => pick(item.label) }))
    render(<Menu label="Model" filter="Find a model" items={items} />)
    fireEvent.click(screen.getByRole("button", { name: "Model" }))
    const find = screen.getByRole("textbox", { name: "Find a model" })
    fireEvent.keyDown(find, { key: "Enter" })
    expect(pick).not.toHaveBeenCalled()
    expect(screen.getByRole("menu")).toBeInTheDocument()
    fireEvent.change(find, { target: { value: "new" } })
    fireEvent.keyDown(find, { key: "Enter" })
    expect(pick).toHaveBeenCalledExactlyOnceWith("Newer model")
  })

  it("keeps the Escape that closes it from the page under it", () => {
    render(<Menu label="View" items={[{ label: "Grid", onSelect: vi.fn() }]} />)
    fireEvent.click(screen.getByRole("button", { name: "View" }))
    // fireEvent says false when the event was prevented, which is what the stage looks at.
    expect(fireEvent.keyDown(document.body, { key: "Escape" })).toBe(false)
    expect(screen.queryByRole("menu")).toBeNull()
    expect(fireEvent.keyDown(document.body, { key: "Escape" })).toBe(true)
  })

  it("leads Tab from the trigger into the menu, and out of it again", () => {
    render(<Menu label="View" items={["Grid", "Labels"].map((label) => ({ label, onSelect: vi.fn() }))} />)
    const trigger = screen.getByRole("button", { name: "View" })
    trigger.focus()
    fireEvent.click(trigger)
    fireEvent.keyDown(trigger, { key: "Tab" })
    const [grid, labels] = screen.getAllByRole("menuitem")
    expect(grid).toHaveFocus()
    fireEvent.keyDown(grid, { key: "Tab", shiftKey: true })
    expect(trigger).toHaveFocus()
    expect(screen.getByRole("menu")).toBeInTheDocument()
    labels.focus()
    fireEvent.keyDown(labels, { key: "Tab" })
    expect(trigger).toHaveFocus()
    expect(screen.queryByRole("menu")).toBeNull()
  })

  it("keeps a wide menu inside the window beside a trigger near its edge", () => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(160, 91, 150, 22))
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(360)
    render(<Menu label="Model" items={[{ label: "Sol", onSelect: vi.fn() }]} />)
    fireEvent.click(screen.getByRole("button", { name: "Model" }))
    expect(screen.getByRole("menu").style.right).toBe(`${window.innerWidth - 8 - 360}px`)
    rect.mockRestore()
    width.mockRestore()
  })

  it("leaves the page once it has closed, so nothing invisible catches clicks", async () => {
    render(<Menu label="More" items={[{ label: "Rename", onSelect: () => {} }]} />)
    fireEvent.click(screen.getByRole("button", { name: "More" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }))
    await waitFor(() => expect(screen.queryByText("Rename")).toBeNull())
  })

  it("opens the same rows on a right-click, and leaves the native menu alone with nothing to offer", () => {
    const seen: string[] = []
    function Row({ items }: { items?: MenuItem[] }) {
      const context = useContextMenu()
      return (
        <div data-testid="row" onContextMenu={(e) => context.open(e, items)}>
          {context.menu}
        </div>
      )
    }
    const { rerender } = render(<Row items={[{ label: "Rename", onSelect: () => seen.push("rename") }]} />)
    expect(fireEvent.contextMenu(screen.getByTestId("row"))).toBe(false)
    fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }))
    expect(seen).toEqual(["rename"])
    expect(screen.queryByRole("menu")).toBeNull()

    fireEvent.contextMenu(screen.getByTestId("row"))
    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("menu")).toBeNull()

    rerender(<Row />)
    expect(fireEvent.contextMenu(screen.getByTestId("row"))).toBe(true)
    expect(screen.queryByRole("menu")).toBeNull()
  })
})

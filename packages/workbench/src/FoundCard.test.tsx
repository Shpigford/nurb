import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import type { FoundAsk } from "@nurb/ui"
import FoundCard, { askedFound, SettledFound } from "./FoundCard"

const calipers = (name: string) => ({
  name, about: "150 mm", link: "https://maker.example/a", from: "maker" as const, photo: null,
  sizes: [
    { name: "slider", label: "Slider, across", mm: [34], note: "From the maker's drawing", link: "https://maker.example/b", open: false },
    { name: "display", label: "Thickness", mm: [14, 16], note: "Shops disagree, so please measure it", link: "https://shop.example", open: true },
  ],
})
const ask: FoundAsk = { state: "open", picked: 0, products: [calipers("Digital calipers"), calipers("Long calipers")] }

it("answers with the product on the card, also after another one was picked", async () => {
  const onAnswer = vi.fn(() => Promise.reject(new Error("The engine is not there.")))
  render(<FoundCard ask={{ ...ask, id: "m" }} onAnswer={onAnswer} />)
  expect(screen.getByText("14 or 16 mm")).toBeTruthy()
  expect(screen.getByRole("link", { name: "From the maker's drawing" }).getAttribute("href")).toBe("https://maker.example/b")
  fireEvent.click(screen.getByRole("button", { name: /Long calipers/ }))
  fireEvent.click(screen.getByRole("button", { name: "Yes, that’s it" }))
  expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ id: "m" }), { product: 1 })
  await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("The engine is not there."))
})

it("takes what is different, in the person's words", () => {
  const onAnswer = vi.fn(() => Promise.resolve())
  render(<FoundCard ask={{ ...ask, id: "m" }} onAnswer={onAnswer} />)
  fireEvent.click(screen.getByRole("button", { name: "Something’s different" }))
  fireEvent.change(screen.getByRole("textbox"), { target: { value: " Mine is the 200 mm one " } })
  fireEvent.click(screen.getByRole("button", { name: "Send" }))
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), { different: "Mine is the 200 mm one" })
})

it("folds once it is answered, with the sizes one click away", () => {
  expect(askedFound([{ id: "m", payload: { ...ask, state: "yes", type: "found" } as never }])).toBeNull()
  render(<SettledFound ask={{ ...ask, state: "yes" }} />)
  expect(screen.queryByText("Slider, across")).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: /Digital calipers/ }))
  expect(screen.getByText("Slider, across")).toBeTruthy()
})

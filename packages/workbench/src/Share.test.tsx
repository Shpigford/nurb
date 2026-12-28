import { useRef } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ShareMenu } from "./Share"

const share = { url: "https://nurb.app/s/SckGVebnAF", shared_at: "2026-11-17T00:00:00Z", current: true }

const manifest = {
  digest: "reviewed", engine: "abc12345", helpers: ["sizes"], files: [], measurements: [],
  inputs: [{ name: "width", kind: "float", value: 30 }], preview: true,
}

function answering(body: unknown, status = 200, review = manifest) {
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => new Response(JSON.stringify(
    url.endsWith("/review") && !JSON.parse(String(init.body)).preview ? review : body
  ), { status }))
  vi.stubGlobal("fetch", fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe("ShareMenu", () => {
  it("has the 3D model of a design with nothing to print, and of no other", async () => {
    const onModel = vi.fn(async () => {})
    const { rerender } = render(<ShareMenu partId="p1" share={null} values={{}} onModel={onModel} />)
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    await userEvent.click(screen.getByRole("button", { name: "Download STEP" }))
    expect(onModel).toHaveBeenCalled()
    rerender(<ShareMenu partId="p1" share={null} values={{}} />)
    expect(screen.queryByRole("button", { name: "Download STEP" })).toBeNull()
  })

  it("has no button of its own when it hangs from another one, and gives the focus back to that", async () => {
    answering({ share })
    const onShown = vi.fn()
    const At = ({ shown }: { shown: boolean }) => {
      const from = useRef<HTMLDivElement>(null)
      return <><div ref={from}><button>Publish…</button></div><ShareMenu from={from} shown={shown} onShown={onShown} partId="p1" share={null} values={{}} /></>
    }
    const { rerender } = render(<At shown={false} />)
    expect(screen.queryByRole("button", { name: "Share" })).toBeNull()
    rerender(<At shown />)
    expect(await screen.findByRole("button", { name: "Create link" })).toBeTruthy()
    await userEvent.keyboard("{Escape}")
    expect(onShown).toHaveBeenLastCalledWith(false)
    expect(document.activeElement?.textContent).toBe("Publish…")
  })

  it("makes a link at the values on the sliders", async () => {
    const fetchMock = answering({ share })
    render(<ShareMenu partId="p1" share={null} values={{ width: 30 }} />)
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    expect(await screen.findByText("sizes")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Create link" }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toMatch(/\/api\/parts\/p1\/share$/)
    expect(JSON.parse(String(init.body))).toEqual({ values: { width: 30 }, digest: "reviewed" })
  })

  it("tests an unseen size separately from publication and clears old results", async () => {
    const fetchMock = answering({ size: [73.2, 16, 4] })
    render(<ShareMenu partId="p1" share={null} values={{}} />)
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    const field = await screen.findByRole("spinbutton")
    await userEvent.clear(field)
    await userEvent.type(field, "73.2")
    await userEvent.click(screen.getByRole("button", { name: "Preview size" }))
    expect(await screen.findByText("73.2 × 16 × 4 mm")).toBeTruthy()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url.endsWith("/share/review")).toBe(true)
    expect(JSON.parse(String(init.body))).toEqual({ digest: "reviewed", values: {}, preview: { width: 73.2 } })
    await userEvent.clear(field)
    expect(screen.queryByText("73.2 × 16 × 4 mm")).toBeNull()
  })

  it("keeps the static snapshot available when a required asset cannot be shared", async () => {
    const fixed = { ...manifest, digest: "fixed-copy", fixed: "Cannot include alternate.stl.", preview: false }
    const fetchMock = answering({ share }, 200, fixed)
    render(<ShareMenu partId="p1" share={null} values={{}} />)
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    expect(await screen.findByText(/Cannot include alternate.stl/)).toBeTruthy()
    expect(screen.queryByRole("spinbutton")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Share fixed size" }))
    expect(JSON.parse(String(fetchMock.mock.calls[1][1].body))).toEqual({ values: {}, digest: "fixed-copy" })
  })

  it("discards an old preview after the part rebuilds", async () => {
    answering({ size: [51, 16, 4] })
    const { rerender } = render(<ShareMenu partId="p1" buildId="first" share={null} values={{}} />)
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    const field = await screen.findByRole("spinbutton")
    await userEvent.clear(field)
    await userEvent.type(field, "51")
    await userEvent.click(screen.getByRole("button", { name: "Preview size" }))
    expect(await screen.findByText("51 × 16 × 4 mm")).toBeTruthy()
    rerender(<ShareMenu partId="p1" buildId="second" share={null} values={{}} />)
    await screen.findByRole("spinbutton")
    expect(screen.queryByText("51 × 16 × 4 mm")).toBeNull()
  })

  it("copies the link through the host when it has one", async () => {
    const copy = vi.fn(async () => {})
    render(<ShareMenu partId="p1" share={share} values={{}} onCopy={copy} />)
    await userEvent.click(screen.getByRole("button", { name: "Shared" }))
    expect(screen.getByRole("textbox", { name: "Link to this part" })).toHaveProperty("value", share.url)
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }))
    expect(copy).toHaveBeenCalledWith(share.url)
    expect(await screen.findByRole("button", { name: "Copied" })).toBeTruthy()
  })

  it("keeps the live size separate from the proposed update", async () => {
    const snapshot = { fixed: false, size_mm: [40, 16, 4], helpers: 1, measurements: 2, files: 0 }
    const fetchMock = answering({ share })
    const copy = vi.fn(async () => {})
    render(<ShareMenu partId="p1" share={{ ...share, current: false, snapshot }} values={{ width: 30 }} onCopy={copy} />)
    await userEvent.click(screen.getByRole("button", { name: "Shared" }))
    expect(screen.getByText("Changed since you shared it.")).toBeTruthy()
    const proposed = await screen.findByText("width 30")
    const live = screen.getByText("Published at 40 × 16 × 4 mm")
    expect(screen.getByText("Source included · 1 helper · 2 measurements")).toBeTruthy()
    expect(proposed.closest("section")).toBe(screen.getByText("After you update").closest("section"))
    expect(live.closest("section")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }))
    expect(copy).toHaveBeenCalledWith(share.url)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole("button", { name: "Update link" }))
    expect(JSON.parse(String(fetchMock.mock.calls[1][1].body))).toEqual({ values: { width: 30 }, digest: manifest.digest })
  })

  it("shows what is live without reviewing today's part again", async () => {
    const snapshot = { fixed: true, size_mm: [20, 10, 3], helpers: 0, measurements: 0, files: 1 }
    const fetchMock = answering({})
    render(<ShareMenu partId="p1" share={{ ...share, snapshot }} values={{}} />)
    await userEvent.click(screen.getByRole("button", { name: "Shared" }))
    expect(screen.getByText("Fixed-size copy")).toBeTruthy()
    expect(screen.getByText("Published at 20 × 10 × 3 mm")).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("asks before taking the link down, and says why it could not", async () => {
    const fetchMock = answering({ error: "could not reach nurb.app. Check the internet connection and try again." }, 502)
    render(<ShareMenu partId="p1" share={share} values={{}} />)
    await userEvent.click(screen.getByRole("button", { name: "Shared" }))
    await userEvent.click(screen.getByRole("button", { name: "Stop sharing" }))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByText("Turn the link off?")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Stop sharing" }))
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(init.method).toBe("DELETE")
    expect(await screen.findByText(/could not reach nurb.app/)).toBeTruthy()
  })
})

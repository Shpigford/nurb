import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { SaveVideoDialog, VideoProgress, whatHelps } from "./SaveVideo"
import { saveVideo, stopVideo, useVideoWork, type Film } from "./savedVideo"

type Wish = { size?: number; signal: AbortSignal; progress: (done: number) => void }
let wishes: { wish: Wish; done: (blob: Blob) => void }[]
vi.mock("@nurb/ui", async (original) => ({
  ...(await original<object>()),
  videoOf: () => new Promise(() => {}),
  makeVideo: (_: unknown, __: unknown, ___: unknown, wish: Wish) => new Promise((done, stop) => {
    wishes.push({ wish, done })
    wish.signal.addEventListener("abort", () => stop(wish.signal.reason))
  }),
}))
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true }

const film = [{}, new ArrayBuffer(0), []] as unknown as Film
const ask = { of: "p1", title: "Hall/bench", shape: "square" as const, made: true }
function Sidebar(props: Partial<Parameters<typeof VideoProgress>[0]>) {
  const work = useVideoWork()
  return work ? <VideoProgress work={work} {...props} /> : <p>nothing</p>
}
beforeEach(() => {
  wishes = []
  const kept = new Map<string, string>()
  vi.stubGlobal("localStorage", { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) })
})
afterEach(() => {
  act(stopVideo)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it("keeps the shape for the next time", () => {
  const onSave = vi.fn()
  const { unmount } = render(<SaveVideoDialog title="Bench" film={null} onSave={onSave} onClose={() => {}} />)
  fireEvent.click(screen.getByRole("radio", { name: /Wide/ }))
  fireEvent.click(screen.getByRole("checkbox"))
  fireEvent.click(screen.getByRole("button", { name: "Save video" }))
  expect(onSave).toHaveBeenCalledWith({ title: "Bench", shape: "wide", made: false })
  unmount()
  render(<SaveVideoDialog title="Bench" film={null} onSave={onSave} onClose={() => {}} />)
  expect(screen.getByRole("radio", { name: /Wide/ })).toBeChecked()
  expect(screen.getByRole("checkbox")).not.toBeChecked()
})

it("shows how far it is, saves it under a name that works everywhere, and says where it is", async () => {
  const keep = vi.fn(async () => "/Users/me/Downloads/a.mp4")
  const onShow = vi.fn()
  render(<Sidebar onShow={onShow} />)
  act(() => saveVideo(ask, async () => film, keep))
  await waitFor(() => expect(wishes).toHaveLength(1))
  act(() => wishes[0].wish.progress(0.4))
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40")
  await act(async () => wishes[0].done(new Blob(["x"])))
  expect(keep).toHaveBeenCalledWith("Hall bench, square.mp4", expect.any(Blob))
  fireEvent.click(await screen.findByRole("button", { name: /^Show/ }))
  expect(onShow).toHaveBeenCalledWith("/Users/me/Downloads/a.mp4")
  expect(screen.queryByRole("button", { name: "Share…" })).toBeNull()
})

it("stops at once and keeps nothing", async () => {
  const keep = vi.fn()
  render(<Sidebar />)
  act(() => saveVideo(ask, async () => film, keep))
  await waitFor(() => expect(wishes).toHaveLength(1))
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
  expect(wishes[0].wish.signal.aborted).toBe(true)
  expect(await screen.findByText("nothing")).toBeInTheDocument()
  expect(keep).not.toHaveBeenCalled()
})

it("offers a smaller one where it takes long, and only there", async () => {
  let now = 0
  vi.spyOn(performance, "now").mockImplementation(() => now)
  render(<Sidebar />)
  act(() => saveVideo(ask, async () => film, async () => {}))
  await waitFor(() => expect(wishes).toHaveLength(1))
  now = 10_000
  act(() => wishes[0].wish.progress(0.2))
  expect(screen.queryByRole("button", { name: /smaller/ })).toBeNull()
  now = 40_000
  act(() => wishes[0].wish.progress(0.21))
  fireEvent.click(screen.getByRole("button", { name: /smaller/ }))
  await waitFor(() => expect(wishes).toHaveLength(2))
  expect(wishes[1].wish.size).toBe(720)
  now = 200_000
  act(() => wishes[1].wish.progress(0.21))
  expect(screen.queryByRole("button", { name: /smaller/ })).toBeNull()
})

it("says what to install where it can't work", () => {
  expect(whatHelps("X11; Linux x86_64", true)).toMatch(/gstreamer1\.0-plugins-bad/)
  expect(whatHelps("X11; Linux x86_64", true, true)).toMatch(/AppImage.*\.deb/)
  expect(whatHelps("Windows NT 10.0", true)).toMatch(/WebView2/)
  expect(whatHelps("X11; Linux x86_64", false)).toMatch(/browser/)
})

it("doesn't blame the computer when only keeping the file fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  render(<Sidebar />)
  // The desktop's own words come as a plain text, not as an Error.
  act(() => saveVideo(ask, async () => film, async () => { throw "no such folder" }))
  await waitFor(() => expect(wishes).toHaveLength(1))
  await act(async () => wishes[0].done(new Blob(["x"])))
  await screen.findByText("The video is made, but nurb couldn’t save it to your Downloads folder.")
})

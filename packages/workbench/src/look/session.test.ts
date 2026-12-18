import { webcrypto } from "node:crypto"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

vi.mock("./channel", () => ({
  hex: () => "aa",
  joinToken: async () => "token",
  // The words without the locks: what a frame says is what it is.
  call: async () => ({
    first: new Uint8Array([1]),
    second: async () => ({
      seal: async (said: unknown) => JSON.stringify(said),
      open: async (frame: Uint8Array) => (frame[0] === 2 ? { piece: frame.slice(1) } : { json: JSON.parse(new TextDecoder().decode(frame)) }),
    }),
  }),
}))
import { join, type Seen } from "./session"

class Socket {
  static OPEN = 1
  static all: Socket[] = []
  readyState = 1
  sent: any[] = []
  onmessage?: (e: { data: unknown }) => void
  onclose?: (e: { code: number }) => void
  constructor(public url: string, public protocols: string[]) { Socket.all.push(this) }
  send(data: unknown) { this.sent.push(typeof data === "string" ? JSON.parse(data) : "greeting") }
  close() { this.readyState = 3 }
  async relay(said: unknown) { this.onmessage?.({ data: JSON.stringify(said) }); await settle() }
  async computer(said: unknown) {
    const bytes = said instanceof Uint8Array ? said : new TextEncoder().encode(JSON.stringify(said))
    this.onmessage?.({ data: new Uint8Array(bytes).buffer })
    await settle()
  }
  /** Greets and joins, then shows a build. */
  async arrive(run = "r1") {
    await this.relay({ t: "host", up: true })
    await this.computer({})
    await this.shape(run)
  }
  async shape(run: string) {
    await this.computer({ ev: "part", run, title: "Bracket", size: [1, 2, 3], labels: [], bytes: 4 })
    await this.computer(new Uint8Array([2, 9, 9]))
    await this.computer(new Uint8Array([2, 9, 9]))
  }
}

const settle = async () => { for (let i = 0; i < 12; i++) await Promise.resolve() }
const link = { room: new Uint8Array(32), secret: new Uint8Array(32) }
let seen: Seen
let left: (() => void) | undefined
const start = async () => {
  const joined = join(link, "ws://relay", "Sam", (next) => { seen = next })
  left = joined.leave
  await settle()
  return { joined, socket: Socket.all.at(-1)! }
}

beforeEach(() => {
  vi.useFakeTimers()
  Socket.all = []
  vi.stubGlobal("WebSocket", Socket)
  vi.stubGlobal("crypto", webcrypto)
  let made = 0
  URL.createObjectURL = () => `blob:${++made}`
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => {
  left?.()
  left = undefined
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const sam = (run: string) => ({ ev: "people", you: 1, people: [{ id: 1, name: "Sam", owner: false, camera: null, point: { run, at: [1, 2, 3], label: null } }] })

test("the token travels beside the address and never in it", async () => {
  const { socket } = await start()
  expect(socket.url).toBe("ws://relay/v1/guest")
  expect(socket.protocols).toEqual(["nurb.guest.1", "aa.token"])
})

test("a guest joins by name and sees the part once all of it is here", async () => {
  const { socket } = await start()
  await socket.relay({ t: "host", up: true })
  await socket.computer({})
  expect(socket.sent).toEqual(["greeting", { op: "join", proto: 1, min: 1, name: "Sam" }])
  await socket.computer({ ev: "part", run: "r1", title: "Bracket", size: null, labels: [], bytes: 4 })
  await socket.computer(new Uint8Array([2, 9, 9]))
  expect(seen).toMatchObject({ part: null, got: 0.5 })
  await socket.computer(new Uint8Array([2, 9, 9]))
  await socket.computer(sam("r1"))
  expect(seen).toMatchObject({ status: "here", you: 1, part: { run: "r1", url: "blob:1" } })
})

test("a new build takes every mark off before it is shown", async () => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer(sam("r1"))
  expect(seen.people[0].point?.run).toBe("r1")
  await socket.shape("r2")
  expect(seen.part?.run).toBe("r2")
  expect(seen.people[0].point).toBeNull()
})

test("new words about the same build keep its shape", async () => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer({ ev: "part", run: "r1", title: "Shelf bracket", size: null, labels: [], bytes: null })
  expect(seen.part).toMatchObject({ title: "Shelf bracket", url: "blob:1" })
})

test("a sleeping computer leaves the part on screen, and its return greets again", async () => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer(sam("r1"))
  await socket.relay({ t: "host", up: false })
  expect(seen).toMatchObject({ status: "away", people: [], part: { run: "r1" } })
  await socket.arrive("r2")
  await socket.computer(sam("r2"))
  expect(seen).toMatchObject({ status: "here", part: { run: "r2" } })
  expect(Socket.all.length).toBe(1)
})

test("a computer that stops answering counts as away, and the page connects again", async () => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer(sam("r1"))
  await vi.advanceTimersByTimeAsync(20_000)
  expect(socket.sent.at(-1)).toEqual({ op: "here" })
  await socket.computer({ ev: "here" })
  await vi.advanceTimersByTimeAsync(10_000)
  expect(seen.status).toBe("here")
  await vi.advanceTimersByTimeAsync(20_000)
  expect(seen.status).toBe("away")
  expect(Socket.all.length).toBe(2)
})

test("a dropped connection comes back, and waits longer each time", async () => {
  const { socket } = await start()
  socket.onclose?.({ code: 1006 })
  expect(seen.status).toBe("away")
  await vi.advanceTimersByTimeAsync(1000)
  expect(Socket.all.length).toBe(2)
  Socket.all[1].onclose?.({ code: 1006 })
  await vi.advanceTimersByTimeAsync(1000)
  expect(Socket.all.length).toBe(2)
  await vi.advanceTimersByTimeAsync(1000)
  expect(Socket.all.length).toBe(3)
})

test.each([[4003, "ended"], [4008, "busy"]] as const)("a close with %i means %s, and the page stays there", async (code, status) => {
  const { socket } = await start()
  await socket.arrive()
  socket.onclose?.({ code })
  expect(seen).toMatchObject({ status, part: null, people: [] })
  await vi.advanceTimersByTimeAsync(60_000)
  expect(Socket.all.length).toBe(1)
})

test.each([["end", "ended"], ["old", "old"]] as const)("the computer saying %s closes the page's connection", async (ev, status) => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer({ ev })
  expect(seen).toMatchObject({ status, part: null })
  expect(socket.readyState).toBe(3)
})

test("leaving closes the connection and says no more", async () => {
  const { socket, joined } = await start()
  await socket.arrive()
  joined.leave()
  expect(seen.status).toBe("left")
  const said = socket.sent.length
  joined.say({ op: "point", at: null })
  await settle()
  expect(socket.sent.length).toBe(said)
})

test("a full room turns a newcomer away, and not someone who was in it", async () => {
  const { socket } = await start()
  socket.onclose?.({ code: 4005 })
  expect(seen.status).toBe("full")
  const again = await start()
  await again.socket.arrive()
  await again.socket.computer(sam("r1"))
  again.socket.onclose?.({ code: 1006 })
  await vi.advanceTimersByTimeAsync(1000)
  Socket.all.at(-1)!.onclose?.({ code: 4005 })
  expect(seen).toMatchObject({ status: "away", part: { run: "r1" } })
})

test("a mark made on the new build before its shape is all here stays", async () => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer({ ev: "part", run: "r2", title: "Bracket", size: null, labels: [], bytes: 2 })
  await socket.computer(sam("r2"))
  await socket.computer(new Uint8Array([2, 9, 9]))
  expect(seen).toMatchObject({ part: { run: "r2" }, people: [{ point: { run: "r2" } }] })
})

test("new words about a shape still on its way wait for it", async () => {
  const { socket } = await start()
  await socket.arrive()
  await socket.computer({ ev: "part", run: "r2", title: "Bracket", size: null, labels: [], bytes: 4 })
  await socket.computer(new Uint8Array([2, 9, 9]))
  await socket.computer({ ev: "part", run: "r2", title: "Bracket", size: null, labels: [{ name: "Grip", point: [1, 2, 3] }], bytes: null })
  expect(seen.part).toMatchObject({ run: "r1", url: "blob:1" })
  await socket.computer(new Uint8Array([2, 9, 9]))
  expect(seen.part).toMatchObject({ run: "r2", url: "blob:2", labels: [{ name: "Grip" }] })
})

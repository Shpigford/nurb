import { call, hex, joinToken, type Call, type Channel, type Link } from "./channel"
import type { Person, Spot } from "../together"

const PROTO = 1
/** How often the page says it is there, and how long it waits to hear the same back. */
const HERE_MS = 20_000
const ANSWER_MS = 10_000
const LONGEST_WAIT = 30_000
/** Far past any real part, so a wrong number cannot fill the browser's memory. */
const SHAPE_MOST = 512 << 20

export interface SharedPart {
  run: string
  title: string
  size: [number, number, number] | null
  labels: { name: string; point: Spot }[]
  /** The shape, as an address the viewer can load. */
  url: string
}

export type Status =
  | "joining"
  | "here"
  /** The computer, or this page's own connection, is away. It comes back by itself. */
  | "away"
  | "ended"
  | "full"
  | "busy"
  | "old"
  | "left"

export interface Seen {
  status: Status
  part: SharedPart | null
  /** How much of the first shape is here, from 0 to 1. */
  got: number
  you: number | null
  people: Person[]
}

/** Everything a guest can say. None of it names a part. */
export type Said =
  | { op: "point"; run: string; at: Spot; from: Spot; to?: Spot }
  | { op: "point"; run: string; label: string }
  | { op: "point"; at: null }
  | { op: "camera"; camera: Person["camera"] }

const CLOSED: Record<number, Status> = { 4003: "ended", 4005: "full", 4008: "busy" }

export const NOBODY: Seen = { status: "joining", part: null, got: 0, you: null, people: [] }

/** Joins by a link and stays joined until it ends, is left, or is taken back. */
export function join(link: Link, relay: string, name: string, show: (seen: Seen) => void) {
  let seen = NOBODY
  let over = false
  let socket: WebSocket | null = null
  let channel: Channel | null = null
  let greeting: Call | null = null
  /** A shape on its way: the words that came before it, and the pieces so far. */
  let coming: { part: Omit<SharedPart, "url">; size: number; pieces: Uint8Array<ArrayBuffer>[]; got: number } | null = null
  let wait = 1000
  let heard = 0
  let retry: ReturnType<typeof setTimeout> | undefined
  // One at a time, in the order they came: both ends count messages to know none is missing.
  let work = Promise.resolve()
  let saying = Promise.resolve()

  const update = (next: Partial<Seen>) => {
    seen = { ...seen, ...next }
    show(seen)
  }

  const stop = (status: Status) => {
    over = true
    clearTimeout(retry)
    clearInterval(beat)
    document.removeEventListener("visibilitychange", woke)
    window.removeEventListener("online", woke)
    const old = socket
    socket = channel = null
    old?.close()
    if (seen.part) URL.revokeObjectURL(seen.part.url)
    update({ ...NOBODY, status })
  }

  const away = () => {
    channel = greeting = coming = null
    if (!over && seen.status !== "away") update({ status: "away", people: [] })
  }

  const send = (message: object) => {
    const [to, by] = [channel, socket]
    if (!to || !by) return
    saying = saying.then(async () => {
      const frame = await to.seal(message)
      if (socket === by && channel === to && by.readyState === WebSocket.OPEN) by.send(frame)
    }).catch(() => by.close())
  }

  const take = (said: any) => {
    heard = Date.now()
    if (said.ev === "end") stop("ended")
    else if (said.ev === "old") stop("old")
    else if (said.ev === "part") {
      const { run, title, size, labels } = said
      const part = { run, title, size, labels }
      if (said.bytes === null) {
        // New words about a shape still on its way wait for it. The one on screen is another build.
        if (coming && coming.part.run === run) coming.part = part
        else if (seen.part && seen.part.run === run) update({ part: { ...part, url: seen.part.url } })
      } else if (said.bytes <= SHAPE_MOST) coming = { part, size: said.bytes, pieces: [], got: 0 }
      else throw new Error("a shape that is too big")
    } else if (said.ev === "people") {
      wait = 1000
      update({ status: "here", you: said.you, people: said.people })
    }
  }

  const piece = (bytes: Uint8Array<ArrayBuffer>) => {
    heard = Date.now()
    if (!coming) return
    coming.pieces.push(bytes)
    coming.got += bytes.length
    if (coming.got < coming.size) {
      if (!seen.part) update({ got: coming.got / coming.size })
      return
    }
    const url = URL.createObjectURL(new Blob(coming.pieces, { type: "model/gltf-binary" }))
    const before = seen.part
    const part = { ...coming.part, url }
    coming = null
    // Marks on the last build go with it, before the new shape is drawn. Someone who got
    // the shape sooner may have pointed at it already.
    update({ part, people: seen.people.map((person) => (person.point?.run === part.run ? person : { ...person, point: null })) })
    if (before) URL.revokeObjectURL(before.url)
  }

  const message = async (by: WebSocket, data: string | ArrayBuffer) => {
    if (socket !== by) return
    if (typeof data === "string") {
      const said = JSON.parse(data)
      if (said.t !== "host") return
      if (!said.up) return away()
      // The computer is there, or is back and knows nobody yet. Either way, greet it.
      channel = coming = null
      greeting = await call(link)
      heard = Date.now()
      if (socket === by) by.send(greeting.first)
      return
    }
    const frame = new Uint8Array(data)
    if (greeting) {
      const opened = await greeting.second(frame)
      greeting = null
      if (socket !== by) return
      channel = opened
      send({ op: "join", proto: PROTO, min: PROTO, name })
    } else if (channel) {
      const opened = await channel.open(frame)
      if (socket !== by || !opened) return
      if ("piece" in opened) piece(opened.piece)
      else take(opened.json)
    }
  }

  const token = joinToken(link)
  const connect = async () => {
    const known = await token
    if (over || socket) return
    const by = new WebSocket(`${relay}/v1/guest`, ["nurb.guest.1", `${hex(link.room)}.${known}`])
    by.binaryType = "arraybuffer"
    socket = by
    heard = Date.now()
    by.onmessage = ({ data }) => {
      work = work.then(() => message(by, data)).catch(() => by.close())
    }
    by.onclose = ({ code }) => {
      if (socket !== by) return
      socket = null
      const status = CLOSED[code]
      // Someone whose own connection moved can be refused by the place they just left.
      if (status && !(status === "full" && seen.part)) return stop(status)
      away()
      retry = setTimeout(() => void connect(), wait)
      wait = Math.min(wait * 2, LONGEST_WAIT)
    }
  }

  /** A computer that sleeps does not say so. Asking, and hearing nothing, is how the page knows. */
  const check = () => {
    const [by, asked] = [socket, Date.now()]
    if (!by || (!channel && !greeting)) return
    send({ op: "here" })
    setTimeout(() => {
      if (socket === by && (channel || greeting) && heard < asked) {
        socket = null
        by.close()
        away()
        void connect()
      }
    }, ANSWER_MS)
  }

  /** Back in front of someone: find out now rather than at the next beat. */
  const woke = () => {
    if (document.visibilityState !== "visible") return
    if (socket) return check()
    clearTimeout(retry)
    wait = 1000
    void connect()
  }

  const beat = setInterval(check, HERE_MS)
  document.addEventListener("visibilitychange", woke)
  window.addEventListener("online", woke)
  show(seen)
  void connect()

  return { say: (said: Said) => send(said), leave: () => stop("left") }
}

export type Joined = ReturnType<typeof join>

import { useEffect, useRef } from "react"
import { apiBase, resolveBase, type BoardState, type EarlyShape, type Place, type PrinterStatus } from "./api"
import type { Show } from "./following"
import type { Progress } from "./progress"

export interface LiveEvent {
  /** "workshop" is the bench itself: a printer added, removed or made the default. */
  kind: "project" | "part" | "build" | "message" | "workshop" | "tools" | "library_project" | "sketch" | "shape" | "show" | "show_over" | "show_stopped" | "progress" | "board" | "inside" | "place"
  id: string
  /** The engine's number of this change. An answer that says the same number or a higher one has seen it. */
  at?: number
  status?: PrinterStatus | null
  project_id: string
  /** With "shape": geometry whose checks are still running, or null when its build ended without a result. */
  shape?: EarlyShape | null
  /** With "show": what an agent points at. The turn it belongs to ends with "show_over", or "show_stopped" when it broke off, whose id is the turn's. */
  show?: Show | null
  /** With "progress": what the engine is doing for the part whose code name is the id, or null once it is done. */
  progress?: Progress | null
  /** With "board": the hobby board of the project whose id this is, or null when nobody asked for it lately. */
  board?: BoardState | null
  /** Which board of the project that is, as "design.board". */
  about?: string | null
  /** With "place": where somebody is now in the steps of the part whose id this is. */
  place?: Place | null
}

/**
 * Reads something again after every change, as few times as it takes. `read` gives the number its answer has seen changes
 * up to. What changes together is in the one answer that is on its way, so only a change newer than that answer asks
 * again. One without a number, from a new connection or an older engine, always asks at once.
 */
export function rereading(read: () => Promise<number | undefined | void>): (at?: number) => void {
  let turn = 0
  let reading = false
  let newest = 0
  const go = () => {
    const mine = ++turn
    reading = true
    newest = 0
    void read().catch(() => {}).then((seen) => {
      if (mine !== turn) return
      reading = false
      if (newest > (seen ?? 0)) go()
    })
  }
  return (at) => {
    if (reading && at !== undefined) newest = Math.max(newest, at)
    else go()
  }
}

type Listener = (event: LiveEvent) => void

const listeners = new Set<Listener>()
const lost = new Set<() => void>()
let socket: WebSocket | null = null
let retry = 0
let timer: ReturnType<typeof setTimeout> | null = null

// A page served over http(s) reaches its own origin; any other origin (the desktop's
// `tauri://localhost`) has no serve of its own and waits for `configure`.
function url(): string | null {
  const base = apiBase()
  if (!base) {
    if (location.protocol !== "http:" && location.protocol !== "https:") return null
    const scheme = location.protocol === "https:" ? "wss:" : "ws:"
    return `${scheme}//${location.host}/ws`
  }
  const parsed = new URL(base)
  return `${parsed.protocol === "https:" ? "wss:" : "ws:"}//${parsed.host}/ws`
}

// The host that spawned the serve may have restarted it on another port, so it gets
// asked for the base again before every retry. A failed answer keeps the old one.
function reopen() {
  let pending: Promise<string> | null = null
  try {
    pending = resolveBase()
  } catch {
    // A host whose bridge is not up yet refuses synchronously. Letting that escape
    // the timer would end the retry chain, and the page would stay deaf until reload.
    return open()
  }
  if (!pending) return open()
  void pending.then(open, open)
}

function open() {
  if (socket) return
  const target = url()
  if (!target) return
  let ws: WebSocket
  try {
    ws = new WebSocket(target)
  } catch {
    // A secure context refuses an insecure socket synchronously (WKWebView says
    // "The operation is insecure" for `ws://localhost`); a throw here would unmount
    // the React tree that subscribed. Retry the way a dropped socket does.
    if (listeners.size === 0) return
    const wait = Math.min(1000 * 2 ** retry, 8000)
    retry += 1
    timer = setTimeout(reopen, wait)
    return
  }
  socket = ws
  ws.onopen = () => {
    if (retry > 0) {
      // A reconnect means events were missed, so every listener refetches.
      retry = 0
      for (const listener of listeners) listener({ kind: "project", id: "", project_id: "" })
    }
  }
  ws.onmessage = (event) => {
    let parsed: LiveEvent
    try {
      parsed = JSON.parse(String(event.data)) as LiveEvent
    } catch {
      return
    }
    for (const listener of listeners) listener(parsed)
  }
  ws.onclose = () => {
    socket = null
    for (const callback of lost) callback()
    if (listeners.size === 0) return
    const wait = Math.min(1000 * 2 ** retry, 8000)
    retry += 1
    timer = setTimeout(reopen, wait)
  }
}

// Refcounted, because React 19 StrictMode mounts every effect twice in dev and a
// second socket would double every refetch.
export function subscribe(listener: Listener, onDrop?: () => void): () => void {
  if (onDrop) lost.add(onDrop)
  listeners.add(listener)
  if (listeners.size === 1) open()
  return () => {
    if (onDrop) lost.delete(onDrop)
    listeners.delete(listener)
    if (listeners.size > 0) return
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    const ws = socket
    socket = null
    retry = 0
    if (ws) {
      ws.onclose = null
      ws.close()
    }
  }
}

// A host that configures the base after the first subscriber mounted (the desktop
// learns its serve's port asynchronously) drops the socket it opened against the
// wrong address and opens one against the right one, with no backoff and no refetch.
// After an engine that was gone, `missed` has every listener refetch as well.
export function reconnect(missed = false) {
  const ws = socket
  socket = null
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  retry = missed ? 1 : 0
  if (ws) {
    ws.onclose = null
    ws.close()
  }
  if (listeners.size > 0) open()
}

export function useLive(onEvent: (event: LiveEvent) => void) {
  const latest = useRef(onEvent)
  latest.current = onEvent
  // Live readings go to usePrinters only, and the engine's progress to useProgress. They
  // never invalidate geometry or slicer settings, and progress comes many times a second.
  // So does what a board on the desk says, and it changes nothing in the library either. Nor does the next step of Assemble.
  useEffect(() => subscribe((event) => {
    if (!("status" in event) && event.kind !== "progress" && event.kind !== "board" && event.kind !== "place") latest.current(event)
  }), [])
}

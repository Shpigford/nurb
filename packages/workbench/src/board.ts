import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError, aboutBoard, fetchBoard, goBackOnBoard, leaveBoard, putOnBoard, sayYesToCode, thatOne, updateBoard, type BoardAnswer, type BoardState, type BoardTests, type Circuit, type Making } from "./api"
import type { Dot, Flow, Piece, Screen } from "@nurb/ui"
import { subscribe } from "./live"
import { goesOnline, onlineWords, wifiWords, type Wifi, type WifiDoor, type WifiWindow } from "./wifi"

/** The engine looks for a board for 30 seconds after somebody asked. */
const ASK_AGAIN = 10_000

export interface Desk extends BoardAnswer {
  board: BoardState
  /** This page has asked for the code to go on, and it isn't there yet. */
  putting: boolean
  /** Where what was on the board before is kept, right after it went. */
  copy: string | null
  put: () => void
  /** Goes back to `board.back`, and why that didn't work. */
  goBack: () => void
  stayed: string | null
  /** nurb waits for somebody to press the buttons on the board. Then its first software goes on, and with `code` the code too. */
  press: (code: boolean) => void
  /** They went away from it. */
  leave: () => void
  /** Whether what was just plugged in is the board. */
  that: (yes: boolean) => void
  /** The question as it was when somebody said yes, while nurb connects. */
  connecting?: BoardState | null
  /** For a program that goes online. */
  wifi: Wifi
  refresh: () => void
}

/** While nurb works on the board nothing is heard from it, and what it told before stays on the page. */
const during = (was: BoardState | null, now: BoardState | null) => (now?.state === "working" && was?.story ? { ...now, board: was.board, story: was.story, values: was.values } : now)

/** The board on the desk for one project, or null: for a design without a program, and until nurb has looked. */
export function useBoard(projectId: string | null, wired: boolean, circuit: Circuit | null = null, door: WifiDoor | null = null, /** The design on the page: a project can have several, each with a board of its own. */ design: string | null = null): Desk | null {
  const [answer, setAnswer] = useState<{ of: string; it: BoardAnswer } | null>(null)
  const [putting, setPutting] = useState(false)
  const [copy, setCopy] = useState<string | null>(null)
  const [connecting, setConnecting] = useState<BoardState | null>(null)
  const [at, setAt] = useState<Wifi["at"]>(null)
  const [why, setWhy] = useState<string | null>(null)
  const [stayed, setStayed] = useState<string | null>(null)
  const live = useRef(0)
  const of = wired ? projectId : null
  const device = circuit?.programs[0]?.device ?? ""
  const messages = !!circuit?.programs[0]?.tells
  const key = design && device ? `${design}.${device}` : null

  const refresh = useCallback(async () => {
    if (!of) return
    const mine = live.current
    try {
      const it = await fetchBoard(of)
      if (mine === live.current) setAnswer((was) => ({ of, it: { ...it, board: during(was?.of === of ? was.it.board : null, it.board) } }))
    } catch (failure) {
      // Electronics are off in this nurb, so there is nothing to ask again for.
      if (mine === live.current && failure instanceof ApiError && failure.status === 404) live.current += 1
    }
  }, [of])

  useEffect(() => {
    if (!of) return
    aboutBoard(of, key)
    const mine = ++live.current
    setAnswer(null)
    setPutting(false)
    setConnecting(null)
    setCopy(null)
    setAt(null)
    setWhy(null)
    setStayed(null)
    void refresh()
    const timer = setInterval(() => mine === live.current && void refresh(), ASK_AGAIN)
    const stop = subscribe((event) => {
      if (event.project_id !== of) return
      // The code or the wires are others now, and so may be what the board still has.
      if (event.kind === "part" || event.kind === "build") return void refresh()
      const { board } = event
      if (event.about && key && event.about !== key) return
      if (event.kind === "board" && board) setAnswer((was) => (was?.of === of ? { of, it: { ...was.it, board: during(was.it.board, board) } } : was))
    })
    return () => {
      live.current += 1
      clearInterval(timer)
      stop()
    }
  }, [of, key, refresh])

  const it = answer && answer.of === of ? answer.it : null
  const board = it?.board
  const asked = board?.ask === "code" || board?.ask === "keyboard" ? board.hash : null
  // A yes is only ever to the code that is on the screen.
  const shown = it?.asks?.hash ?? null
  // An event says that there is a question, and only the answer has what the code can do.
  useEffect(() => {
    if (asked && asked !== it?.asks?.hash) void refresh()
  }, [asked, it?.asks?.hash, refresh])

  const online = goesOnline(board)
  const thing = door?.things.find((one) => one.project === of && one.board === device)
  const said = thing?.yes.length ? "yes" : thing?.no.length ? "no" : null
  const now = useRef({ door, board, said })
  now.current = { door, board, said }

  const show = useCallback(async (kind: WifiWindow) => {
    const { door } = now.current
    if (!of || !door) return
    const mine = live.current
    setAt("window")
    setWhy(null)
    let wrong: string | null = null
    try {
      await door.open(kind, of, device)
    } catch (failure) {
      wrong = curly(String(failure))
    }
    if (mine !== live.current) return
    setWhy(wrong)
    setAt(null)
    await refresh()
  }, [of, device, refresh])

  /** One press: the phones are asked, a new board gets its CircuitPython, and the window comes once a phone has said yes. */
  const goOnline = useCallback(async () => {
    const { door, board } = now.current
    if (!of || !door || !board) return
    const mine = live.current
    setPutting(true)
    setWhy(null)
    let wrong: string | null = null
    try {
      if (asked && shown) await sayYesToCode(of, shown)
      if (messages && door.phones) await door.ask(of, device)
    } catch (failure) {
      wrong = curly(failure instanceof Error ? failure.message : String(failure))
    }
    // Why an update failed comes with the state, and then there is nothing to type for.
    const ready = wrong !== null || !["needs_python", "old_python", "press"].includes(board.state) || (await updateBoard(of).then(() => true, () => false))
    await refresh()
    if (mine !== live.current) return
    setPutting(false)
    setWhy(wrong)
    // Without a phone there is nobody to ask, and the page says so.
    if (wrong !== null || !ready || (messages && !now.current.door?.phones)) return
    if (messages) setAt("phone")
    else void show("wifi")
  }, [of, device, messages, asked, shown, refresh, show])

  useEffect(() => {
    if (at === "phone" && said === "yes") void show("wifi")
  }, [at, said, show])

  const put = useCallback(async () => {
    if (!of || (asked && asked !== shown)) return
    if (online) return goOnline()
    setPutting(true)
    setCopy(null)
    try {
      // The yes is to the code that was on the screen.
      if (asked && shown) await sayYesToCode(of, shown)
      setCopy((await putOnBoard(of)).copy)
    } catch {
      // Why it failed comes with the state, and a yes to code that has changed since asks again.
    }
    await refresh()
    setPutting(false)
  }, [of, asked, shown, online, goOnline, refresh])

  const press = useCallback(async (code: boolean) => {
    // What goes online comes with the window, and nobody asked for that by looking at the buttons.
    if (code && !online) return put()
    if (!of) return
    setPutting(true)
    await updateBoard(of).catch(() => {})
    await refresh()
    setPutting(false)
  }, [of, online, put, refresh])
  const leave = useCallback(() => {
    if (of) void leaveBoard(of).catch(() => {})
  }, [of])

  const rev = board?.back?.rev
  const goBack = useCallback(async () => {
    if (!of || !rev) return
    setPutting(true)
    setCopy(null)
    setStayed(null)
    try {
      if ((await goBackOnBoard(of, rev)).window) {
        // The code is back in the history. Its last press is in the window, because of the password.
        await refresh()
        return goOnline()
      }
    } catch (failure) {
      setStayed(failure instanceof ApiError ? curly(failure.message) : "That didn’t work. Try once more.")
    }
    await refresh()
    setPutting(false)
  }, [of, rev, refresh, goOnline])

  const which = board?.which
  const that = useCallback(async (yes: boolean) => {
    if (!of || !board || which === undefined) return
    setConnecting(yes ? board : null)
    // Why it didn't work comes with the state.
    await thatOne(of, which, yes).catch(() => {})
    await refresh()
    setConnecting(null)
  }, [of, board, which, refresh])

  return it && board ? { ...it, board, putting, copy, connecting, that: (yes) => void that(yes), put: () => void put(), goBack: () => void goBack(), stayed, wifi: { door, messages, at, why, said, show: (kind) => void show(kind), goOn: () => void show("wifi") }, press: (code) => void press(code), leave, refresh: () => void refresh() } : null
}

/** The engine writes plain apostrophes. */
export const curly = (text: string) => text.replace(/(\p{L})'(\p{L})/gu, "$1’$2")

/** "The CLUE has locked its drive. Press the button." as what is said large and what is said below it. */
export function split(said: string): [string, string] {
  const says = curly(said)
  const at = says.search(/[.!?] (?=\p{Lu})/u)
  return at < 0 ? [says, ""] : [says.slice(0, at + 1), says.slice(at + 2)]
}

const minutes = (seconds: number) =>
  seconds < 90 ? plural(seconds, "second") : seconds < 5400 ? plural(Math.round(seconds / 60), "minute") : `about ${plural(Math.round(seconds / 3600), "hour")}`
export const plural = (count: number, word: string) => `${Number(count.toFixed(1))} ${word}${count === 1 ? "" : "s"}`

/** What the step for the code says and offers. */
export interface CodeScreen {
  big: string
  small: string
  /** The button at the right. "wait" is a Next nobody can press yet. */
  offer: { do: "put" | "phone"; label: string } | { do: "fix" } | { do: "next" } | { do: "wait"; label?: string }
  /** The cable in the picture. */
  cable: "in" | "missing"
  progress?: number
  /** Somebody can go on without their phone's answer. */
  goOn?: boolean
  /** It is on the board and can't get online, which the window can help with. */
  again?: boolean
  /** The question about somebody else's code, in place of the picture. */
  question?: "code" | "keyboard" | "project"
}

const PUT = "Put it on the board"
const GONE = "If something else is on it now, that will be gone: nurb can’t copy it."

export function codeScreen(board: BoardState | null, putting = false, circuit?: Circuit, wifi?: Wifi): CodeScreen {
  const said = onTheDesk(board, putting, circuit)
  if (!board || !wifi || !goesOnline(board) || putting) return said
  if (board.state === "running" && !board.blocked && !board.ask && !board.last && circuit) {
    const online = onlineWords(board, circuit)
    if (board.online === "yes") return { ...said, big: `Your ${board.called?.[0] ?? "board"} is online.`, small: "From now on it needs no computer, only power." }
    return online?.again ? { ...said, big: online.big, small: online.small, again: true } : said
  }
  if (said.offer.do !== "put") return said
  const words = wifiWords(board, wifi)
  // A question about somebody else's code comes first, unless its yes is given.
  if (words) return board.ask && wifi.door && !wifi.at && !wifi.why ? said : { big: words.big, small: words.small, cable: "in", offer: words.offer, goOn: words.goOn }
  return said
}

function onTheDesk(board: BoardState | null, putting: boolean, circuit: Circuit | undefined): CodeScreen {
  const name = board?.board ?? "board"
  const wait = { do: "wait" } as const
  const missing = { cable: "missing", offer: wait } as const
  const still = { cable: "in", offer: wait } as const
  const put = (label = PUT) => ({ cable: "in", offer: { do: "put", label } }) as const
  if (!board) return { big: "Looking for the board.", small: "", ...missing }
  if (board.state === "working" || (putting && board.state !== "running")) {
    if (/^Connecting/.test(board.says)) return { big: `${board.says}.`, small: "Please leave the cable in.", ...still, offer: { do: "wait", label: "Connecting…" } }
    // For an Arduino, before anything is copied.
    if (/^(Getting (what|your code)|Trying)/.test(board.says)) return { big: `${split(board.says)[0].replace(/\.$/, "")}.`, small: `${split(board.says)[1] ? `${split(board.says)[1]}. ` : ""}Please leave the cable in.`, ...still, offer: { do: "wait", label: "Putting it on…" }, progress: board.progress }
    const updating = /CircuitPython|updat|loader|copy of|ready$/i.test(board.says) || !!board.press || (goesOnline(board) && board.state !== "working")
    const step = board.state === "working" ? board.says : ""
    const label = { ...still, offer: { do: "wait", label: "Putting it on…" }, progress: board.progress } as const
    if (board.press) return { big: split(board.press)[0], small: split(board.press)[1], ...label }
    if (updating) return { big: `${goesOnline(board) ? "Getting the board ready" : "Updating the board"}. Please leave the cable in.`, small: `${step ? `${step}. ` : ""}It restarts in between.`, ...label }
    return { big: "Copying. Please leave the cable in.", small: "If it slips out, nothing breaks. You start again.", ...label }
  }
  const gone = board.last?.why === "gone"
  switch (board.state) {
    case "no_board":
      if (gone) return { big: "The cable came out.", small: "Nothing is broken. Plug it in and try again.", ...missing }
      return board.waited
        ? { big: "nurb doesn’t see the board.", small: "Is its light or screen on? Then the cable carries no data. Take another one.\nIs it dark? Push the plug in all the way, or try another USB port.", ...missing }
        : { big: `Plug the ${name} into this computer.`, small: "nurb sees it by itself.", ...missing }
    case "which":
      return { big: "nurb doesn’t know which cable it is.", small: `Show it at the step that puts the code on the ${name}.`, ...missing }
    case "press":
      if (board.ask || board.blocked) break
      return { big: `The ${name} needs its first software.`, small: "You press two small buttons on it, at the step that puts the code on.", ...still }
    case "two_boards":
      return { big: "Two boards are plugged in.", small: "Unplug the one you don’t mean.", ...still }
    case "other_board":
      if (board.bare) return { big: split(board.says)[0], small: split(board.says)[1], ...still }
      return { big: `This isn’t the ${name}.`, small: `${board.why_not ? `${curly(board.why_not)} ` : ""}The wires are made for a ${name}. Plug that one in, or ask in the chat.`, ...still }
    case "busy":
      return { big: board.says, small: "It goes on here as soon as that is done.", ...still }
    case "no_drive":
      return { big: `The ${name} isn’t ready yet.`, small: "This takes a few seconds. If it stays, unplug it and plug it in again.", ...still }
    case "locked":
      return { big: `The ${name} has locked its drive.`, small: "Press the small button on its back. When the light blinks yellow, press it once more.", ...still }
    case "closed": {
      return { big: "nurb may not open the board’s drive.", small: split(board.says)[1], ...still }
    }
  }
  if (board.blocked) return { big: "This isn’t ready for the board yet.", small: curly(board.blocked), cable: "in", offer: { do: "fix" } }
  if (board.ask) {
    const old = board.loses ? GONE : board.theirs || board.state === "other_project" || board.state === "other_design" ? "nurb first saves a copy of what is on the board now." : ""
    const question = board.ask
    if (question === "project") return { big: "Somebody else made this project.", small: "Allow it to build first. Then nurb shows you what its code can do.", question, ...still }
    return {
      big: question === "keyboard" ? "This code acts as a keyboard." : "Somebody else wrote this code.",
      small: [question === "keyboard" ? "Put it on only if you want that." : "It runs on the board itself, where nurb can’t hold it back, so it needs its own yes. Put it on only if you trust where it came from.", old].filter(Boolean).join(" "),
      question,
      ...put(),
    }
  }
  if (board.last) {
    const [big, small] = split(board.last.says)
    if (gone) return { big: "It stopped halfway.", small: "Nothing is broken. Leave the cable in and try again.", ...put("Try again") }
    if (board.last.why === "full") return { big: `The ${name} is full.`, small: "Other files are on its drive. Move some off it, then try again.", ...put("Try again") }
    // Trying again brings the same answer until the code is another one.
    if (board.last.why === "not_there" || board.last.why === "code_broken") return { big: "The code can’t run on this board yet.", small: curly(board.last.says), cable: "in", offer: { do: "fix" } }
    return { big, small, ...put("Try again") }
  }
  switch (board.state) {
    case "needs_python":
    case "old_python":
      return { big: `The ${name} needs an update first.`, small: board.loses ? `${GONE} Make sure that it really is a ${name}.` : "nurb first saves a copy of what is on it. It restarts in between.", ...put(goesOnline(board) ? PUT : "Update, then put it on") }
    case "ready":
      if (goesOnline(board) && !board.theirs) return { big: `Your ${board.called?.[1] ?? "board"} is plugged in.`, small: "nurb asks for your Wi-Fi next.", ...put() }
      if (board.theirs) return { big: "There’s other code on this board.", small: "nurb first saves a copy of it on this computer.", ...put("Save it, then put mine on") }
      return { big: `The ${name} is here.`, small: board.fetches ? `The first time, nurb gets about ${board.fetches} MB from the internet that it needs for this board.` : "There’s nothing to install.", ...put() }
    case "other_project":
      return { big: `Another project’s code is on this ${name}.`, small: "It runs one project at a time. That project itself stays as it is.", ...put() }
    case "other_design":
      return { big: `This ${name} has the code of your ${board.other}.`, small: `If you want to keep that one, unplug it and plug in the ${name} for this design.`, ...put("Put this code on it instead") }
    case "changed_there":
      return { big: `Somebody changed the code on the ${name} itself.`, small: "nurb leaves that where it is, and puts its own beside it.", ...put() }
    case "newer_here":
      return { big: `The ${name} still has the code from before.`, small: "Your change is ready, but not on the board yet.", ...put() }
    case "starting":
      // Nobody knows yet whether it works, and nobody has to stay for it.
      return { big: `The code is on the ${name}.`, small: "nurb hasn’t heard from it yet. That can take ten seconds.", cable: "in", offer: { do: "next" } }
    case "stopped": {
      const [big, small] = split(board.says)
      if (board.trouble?.is === "error" || board.trouble?.is === "again") return { big: stopped(board, big), small: "nurb can look at what it said and fix it.", cable: "in", offer: { do: "fix" } }
      return { big, small, ...put("Start it again") }
    }
    default: {
      const next = { cable: "in", offer: { do: "next" } } as const
      const learning = !circuit || learns(circuit) ? LEARNING.get(board.values?.state ?? "") : undefined
      if (learning) return { big: "It’s on, and it wants to learn.", small: learning, ...next }
      return { big: "It’s on, and it’s awake.", small: `From now on the ${name} needs no computer, only power.`, ...next }
    }
  }
}

const LEARNING = new Map([
  ["learning air", "Hold the sensor in the air, then press the button marked B."],
  ["learning water", "Dip the tip into water, up to the white line, then press the button marked B."],
])

/** What the card beside the design says. */
export interface LiveWords {
  big: string[]
  small: string
  /** The number of the wire that is probably loose. */
  wire?: number
  offer?: "put" | "wire" | "fix" | "look" | "back"
}

/** A plant that waters itself: it has a pump, and feels its soil. Only for one of these does nurb know what the program's words mean. */
export const waters = (circuit: Circuit) =>
  circuit.devices.some((d) => /pump/i.test(d.name)) && (circuit.devices.some((d) => /soil|moisture/i.test(d.name)) || circuit.joins.some(({ signal }) => signal?.includes("soil")))
/** Its sensor is learned with a button that has a B on it: a CLUE's own, or one that is wired. */
const learns = (circuit: Circuit) => waters(circuit) && (circuit.devices.some((d) => d.runs?.startsWith("clue")) || circuit.programs.some(({ signals }) => "button_b" in signals))

const has = (what: object, name: string) => Object.prototype.hasOwnProperty.call(what, name)
const UNITS = new Map([["c", "°C"], ["f", "°F"], ["cm", "cm"], ["mm", "mm"], ["lux", "lux"], ["percent", "%"], ["volts", "V"]])
const ALONE = new Map([["cm", "Distance"], ["mm", "Distance"], ["lux", "Light"]])

/** What a number in the program's line is called, and the number with its unit when the name ends in one: "temp_c" is Temp, in °C. */
export function measured(name: string, value = "", circuit?: Circuit): { name: string; value: string } {
  const given = circuit?.programs[0]?.numbers
  if (given && has(given, name)) return { name: given[name][0], value: `${value.replace("-", "−")} ${given[name][1] ?? ""}`.trim() }
  const parts = name.split("_")
  const unit = parts.length > 1 || ALONE.has(name) ? UNITS.get(parts.at(-1)!) : undefined
  const said = ALONE.get(name) ?? ((unit ? parts.slice(0, -1) : parts).join(" ").trim() || name)
  return { name: said[0].toUpperCase() + said.slice(1), value: unit ? `${value.replace("-", "−")} ${unit}` : value.replace("-", "−") }
}

/** As `own_words.plain` in the engine. */
export const plain = (state: string) => state.replace(/[_\s]+/g, " ").replace(/^[ ?!.]+|[ ?!.]+$/g, "").toLowerCase()

/** The project's own sentence for what its board says right now, in quotes when somebody else wrote it, or null. A number in it is the board's, and without that number it isn't said. */
export function ownWords(circuit: Circuit, values: Record<string, string>): string | null {
  const says = circuit.programs[0]?.says
  const state = plain(values.state ?? "")
  if (!says || !has(says, state)) return null
  let whole = true
  const said = says[state].replace(/\{([a-z0-9_]+)\}/g, (slot, name: string, at: number) => {
    if (!values[name] || number(values[name]) === null) whole = false
    const { value } = measured(name, values[name] ?? "", circuit)
    const [bare, unit] = [value.split(" ")[0], value.split(" ").slice(1).join(" ")]
    // The design may have written the unit into its sentence.
    const after = says[state].slice(at + slot.length).trimStart()
    return unit && after.startsWith(unit) && !/^\p{L}/u.test(after.slice(unit.length)) ? bare : value
  })
  if (!whole) return null
  return circuit.programs[0].own ? curly(said) : `“${curly(said)}”`
}

/** What a program says it is up to, as a sentence. */
const sentence = (state: string) => {
  const said = state.replace(/_/g, " ").trim()
  return said && `${said[0].toUpperCase()}${curly(said.slice(1))}${/[.?!]$/.test(said) ? "" : "."}`
}
const number = (text: string | undefined) => (text === undefined || !Number.isFinite(Number(text)) ? null : Number(text))

/** "submersible pump": what hangs on a wire, in a sentence. */
export const thingOn = (circuit: Circuit, wire: number) => {
  const from = circuit.joins.find(({ n }) => n === wire)?.pairs[0][0].split(".")[0]
  return circuit.devices.find((d) => d.called === from)?.name.split(/[,(]/)[0].trim().toLowerCase()
}

/** What an agent's own test of a wire asks the person, or null. Only somebody in the room hears a motor. */
export function triedWords(board: BoardState, circuit: Circuit): { big: string; small: string; asks: boolean; wires: number[] } | null {
  const { tried } = board
  if (tried?.by !== "agent" || !tried.wires.length || !["starting", "running", "stopped", "newer_here"].includes(board.state)) return null
  if (tried.test === "nudge") return { big: "Did it hum?", small: `nurb ran the ${thingOn(circuit, tried.wires[0]) ?? "motor"} for half a second.`, asks: true, wires: tried.wires }
  const [big, small] = tried.why === "zero" || tried.why === "nothing" ? ["The sensor feels nothing.", "One of its wires is probably loose."] : split(tried.says)
  return { big, small, asks: false, wires: tried.wires }
}

/** The wire a sensor's reading comes in by. */
export const signalWire = (circuit: Circuit) => circuit.joins.find((join) => join.kind === "wire" && join.signal && !join.drives)

const things = (join: Circuit["joins"][number]) => [...new Set(join.pairs[0].map((end) => end.split(".")[0]))].sort().join()

/**
 * What can be wrong when one of these wires seems loose, the likeliest first: which wires to look at, and the one whose
 * test says whether it helped. After the last of them it is the chat's turn.
 */
export function causes(circuit: Circuit, tests: BoardTests, wires: number[]): { looks: number[][]; test: number | null; motor: boolean } {
  const first = circuit.joins.find(({ n }) => n === wires[0])
  if (!first) return { looks: [wires], test: null, motor: false }
  // The wires of one thing go between the same two.
  const mine = circuit.joins.filter((join) => join.kind === "wire" && things(join) === things(first)).map(({ n }) => n)
  const test = Object.keys(tests).map(Number).find((n) => mine.includes(n)) ?? null
  const motor = test !== null && tests[test].test === "nudge"
  if (motor) {
    // A motor hangs on a driver, and the driver sits on the board.
    const [a, b] = things(first).split(",")
    const boards = circuit.joins.filter((join) => join.kind === "plug" && things(join).split(",").some((d) => d === a || d === b) && things(join).split(",").includes(tests[test].device)).map(({ n }) => n)
    return { looks: [mine, ...(boards.length ? [boards] : [])], test, motor }
  }
  // One that a test found comes first, and otherwise the wire the reading comes in by.
  const found = wires.length < mine.length ? wires : circuit.joins.filter(({ n, signal }) => mine.includes(n) && signal).map(({ n }) => n)
  const rest = mine.filter((n) => !found.includes(n))
  return { looks: found.length && rest.length ? [found, rest] : [mine.length ? mine : wires], test, motor }
}

/** What the card says of a board. Every number in here is one the board said itself. */
export function liveWords(board: BoardState, circuit: Circuit, again?: string | null): LiveWords {
  const words = nurbsWords(board, circuit, again)
  const state = board.values?.state
  const own = board.state === "running" && state ? ownWords(circuit, board.values!) : null
  if (!own) return words
  const whose = circuit.programs[0].own ? "" : `This project’s words for “${plain(state!)}”.`
  // For a plant nurb knows more: how long it waits, and which wire to look at.
  const more = waters(circuit) ? [...words.big.slice(1), words.small].filter((line) => line && !line.startsWith("That’s what")) : []
  return { ...words, big: [own], small: [whose, ...more].filter(Boolean).join(" ") }
}

function nurbsWords(board: BoardState, circuit: Circuit, again?: string | null): LiveWords {
  const name = board.board ?? "board"
  const values = board.values ?? {}
  const [each, wait, most] = [number(values.each), number(values.wait), number(values.most)]
  const state = values.state
  if (board.state === "working") return { big: [codeScreen(board).big], small: codeScreen(board).small }
  if (board.state === "newer_here" || board.state === "changed_there") {
    if (board.blocked) return { big: ["Your change isn’t ready for the board."], small: curly(board.blocked), offer: "fix" }
    const changing = waters(circuit) && each !== null && board.changes?.some(([was]) => was === each)
    const still = changing ? `The box still waters for ${plural(each, "second")}.` : `The ${name} still has the code from before.`
    if (board.ask) return { big: [still], small: board.ask === "keyboard" ? "Your change is ready. It acts as a keyboard, so look at it before it goes on." : "Your change is ready. This code came from somebody else, so look at it before it goes on.", offer: "look" }
    if (board.last) return { big: [split(board.last.says)[0]], small: split(board.last.says)[1], offer: "put" }
    if (board.state === "changed_there") return { big: [`Somebody changed the code on the ${name} itself.`], small: "nurb leaves that where it is, and puts its own beside it.", offer: "put" }
    return { big: [still], small: "Your change is ready, but not on the board yet.", offer: "put" }
  }
  if (board.state === "stopped") {
    const [big, small] = split(board.says)
    const asks = board.trouble?.is === "error" || board.trouble?.is === "again"
    const otherwise: LiveWords = asks ? { big: [stopped(board, big)], small: "nurb can look at what it said and fix it.", offer: "fix" } : { big: [big], small, offer: "put" }
    const back = board.back
    // `trouble` too: a board that somebody stopped with its button is not one whose code broke.
    if (!back?.worked || !(asks || ["hang", "memory", "crash"].includes(board.trouble?.why ?? ""))) return otherwise
    if (!back.fits) return { ...otherwise, small: `The code from ${when(back.at)} worked, but the wiring in the design has changed since, so it doesn’t fit any more.${asks ? " nurb can fix the new one." : ""}` }
    // After going back, the one that worked can be the newer one.
    return { big: [stopped(board, big, back.newer ? undefined : "The new code")], small: `The code from ${when(back.at)} ran without an error. ${back.newer ? "This" : "The new"} one stays in History.`, offer: "back" }
  }
  if (board.state === "starting") return { big: [`The code is on the ${name}.`], small: "nurb hasn’t heard from it yet." }
  if (!state) return { big: ["It’s on."], small: Object.keys(values).length ? "" : "This code doesn’t tell nurb what it feels or does." }
  const says = `That’s what the ${name} says.`
  // Any other project speaks for itself: what its words mean is known to whoever wrote them. "Open or wire loose" is an open lid most of the time.
  if (!waters(circuit)) return { big: [sentence(state)], small: /wire|plug|cable/.test(state) && !/^check|[ _]or[ _]/.test(state) ? `${says} Check that its wires and plugs sit tight.` : says }
  const learning = learns(circuit) && LEARNING.get(state)
  if (learning) return { big: ["It wants to know wet from dry."], small: learning }
  if (state === "happy") {
    const learned = board.story?.happened.at(-1)
    return { big: ["All good. The soil is wet enough."], small: learned?.is === "learned" && learned.now !== undefined ? `From now on it waters for ${plural(learned.now, "second")}.` : "It drinks only when the soil gets dry." }
  }
  if (state === "thirsty") return { big: ["The soil is dry."], small: wait ? `It waits ${minutes(wait)} after each drink.` : "" }
  if (state === "drinking") {
    const now = number(values.drank) ?? each
    return { big: ["The soil is dry.", now ? `Watering for ${plural(now, "second")}.` : "Watering."], small: wait ? `Then it waits ${minutes(wait)} and feels again.` : "" }
  }
  if (/wire/.test(state)) {
    const wire = signalWire(circuit)
    return { big: ["It can’t feel the soil."], small: `The ${wire?.color ? `${wire.color} ` : ""}wire is probably loose.${values.pump === "off" ? " The pump is off." : ""}`, wire: wire?.n, offer: wire ? "wire" : undefined }
  }
  if (/out of the soil/.test(state)) return { big: ["The sensor is out of the soil."], small: "Push it back in, up to the white line." }
  if (/glass/.test(state)) return { big: ["The soil stays dry."], small: `Is the glass empty? ${again ?? "Fill it, and ask in the chat how to start it again."}` }
  if (/for today/.test(state)) return { big: ["Enough for today."], small: most ? `${COUNTS[most] ?? most} drinks a day is the most it gives.` : "" }
  return { big: [sentence(state)], small: says }
}

const COUNTS: Record<number, string> = { 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten" }

/** The water on its way through the tube, while the board says that it drinks. Null when nobody can say which piece the tube is. */
export function drinking(board: BoardState | undefined, circuit: Circuit | null, making: Making | null, pieces: Piece[]): Flow | null {
  const values = board?.values
  const seconds = number(values?.drank)
  const pump = circuit?.devices.find((d) => /pump/i.test(d.name) && d.piece !== undefined)
  if (values?.state !== "drinking" || !seconds || !pump || !circuit) return null
  if ([...(making?.rows ?? []).filter((row) => row.how === "bought").map((row) => row.name), ...(making?.along ?? [])].filter((name) => /\b(tube|hose)\b/i.test(name)).length !== 1) return null
  // Bought things have no name in the model, and the tube is the one that isn't wired.
  const wired = circuit.devices.map((d) => Number(d.piece))
  const loose = pieces.filter((piece) => !piece.part && !wired.includes(piece.index))
  return loose.length === 1 ? { piece: loose[0].index, from: Number(pump.piece), seconds, key: values.drinks ?? seconds } : null
}

const EYES = (look: number): Dot[] => [75, 165].flatMap((x) => [{ circle: [x, 80, 32], color: "#fff" }, { circle: [x, 80 + look, 13], color: "#000" }] as Dot[])
const MOUTH: Dot = { bar: [98, 145, 44, 8], color: "#ff8fa3" }
const lines = (...words: string[]): Dot[] => words.map((said, n) => ({ words: said, y: 200 + 28 * n }))

/** The face that the plant's program draws for what it says it is up to, in the dots of its screen. Null for any other. */
export function faceOf(circuit: Circuit | null, state: string | undefined): Dot[] | null {
  if (!state || !circuit || !waters(circuit)) return null
  if (state === "happy") return [...EYES(0), { smile: [120, 140, 26], color: "#ff8fa3" }]
  if (state === "thirsty") return [...EYES(10), MOUTH, ...lines("So thirsty")]
  if (state === "drinking") return [...EYES(0), { circle: [120, 142, 18], color: "#58b4f0" }, ...lines("Slurp!")]
  const words = /wire/.test(state) ? ["Is a wire", "loose?"] : /soil/.test(state) ? ["Put me back", "in the soil"] : /glass/.test(state) ? ["Is the glass", "empty?"] : /for today/.test(state) ? ["Enough", "for today"] : null
  return words && [...EYES(-10), MOUTH, ...lines(...words)]
}

/** That face on the board in the model, while the board says so itself. */
export function screenOf(board: BoardState | undefined, circuit: Circuit | null): Screen | null {
  const device = circuit?.devices.find((d) => d.called === circuit.programs[0]?.device)
  const size = device?.screen
  const dots = board && ["running", "newer_here", "changed_there"].includes(board.state) ? faceOf(circuit, board.values?.state) : null
  return dots && size && device?.piece !== undefined ? { piece: Number(device.piece), size, dots } : null
}

/** What happened, for the list. */
export function happened(it: NonNullable<BoardState["story"]>["happened"][number], plant = true): string {
  if (it.is === "woke") return "Woke up"
  if (it.is === "drink") return it.first ? "First drink, ever" : it.seconds ? `Watered for ${plural(it.seconds, "second")}` : "Watered"
  if (!plant || it.was === undefined || it.now === undefined) return "Got your change"
  return it.now < it.was ? "Learned to water less" : "Learned to water more"
}

/** "14:32" today, and "Dec 27, 14:32" on any other day. */
export function when(seconds: number, now = new Date()): string {
  const at = new Date(seconds * 1000)
  return at.toDateString() === now.toDateString() ? clock(seconds) : `${at.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${clock(seconds)}`
}

/** What a stopped program comes to for somebody who doesn't write code. Its line and file are for the fix (`whatFailed`). Too little memory is said as it is. */
const stopped = (board: BoardState, big: string, which = "The code") => (board.trouble?.is === "error" && board.trouble.kind !== "MemoryError" ? `${which} stopped with an error.` : big)

/** "8:00" */
export function clock(seconds: number): string {
  const at = new Date(seconds * 1000)
  return `${at.getHours()}:${String(at.getMinutes()).padStart(2, "0")}`
}

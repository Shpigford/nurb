import { expect, it } from "vitest"
import type { BoardState, Circuit } from "./api"
import { codeScreen, drinking, faceOf, happened, liveWords, screenOf, split } from "./board"

const plant: Circuit = {
  devices: [{ called: "clue", name: "CLUE", runs: "clue", pins: [] }, { called: "pump", name: "Submersible pump, 3 V", pins: [] }],
  joins: [{ n: 2, kind: "wire", color: "red", pairs: [["soil.VCC", "clue.3V"]] }, { n: 4, kind: "wire", color: "yellow", signal: "soil", pairs: [["soil.AOUT", "clue.1"]] }],
  programs: [{ device: "clue", code: "thirsty", signals: { soil: "board.P1" } }],
}
const board = (over: Partial<BoardState> & Pick<BoardState, "state">): BoardState => ({ says: "", board: "CLUE", ...over })
const running = (values: Record<string, string>, over: Partial<BoardState> = {}) => board({ state: "running", values, ...over })

it("has one thing to do for every state of the board", () => {
  const offers = (over: Parameters<typeof board>[0]) => {
    const { big, offer } = codeScreen(board(over))
    return [big, "label" in offer ? offer.label : offer.do]
  }
  expect(offers({ state: "no_board" })).toEqual(["Plug the CLUE into this computer.", "wait"])
  expect(offers({ state: "no_board", waited: true })).toEqual(["nurb doesn’t see the board.", "wait"])
  expect(offers({ state: "no_board", last: { why: "gone", says: "" } })).toEqual(["The cable came out.", "wait"])
  expect(offers({ state: "two_boards" })).toEqual(["Two boards are plugged in.", "wait"])
  expect(offers({ state: "other_board" })).toEqual(["This isn’t the CLUE.", "wait"])
  expect(offers({ state: "locked" })).toEqual(["The CLUE has locked its drive.", "wait"])
  expect(offers({ state: "old_python" })).toEqual(["The CLUE needs an update first.", "Update, then put it on"])
  expect(offers({ state: "ready" })).toEqual(["The CLUE is here.", "Put it on the board"])
  expect(offers({ state: "ready", theirs: true })).toEqual(["There’s other code on this board.", "Save it, then put mine on"])
  expect(offers({ state: "ready", last: { why: "gone", says: "" } })).toEqual(["It stopped halfway.", "Try again"])
  expect(offers({ state: "ready", last: { why: "busy", says: "The board doesn't answer. Unplug it." } })).toEqual(["The board doesn’t answer.", "Try again"])
  expect(offers({ state: "ready", last: { why: "not_there", says: "Thirsty needs neopixel." } })).toEqual(["The code can’t run on this board yet.", "fix"])
  expect(offers({ state: "ready", blocked: "That is a short circuit." })).toEqual(["This isn’t ready for the board yet.", "fix"])
  expect(offers({ state: "working", says: "Copying the code" })).toEqual(["Copying. Please leave the cable in.", "Putting it on…"])
  expect(offers({ state: "working", says: "Updating the board. Leave it plugged in" })).toEqual(["Updating the board. Please leave the cable in.", "Putting it on…"])
  expect(offers({ state: "newer_here" })).toEqual(["The CLUE still has the code from before.", "Put it on the board"])
  expect(offers({ state: "running"})).toEqual(["It’s on, and it’s awake.", "next"])
})

it("never promises a copy of what it can't copy, also when it asks something else first", () => {
  const pico = { state: "needs_python", board: "Pico", loses: true } as const
  expect(codeScreen(board(pico)).small).toMatch(/will be gone.*really is a Pico/)
  expect(codeScreen(board({ ...pico, ask: "code", hash: "x" })).small).toMatch(/will be gone/)
  for (const over of [pico, { ...pico, ask: "code", hash: "x" } as const]) expect(codeScreen(board(over)).small).not.toMatch(/saves a copy/)
  expect(codeScreen(board({ state: "other_board", why_not: "nurb doesn't use them yet." })).small).toMatch(/^nurb doesn’t use them yet\. The wires/)
})

it("asks about somebody else's code before anything else goes on", () => {
  const asked = codeScreen(board({ state: "ready", ask: "code", hash: "x", theirs: true }))
  expect(asked).toMatchObject({ question: "code", offer: { do: "put" } })
  expect(asked.small).toContain("saves a copy")
  expect(codeScreen(board({ state: "ready", ask: "project" })).offer.do).toBe("wait")
  expect(codeScreen(board({ state: "no_board", ask: "code" })).question).toBeUndefined()
})

it("never says that code runs before the board has said a word", () => {
  expect(codeScreen(board({ state: "starting" })).big).toBe("The code is on the CLUE.")
  expect(liveWords(board({ state: "starting" }), plant).small).toBe("nurb hasn’t heard from it yet.")
})

it("says the plant's state with the board's own numbers, and none of its own", () => {
  const numbers = { each: "2.0", wait: "600", most: "6" }
  expect(liveWords(running({ state: "thirsty", ...numbers }), plant).small).toBe("It waits 10 minutes after each drink.")
  expect(liveWords(running({ state: "drinking", drank: "1.0", ...numbers }), plant).big).toEqual(["The soil is dry.", "Watering for 1 second."])
  expect(liveWords(running({ state: "stopped for today", ...numbers }), plant).small).toBe("Six drinks a day is the most it gives.")
  for (const state of ["thirsty", "drinking", "stopped for today"]) expect(JSON.stringify(liveWords(running({ soil: "1.42", state }), plant))).not.toMatch(/\d|Six/)
  expect(liveWords(running({ state: "can't feel: is the sensor's wire loose?", pump: "off" }), plant)).toEqual({ big: ["It can’t feel the soil."], small: "The yellow wire is probably loose. The pump is off.", wire: 4, offer: "wire" })
  expect(liveWords(running({ state: "is a wire loose?" }), plant).small, "nobody said so").not.toMatch(/pump/)
  for (const state of ["__proto__", "constructor"]) expect(typeof codeScreen(running({ state })).small).toBe("string")
  expect(liveWords(running({ state: "waving" }), plant)).toEqual({ big: ["Waving"], small: "That’s what the CLUE says." })
  expect(liveWords(running({}), plant).small).toBe("This code doesn’t tell nurb what it feels or does.")
})

it("says what the box still does, only when that is what changed", () => {
  const newer = (changes: [number, number][]) => liveWords(board({ state: "newer_here", values: { each: "2.0", state: "happy" }, changes }), plant)
  expect(newer([[2, 1]]).big).toEqual(["The box still waters for 2 seconds."])
  expect(newer([[600, 300]]).big).toEqual(["The CLUE still has the code from before."])
  expect(newer([[2, 1]]).offer).toBe("put")
  expect(happened({ at: 0, is: "learned", was: 2, now: 1 })).toBe("Learned to water less")
  expect(happened({ at: 0, is: "learned" })).toBe("Got your change")
})

it("splits a sentence from the rest, and not at a version", () => {
  expect(split("The board doesn't answer. Press it. Twice.")).toEqual(["The board doesn’t answer.", "Press it. Twice."])
  expect(split("It has 9.2 on it")).toEqual(["It has 9.2 on it", ""])
})


it("shows the real screen's face on the model, and water only in the one tube there is", () => {
  const drawn: Circuit = { ...plant, devices: [{ called: "clue", name: "CLUE", piece: "4", screen: [29.4, 26.6], pins: [] }, { called: "pump", name: "Submersible pump", piece: "6", pins: [] }] }
  const drinks = running({ state: "drinking", drank: "2.0", drinks: "3" })
  expect(screenOf(drinks, drawn)).toMatchObject({ piece: 4, size: [29.4, 26.6] })
  expect(screenOf(running({ state: "waving" }), drawn), "a face nobody described").toBeNull()
  expect(screenOf(board({ state: "no_board", values: { state: "happy" } }), drawn)).toBeNull()
  expect(faceOf({ ...drawn, devices: [drawn.devices[0]] }, "happy"), "a program for something else").toBeNull()
  const pieces = [{ part: "face", index: 0 }, { part: "", index: 4 }, { part: "", index: 6 }, { part: "", index: 7 }]
  const tube = { printed: 1, rows: [{ how: "bought" as const, name: "Soft tube, 30 cm", count: 1 }] }
  expect(drinking(drinks, drawn, tube, pieces)).toEqual({ piece: 7, from: 6, seconds: 2, key: "3" })
  expect(drinking(running({ state: "happy", drank: "2.0" }), drawn, tube, pieces)).toBeNull()
  expect(drinking(drinks, drawn, tube, [...pieces, { part: "", index: 8 }]), "two things it could be").toBeNull()
  expect(drinking(drinks, drawn, null, pieces)).toBeNull()
})

it("points at the sensor's wire when it can't feel, wherever the pump's comes in the list", () => {
  const pump = { n: 1, kind: "wire" as const, color: "white", signal: "pump", drives: true, pairs: [["cable.white", "pico.GP15"]] as [string, string][] }
  const said = liveWords(running({ state: "wire?" }), { ...plant, joins: [pump, ...plant.joins] })
  expect(said).toMatchObject({ small: "The yellow wire is probably loose.", wire: 4, offer: "wire" })
})

it("says hours when it waits for hours", () => {
  expect(liveWords(running({ state: "thirsty", wait: "21660" }), plant).small).toBe("It waits about 6 hours after each drink.")
  expect(liveWords(running({ state: "thirsty", wait: "1800" }), plant).small).toBe("It waits 30 minutes after each drink.")
})

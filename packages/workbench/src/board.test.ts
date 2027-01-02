import { expect, it } from "vitest"
import type { BoardState, Circuit } from "./api"
import { codeScreen, drinking, faceOf, happened, liveWords, measured, ownWords, screenOf, split } from "./board"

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
  expect(offers({ state: "other_design", other: "seed box" })).toEqual(["This CLUE has the code of your seed box.", "Put this code on it instead"])
  expect(offers({ state: "old_python" })).toEqual(["The CLUE needs an update first.", "Update, then put it on"])
  expect(offers({ state: "ready" })).toEqual(["The CLUE is here.", "Put it on the board"])
  expect(offers({ state: "ready", theirs: true })).toEqual(["There’s other code on this board.", "Save it, then put mine on"])
  expect(offers({ state: "ready", last: { why: "gone", says: "" } })).toEqual(["It stopped halfway.", "Try again"])
  expect(offers({ state: "ready", last: { why: "busy", says: "The board doesn't answer. Unplug it." } })).toEqual(["The board doesn’t answer.", "Try again"])
  expect(offers({ state: "ready", last: { why: "not_there", says: "Thirsty needs neopixel." } })).toEqual(["The code can’t run on this board yet.", "fix"])
  expect(offers({ state: "ready", blocked: "That is a short circuit." })).toEqual(["This isn’t ready for the board yet.", "fix"])
  expect(offers({ state: "working", says: "Keeping a copy of what is on the board" })[0]).toBe("Updating the board. Please leave the cable in.")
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
  expect(codeScreen(board({ state: "other_board", bare: true, says: "The CLUE needs CircuitPython first. Its maker's website says how." })).big).toBe("The CLUE needs CircuitPython first.")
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
  expect(liveWords(running({ state: "waving" }), plant)).toEqual({ big: ["Waving."], small: "That’s what the CLUE says." })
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

it("lets every other project speak for itself, and says nothing about soil", () => {
  const mailbox: Circuit = { devices: [{ called: "pico", name: "Raspberry Pi Pico H", runs: "raspberry_pi_pico", pins: [] }, { called: "door", name: "Magnetic door switch", pins: [] }], joins: [{ n: 3, kind: "wire", signal: "door", pairs: [["door.A", "pico.GP10"]] }], programs: [{ device: "pico", code: "mail", signals: { door: "board.GP10" } }] }
  const says = (state: string, circuit = mailbox) => liveWords(running({ state }), circuit)
  expect(says("too_warm")).toEqual({ big: ["Too warm."], small: "That’s what the CLUE says." })
  expect(says("wire_loose?")).toEqual({ big: ["Wire loose?"], small: "That’s what the CLUE says. Check that its wires and plugs sit tight." })
  // It is open most of the time, and points at no wire.
  expect(says("open_or_wire_loose")).toEqual({ big: ["Open or wire loose."], small: "That’s what the CLUE says." })
  expect(says("check_motion_wire").small).toBe("That’s what the CLUE says.")
  const fountain: Circuit = { ...mailbox, devices: [...mailbox.devices, { called: "pump", name: "Submersible pump", pins: [] }] }
  for (const state of ["happy", "thirsty", "drinking", "no wire", "is the glass empty?", "stopped for today", "learning air"]) for (const circuit of [mailbox, fountain]) {
    expect(JSON.stringify(says(state, circuit))).not.toMatch(/soil|sensor|drinks|Watering|marked B/)
    expect(codeScreen(running({ state }), false, circuit).big).toBe("It’s on, and it’s awake.")
    expect(faceOf(circuit, state)).toBeNull()
  }
  expect(liveWords(board({ state: "newer_here", values: { each: "2.0" }, changes: [[2, 1]] }), mailbox).big).toEqual(["The CLUE still has the code from before."])
  expect(happened({ at: 0, is: "learned", was: 2, now: 1 }, false)).toBe("Got your change")
})

it("starts a stopped pump again the way its own program does", () => {
  const stopped = (again?: string | null) => liveWords(running({ state: "is the glass empty?" }), plant, again).small
  expect(stopped("Fill the glass, unplug USB and plug it in again, and it goes on.")).toBe("Is the glass empty? Fill the glass, unplug USB and plug it in again, and it goes on.")
  expect(stopped()).toBe("Is the glass empty? Fill it, and ask in the chat how to start it again.")
  // A button B is only spoken of where there is one.
  const pico = { ...plant, devices: [{ called: "pico", name: "Pico", runs: "raspberry_pi_pico", pins: [] }, plant.devices[1]] }
  const learning = running({ state: "learning air" })
  expect([liveWords(learning, plant).small, liveWords(learning, { ...pico, programs: [{ ...plant.programs[0], signals: { button_b: "board.GP17" } }] }).small].every((small) => small.includes("marked B"))).toBe(true)
  expect(liveWords(learning, pico).small).toBe("That’s what the CLUE says.")
})

it("names a number and its unit from the program's own word", () => {
  expect(measured("temp_c", "-18.0")).toEqual({ name: "Temp", value: "−18.0 °C" })
  expect(measured("cm", "61")).toEqual({ name: "Distance", value: "61 cm" })
  expect(measured("warm_minutes", "3")).toEqual({ name: "Warm minutes", value: "3" })
  // A program may call a number anything.
  expect(["constructor", "a_constructor", "_", "_c"].map((name) => measured(name, "3"))).toEqual([{ name: "Constructor", value: "3" }, { name: "A constructor", value: "3" }, { name: "_", value: "3" }, { name: "_c", value: "3 °C" }])
  expect([measured("c", "3"), measured("barks", "12")]).toEqual([{ name: "C", value: "3" }, { name: "Barks", value: "12" }])
})

it("shows a project's own sentence as the project's, with the board's numbers, and only for that state", () => {
  const fox: Circuit = { devices: [{ called: "pico", name: "Pico", runs: "raspberry_pi_pico", pins: [] }], joins: [], programs: [{ device: "pico", code: "guard", signals: {}, says: { guarding: "The fox is watching the cookies.", listening: "It heard {barks} so far.", "wire loose": "Its plug may be loose." }, numbers: { barks: ["Dog", "barks"] } }] }
  expect(liveWords(running({ state: "guarding" }), fox)).toEqual({ big: ["“The fox is watching the cookies.”"], small: "This project’s words for “guarding”." })
  expect(ownWords(fox, { state: "listening", barks: "12" })).toBe("“It heard 12 barks so far.”")
  expect(liveWords(running({ state: "listening", barks: "none" }), fox).big, "without its number").toEqual(["Listening."])
  expect(ownWords(fox, { state: "Wire_loose?" })).toBe("“Its plug may be loose.”")
  for (const state of ["alarm", "constructor", "__proto__", "?"]) expect(ownWords(fox, { state })).toBeNull()
  expect(measured("barks", "12", fox)).toEqual({ name: "Dog", value: "12 barks" })
  expect(measured("constructor", "1", fox).name).toBe("Constructor")
  // In the person's own project it stands alone.
  const mine = { ...fox, programs: [{ ...fox.programs[0], own: true }] }
  expect(liveWords(running({ state: "listening", barks: "12" }), mine)).toEqual({ big: ["It heard 12 barks so far."], small: "" })
  expect(liveWords(running({ state: "alarm" }), mine).small).toBe("That’s what the CLUE says.")
  // What nurb says of the board itself stays nurb's.
  expect(liveWords(board({ state: "stopped", says: "The program ended.", values: { state: "guarding" } }), fox).big).toEqual(["The program ended."])
})

it("keeps what nurb knows of a plant beside the plant's own sentence", () => {
  const own: Circuit = { ...plant, programs: [{ ...plant.programs[0], says: { drinking: "The plant is getting a drink.", "wire loose": "It can’t feel anything." } }] }
  expect(liveWords(running({ state: "drinking", drank: "2.0", wait: "600" }), own)).toMatchObject({ big: ["“The plant is getting a drink.”"], small: "This project’s words for “drinking”. Watering for 2 seconds. Then it waits 10 minutes and feels again." })
  expect(liveWords(running({ state: "wire_loose" }), own)).toMatchObject({ small: "This project’s words for “wire loose”. The yellow wire is probably loose.", wire: 4, offer: "wire" })
})

it("says a unit once, also when the design wrote it into its sentence", () => {
  const values = { state: "on", temp_f: "-2.2", full_percent: "40", far_cm: "61", lid_volts: "3", barks: "3" }
  for (const [sentence, comes] of [
    ["The freezer is at {temp_f} °F.", "The freezer is at −2.2 °F."], ["The freezer is at {temp_f}.", "The freezer is at −2.2 °F."], ["{temp_f}°F in there.", "−2.2°F in there."],
    ["{full_percent}% full", "40% full"], ["{temp_f}, {far_cm} cm away.", "−2.2 °F, 61 cm away."], ["{lid_volts} Volts", "3 V Volts"], ["{barks} barks", "3 barks"], ["{temp_f} °C", "−2.2 °F °C"],
  ])
    expect(ownWords({ ...plant, programs: [{ ...plant.programs[0], own: true, says: { on: sentence } }] }, values)).toBe(comes)
})

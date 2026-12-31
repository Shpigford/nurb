/**
 * What a part without a title is called where a person reads it: holder_calipers is "Calipers holder". Only what is shown:
 * the file keeps its name, and a title wins. The engine has the same words in `engine/src/nurb/part_names.py`, and
 * `engine/tests/part_names.json` holds them together, so change both.
 */
const set = (words: string) => new Set(words.split(" "))
const KINDS = set("holder hook mount bin shelf rack stand hanger bracket clip tray")
const PIECES = set("plate lid base body arm cover insert spacer pin screw half frame foot cap door panel wall side top bottom front back end set test coupon")
const JOINING = set("for with and of to on in without from")
const CAPITALS = set("ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb sd ssd tpu tv ups usb vesa vhb wifi xl xxl")
const SIZE = /^(v?\d+(x\d*)*(mm|cm|in)?|[a-z])$/

export function partWords(name: string): string {
  let words = name.split("_").filter(Boolean)
  let after = words.length
  while (after > 1 && SIZE.test(words[after - 1])) after--
  const sizes = words.splice(after)
  const [kind, ...rest] = words
  if (rest.length && KINDS.has(kind) && !words.some((word) => JOINING.has(word)) && !(rest.length === 1 && (KINDS.has(rest[0]) || PIECES.has(rest[0])))) words = [...rest, kind]
  const said = [...words, ...sizes].map((word) => (word === "wifi" ? "Wi-Fi" : CAPITALS.has(word) || /^m\d+$/.test(word) ? word.toUpperCase() : word)).join(" ")
  return said.charAt(0).toUpperCase() + said.slice(1)
}

/** The same inside a sentence, where only what is always written in capitals keeps them. */
export const partInside = (name: string) => partWords(name).replace(/^[A-Z](?=[a-z]|\s|$)(?!i-)/, (first) => first.toLowerCase())

/** The name of a saved size: one from a file is said like a part's, and what a person typed stays. */
export const sizeName = (name: string) => (/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(name) ? partWords(name) : name)

/**
 * What a part without a title is called where a person reads it: usb_hub_mount is "USB hub mount". Only what is shown:
 * the file keeps its name, and a title wins. The engine has the same words in `engine/src/nurb/part_names.py`, and
 * `engine/tests/part_names.json` holds them together, so change both.
 */
const CAPITALS = new Set("ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split(" "))

export function partWords(name: string): string {
  const said = name.split("_").filter(Boolean).map((word) => (word === "wifi" ? "Wi-Fi" : CAPITALS.has(word) || /^m\d+$/.test(word) ? word.toUpperCase() : word)).join(" ")
  return said.charAt(0).toUpperCase() + said.slice(1)
}

/** The same inside a sentence, where only what is always written in capitals keeps them. */
export const partInside = (name: string) => partWords(name).replace(/^[A-Z](?=[a-z]|\s|$)(?!i-)/, (first) => first.toLowerCase())

/** The name of a saved size: one from a file is said like a part's, and what a person typed stays. */
export const sizeName = (name: string) => (/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(name) ? partWords(name) : name)

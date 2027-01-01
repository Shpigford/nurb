/** Pictures a second, and the only clock in the file. */
export const RATE = 30

const text = (said: string) => Uint8Array.from(said, (one) => one.charCodeAt(0))
const u16 = (...all: number[]) => all.flatMap((n) => [(n >> 8) & 255, n & 255])
const u32 = (...all: number[]) => all.flatMap((n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255])
const zeros = (n: number) => new Array<number>(n).fill(0)
const EVEN = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)

function box(kind: string, ...inside: (number[] | Uint8Array)[]): Uint8Array {
  const long = inside.reduce((sum, one) => sum + one.length, 8)
  const out = new Uint8Array(long)
  out.set(u32(long))
  out.set(text(kind), 4)
  let at = 8
  for (const one of inside) {
    out.set(one, at)
    at += one.length
  }
  return out
}

/** How the colors are to be read: BT.709's, with its own curve or sRGB's, and the matrix that the encoder made them with. */
export interface Colors {
  /** 13 is sRGB, which a page shows exactly as its own colors. 1 is what every app and site expects of a video. */
  curve: 1 | 13
  /** 1 is BT.709, 6 is BT.601. Edge's encoder uses that one, whatever the size. */
  matrix: 1 | 6
}

/**
 * Everything before the pictures. It follows from what is given here and nothing else: no time, no name of a program or a
 * computer. The site puts it together again and compares (`published.film_head`, docs/people/PROTOCOL.md), so change all three.
 */
export function head(w: number, h: number, sps: Uint8Array, pps: Uint8Array, sizes: number[], keys: number[], { curve, matrix }: Colors): Uint8Array {
  const count = sizes.length
  const avcC = box("avcC", [1, sps[1], sps[2], sps[3], 0xff, 0xe1, ...u16(sps.length)], sps, [1, ...u16(pps.length)], pps, sps[1] === 100 ? [0xfd, 0xf8, 0xf8, 0] : [])
  // In the usual range. WebKit says "full range" of the same picture, and then players show it washed out.
  const avc1 = box("avc1", zeros(6), u16(1), zeros(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), zeros(32), u16(24, 0xffff), avcC, box("colr", text("nclx"), u16(1, curve, matrix), [0]))
  const table = (first: number) => box("stbl", box("stsd", u32(0, 1), avc1), box("stts", u32(0, 1, count, 1)), box("stss", u32(0, keys.length, ...keys)), box("stsc", u32(0, 1, 1, count, 1)), box("stsz", u32(0, 0, count, ...sizes)), box("stco", u32(0, 1, first)))
  const moov = (first: number) => box("moov",
    box("mvhd", u32(0, 0, 0, RATE, count, 0x10000), u16(0x100), zeros(10), EVEN, zeros(24), u32(2)),
    box("trak",
      box("tkhd", u32(3, 0, 0, 1, 0, count), zeros(16), EVEN, u32(w * 65536, h * 65536)),
      box("mdia",
        box("mdhd", u32(0, 0, 0, RATE, count), u16(0x55c4, 0)),
        box("hdlr", u32(0, 0), text("vide"), zeros(13)),
        box("minf", box("vmhd", u32(1, 0, 0)), box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))), table(first)))))
  const ftyp = box("ftyp", text("isom"), u32(0x200), text("isomiso2avc1mp41"))
  const before = ftyp.length + moov(0).length + 8
  const out = new Uint8Array(before)
  out.set(ftyp)
  out.set(moov(before), ftyp.length)
  out.set(u32(sizes.reduce((sum, one) => sum + one, 8)), before - 8)
  out.set(text("mdat"), before - 4)
  return out
}

/** The parameter sets in the encoder's `description` (an avcC). */
export function setsOf(description: Uint8Array): [sps: Uint8Array, pps: Uint8Array] {
  const long = (at: number) => (description[at] << 8) | description[at + 1]
  const sps = description.slice(8, 8 + long(6))
  const at = 8 + sps.length
  if ((description[5] & 31) !== 1 || description[at] !== 1) throw new Error("the video has more than one set of parameters")
  return [sps, description.slice(at + 3, at + 3 + long(at + 1))]
}

/** The parameters with these colors in them, and the matrix they had. Chrome goes by this place and Safari by the head, so both say the same. */
export function colored(sps: Uint8Array, curve: Colors["curve"], otherwise: Colors["matrix"] = 1): { sps: Uint8Array; matrix: Colors["matrix"] } {
  // Three bytes in the middle of others mean something else in H.264, so a 3 stands between them there.
  const plain: number[] = []
  sps.forEach((one, i) => void (one === 3 && i > 1 && !sps[i - 1] && !sps[i - 2] ? 0 : plain.push(one)))
  let bits = plain.slice(4).map((one) => one.toString(2).padStart(8, "0")).join("")
  let at = 0
  const u = (n: number) => parseInt(bits.slice(at, (at += n)) || "0", 2)
  const ue = () => {
    const zeros = bits.indexOf("1", at) - at
    at += zeros
    return u(zeros + 1) - 1
  }
  ue()
  if (plain[1] === 100) for (const read of [ue, ue, ue, () => u(1), () => u(1)]) read()
  ue()
  if (ue() === 0) ue()
  for (const read of [ue, () => u(1), ue, ue]) read()
  if (!u(1)) throw new Error("the video isn't made of whole pictures")
  u(1)
  if (u(1)) for (let side = 0; side < 4; side++) ue()
  const more = at
  let matrix = otherwise
  // Without its last 1 and what fills the byte.
  const end = bits.lastIndexOf("1")
  let [before, after] = ["00", "000000"]
  if (u(1)) {
    const from = at
    if (u(1) && u(8) === 255) u(32)
    if (u(1)) u(1)
    before = bits.slice(from, at)
    if (u(1)) {
      u(4)
      if (u(1)) {
        u(16)
        matrix = u(8) === 1 ? 1 : 6
      }
    }
    after = bits.slice(at, end)
  }
  const byte = (n: number) => n.toString(2).padStart(8, "0")
  bits = `${bits.slice(0, more)}1${before}11010${"1"}${byte(1)}${byte(curve)}${byte(matrix)}${after}1`
  bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, "0")
  const out = plain.slice(0, 4)
  let zeros = 0
  for (let i = 0; i < bits.length; i += 8) {
    const one = parseInt(bits.slice(i, i + 8), 2)
    if (zeros === 2 && one <= 3) {
      out.push(3)
      zeros = 0
    }
    out.push(one)
    zeros = one ? 0 : zeros + 1
  }
  return { sps: Uint8Array.from(out), matrix }
}

/** Only the picture itself, slices of kind 1 and 5. An encoder can put notes beside it, like its name and its settings. */
export function pictureOf(chunk: Uint8Array): { data: Uint8Array; key: boolean } {
  const view = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength)
  const kept: Uint8Array[] = []
  let key = false
  for (let at = 0; at < chunk.length; ) {
    const next = at + 4 + view.getUint32(at)
    const kind = chunk[at + 4] & 31
    if (kind === 1 || kind === 5) kept.push(chunk.subarray(at, next))
    key ||= kind === 5
    at = next
  }
  const data = new Uint8Array(kept.reduce((sum, one) => sum + one.length, 0))
  kept.reduce((at, one) => (data.set(one, at), at + one.length), 0)
  return { data, key }
}

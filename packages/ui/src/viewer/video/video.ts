import { GRADES } from "../steps/grade"
import lockup from "../../../brand/nurb-lockup.svg?raw"
import { isDark } from "../../theme"
import { StepStage, type Room } from "../steps/stage"
import { turn } from "../turn"
import { Thing } from "../steps/thing"
import { inOut, span, type Told } from "../steps/way"
import { framed, inside } from "./frame"
import { colored, head, pictureOf, RATE, setsOf } from "./mp4"
import { OPENS, wordOf } from "./pace"

export type VideoShape = "wide" | "upright" | "square"
/** Half of the video's pixels, so lines and letters are as thick as on a sharp screen. `room` is where the thing goes: under the words, and above "Made with nurb". */
const SHAPES: Record<VideoShape, { w: number; h: number; room: Room; words: [number, number]; letters: number; mark: { size: number; low: number; right: boolean } }> = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: true } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: false } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: true } },
}
/** 1080 pixels on the short side, or 720 for a slow computer and for a project's page. */
export type VideoSize = 1080 | 720
/** Bits a second. An encoder takes them as a hint. */
const BITS = { 1080: 4e6, 720: 2e6 }
/** For a page that somebody opens on a phone. With half of it a Mac's encoder saves on the ground of whole pictures, and it gets a purple edge. */
const PAGE = 1e6
/** Seconds that the finished thing stands at the end there, where nothing else comes. */
const HOLDS = 2
const CODEC = "avc1.640028"
/** Frames the encoder may be behind. */
const BEHIND = 4
/** The share of the work that is over once every moment has its frame. */
const FRAMING = 0.15
const FONT = `Satoshi, "Instrument Sans", system-ui, sans-serif`

export interface VideoWish {
  shape: VideoShape
  title: string
  /** Ends with "Made with nurb", which is for the ones that somebody sends around. */
  made: boolean
  size?: VideoSize
  /** For a project's page: much smaller, and never larger than this many bytes. */
  most?: number
  /** For a dark page. Without it, as this page is. */
  dark?: boolean
  signal?: AbortSignal
  /** From 0 to 1. */
  progress?: (done: number) => void
}

const wanted = (shape: VideoShape, size: VideoSize, bitrate: number, hurry = false): VideoEncoderConfig => ({ codec: CODEC, width: (SHAPES[shape].w * size) / 540, height: (SHAPES[shape].h * size) / 540, bitrate, framerate: RATE, latencyMode: hurry ? "realtime" : "quality", avc: { format: "avc" } })

/** Longer than this for a few pictures, and nobody would wait for a whole video. */
const TRIES = 20_000
let able: Promise<boolean> | null = null
/** Whether this computer's web view can make a video that every site takes. On Linux that hangs on what is installed. Found out once. */
export const canMakeVideo = (): Promise<boolean> => (able ??= tryIt().catch(() => false))

async function tryIt(): Promise<boolean> {
  if (typeof VideoEncoder === "undefined") return false
  // WebKitGTK 2.50 on Ubuntu 22.04 freezes the page for good when this is the first thing its media part is asked. Any other question starts that part properly.
  if (typeof MediaRecorder === "undefined") document.createElement("video").canPlayType("video/mp4")
  else MediaRecorder.isTypeSupported("video/mp4")
  const config = wanted("upright", 1080, BITS[1080])
  if (!(await VideoEncoder.isConfigSupported(config)).supported) return false
  // A yes there is no proof, so it makes a few real pictures as large as they come.
  const canvas = Object.assign(document.createElement("canvas"), { width: config.width, height: config.height })
  const pen = canvas.getContext("2d", { alpha: false })!
  return new Promise<boolean>((done) => {
    let [came, sets] = [0, false]
    const encoder = new VideoEncoder({
      output: (_, meta) => {
        came++
        sets ||= !!meta?.decoderConfig?.description
      },
      error: () => end(false),
    })
    const timer = setTimeout(() => end(false), TRIES)
    const end = (can: boolean) => {
      clearTimeout(timer)
      if (encoder.state !== "closed") encoder.close()
      done(can)
    }
    try {
      encoder.configure(config)
      for (let n = 0; n < 3; n++) {
        pen.fillStyle = ["#e5f0fb", "#fe4f2d", "#141a22"][n]
        pen.fillRect(0, 0, canvas.width, canvas.height)
        const frame = new VideoFrame(canvas, { timestamp: timeOf(n), duration: timeOf(1) })
        encoder.encode(frame, { keyFrame: n === 0 })
        frame.close()
      }
      encoder.flush().then(() => end(sets && came === 3), () => end(false))
    } catch {
      end(false)
    }
  })
}

const timeOf = (n: number) => Math.round((n * 1e6) / RATE)

/** The film of a thing for one shape: how long it is, and a way to draw any moment of it. Light or dark as the page is. */
export async function videoOf(told: Told, numbers: ArrayBuffer, order: string[], { shape, title, made, size = 1080, most, dark, signal, progress }: VideoWish) {
  const sharp = size / 540
  const night = dark ?? isDark()
  const { w, h, room, words, letters, mark } = SHAPES[shape]
  const thing = new Thing(told, numbers, order, null, () => night)
  thing.wearOwn()
  const host = document.createElement("div")
  host.style.cssText = `position:fixed;left:-9999px;top:0;width:${w}px;height:${h}px`
  let stage: StepStage | null = null
  let lost = false
  const dispose = () => {
    stage?.dispose()
    thing.dispose()
    host.remove()
  }
  try {
    await thing.prepare([...new Set([...thing.needs(), ...thing.film.flatMap((step) => thing.needs(step))])])
    signal?.throwIfAborted()
    document.body.append(host)
    const it = (stage = new StepStage(host, () => host, thing, { state: () => {}, film: () => {}, lost: () => (lost = true) }, GRADES[0], most ? 2 : sharp))
    await turn()
    signal?.throwIfAborted()
    const { marks: starts, end } = it.film
    const seconds = most ? end + HOLDS : it.film.seconds
    const beatAt = (t: number) => (t >= end ? starts.length : starts.filter((from) => t >= from).length - 1)
    const says = thing.film.map(wordOf)
    const ink = getComputedStyle(document.documentElement)
    // The page's own colors, unless the video is for another page.
    const color = (name: string, light: string, dark: string) => (night !== isDark() ? "" : ink.getPropertyValue(`--color-${name}`).trim()) || (night ? dark : light)
    // On a project's page it stands on the page's own ground, which PROTOCOL.md names.
    const [ground, black, soft] = [most ? (night ? "#141a22" : "#e5f0fb") : color("stage", "#e5f0fb", "#0e1218"), color("ink", "#121821", "#edf1f6"), color("on-stage-muted", "#556174", "#8f9bad")]
    const logo = new Image()
    logo.src = `data:image/svg+xml,${encodeURIComponent(lockup.replace('fill="#121821"', `fill="${black}"`))}`
    await Promise.all([logo.decode(), document.fonts.load(`700 30px Satoshi`), document.fonts.load(`500 15px "Instrument Sans"`)])
    const at = await framed(seconds, room, (t, into) => {
      progress?.((t / seconds) * FRAMING)
      it.still(t, into, false)
      return it.reach()
    }, async () => {
      await turn()
      signal?.throwIfAborted()
    })

    const canvas = document.createElement("canvas")
    canvas.width = w * sharp
    canvas.height = h * sharp
    const pen = canvas.getContext("2d", { alpha: false })!
    const say = (text: string, much: number, lift = 0) => {
      if (!text || much <= 0) return
      pen.globalAlpha = much
      pen.fillStyle = black
      pen.font = `700 ${letters}px ${FONT}`
      pen.fillText(text, words[0], words[1] + lift, w - words[0] * 2)
      pen.globalAlpha = 1
    }
    /** What is cut off fades into the ground before the picture's edge, and never comes under the words. */
    const fadeOut = ({ left, top, width, height }: Room, cut: boolean[]) => {
      const over = Math.min(width, height) * 0.14
      const rows: [number, number, number, number, number, number][] = [[left, 0, left + over, 0, 0, left + over], [0, top, 0, top + over, 0, top + over], [left + width, 0, left + width - over, 0, left + width - over, w], [0, top + height, 0, top + height - over, top + height - over, h]]
      rows.forEach(([x0, y0, x1, y1, from, to], n) => {
        if (!cut[n]) return
        const paint = pen.createLinearGradient(x0, y0, x1, y1)
        paint.addColorStop(0, ground)
        paint.addColorStop(1, `${ground}00`)
        pen.fillStyle = paint
        if (n % 2) pen.fillRect(0, from, w, to - from)
        else pen.fillRect(from, 0, to - from, h)
      })
    }
    const draw = (t: number, ends = made) => {
      it.still(t, at(t), false)
      it.still(t, inside(room, at(t), it.reach()))
      if (lost) throw new Error("the graphics chip was taken away")
      pen.setTransform(sharp, 0, 0, sharp, 0, 0)
      pen.fillStyle = ground
      pen.fillRect(0, 0, w, h)
      pen.globalAlpha = it.faint
      pen.drawImage(it.canvas, 0, 0, w, h)
      pen.globalAlpha = 1
      fadeOut(it.reach(), it.cut)
      const n = beatAt(t)
      if (n < 0) say(title, 1 - span(t, OPENS - 0.2, OPENS))
      else if (n < starts.length) {
        const comes = says[n - 1] === says[n] ? 1 : inOut(span(t, starts[n] + 0.05, starts[n] + 0.3))
        say(says[n], Math.min(comes, says[n + 1] === says[n] ? 1 : 1 - span(t, (starts[n + 1] ?? end) - 0.12, starts[n + 1] ?? end)), (1 - comes) * 8)
      } else say(title, inOut(span(t, end + 0.5, end + 0.95)))
      if (!ends || n < starts.length) return
      const before = "Made with"
      pen.globalAlpha = inOut(span(t, end + 1.1, end + 1.6))
      pen.font = `500 ${mark.size}px "Instrument Sans", system-ui, sans-serif`
      pen.fillStyle = soft
      const [wide, gap] = [mark.size * 4.8, mark.size * 0.55]
      const long = pen.measureText(before).width + gap + wide
      const x = mark.right ? w - words[0] - long : words[0]
      pen.fillText(before, x, mark.low)
      pen.drawImage(logo, x + long - wide, mark.low - wide * 0.2, wide, (wide * 46) / 166)
      pen.globalAlpha = 1
    }
    return { canvas, seconds, draw, says, reach: () => it.reach(), dispose }
  } catch (error) {
    dispose()
    throw error
  }
}

/** Makes the video, an mp4 with H.264, on this computer. */
export async function makeVideo(told: Told, numbers: ArrayBuffer, order: string[], wish: VideoWish): Promise<Blob> {
  const { signal, progress, shape, size = 1080, most } = wish
  const video = await videoOf(told, numbers, order, wish)
  const frames = Math.round(video.seconds * RATE)
  const draw = async (bitrate: number, hurry: boolean) => {
    const parts: Uint8Array[] = []
    const keys: number[] = []
    let sets: [Uint8Array, Uint8Array] | null = null
    let space: string | null | undefined
    let failed: unknown = null
    let mixed = false
    const encoder = new VideoEncoder({
      output: (chunk, meta) => {
        try {
          const given = meta?.decoderConfig?.description
          if (given) sets ??= setsOf(ArrayBuffer.isView(given) ? new Uint8Array(given.buffer, given.byteOffset, given.byteLength) : new Uint8Array(given as ArrayBuffer))
          space ??= meta?.decoderConfig?.colorSpace?.matrix
          mixed ||= Math.round((chunk.timestamp * RATE) / 1e6) !== parts.length
          const bytes = new Uint8Array(chunk.byteLength)
          chunk.copyTo(bytes)
          const { data, key } = pictureOf(bytes)
          parts.push(data)
          if (key) keys.push(parts.length)
        } catch (error) {
          failed ??= error
        }
      },
      error: (error) => void (failed ??= error),
    })
    try {
      encoder.configure(wanted(shape, size, bitrate, hurry))
      for (let n = 0; n < frames; n++) {
        video.draw(n / RATE)
        const frame = new VideoFrame(video.canvas, { timestamp: timeOf(n), duration: timeOf(1) })
        encoder.encode(frame, { keyFrame: n % (RATE * (most ? 10 : 2)) === 0 })
        frame.close()
        do {
          await turn()
          signal?.throwIfAborted()
          if (failed) throw failed
        } while (encoder.encodeQueueSize > BEHIND)
        progress?.(FRAMING + ((1 - FRAMING) * (n + 1)) / frames)
      }
      await encoder.flush()
      if (failed) throw failed
      if (!sets || parts.length !== frames) throw new Error(`the encoder gave ${parts.length} of ${frames} pictures${sets ? "" : " and no parameters"}`)
    } finally {
      if (encoder.state !== "closed") encoder.close()
    }
    if (mixed) return null
    const [given, pps] = sets as [Uint8Array, Uint8Array]
    // The page draws sRGB, so there a video in it has the very colors of the page around it.
    const curve = most ? 13 : 1
    const { sps, matrix } = colored(given, curve, space === "smpte170m" ? 6 : 1)
    const start = head(video.canvas.width, video.canvas.height, sps, pps, parts.map((one) => one.length), keys, { curve, matrix })
    return new Blob([start, ...parts] as BlobPart[], { type: "video/mp4" })
  }
  try {
    let bitrate = most ? PAGE : BITS[size]
    for (let tries = 0; tries < 4; tries++) {
      // An encoder that takes its time may send pictures in another order, and the file has no room for that.
      const made = (await draw(bitrate, false)) ?? (await draw(bitrate, true))
      if (!made) break
      if (!most || made.size <= most) return made
      bitrate *= (most / made.size) * 0.7
    }
    throw new Error("this computer's encoder can't make the video")
  } finally {
    video.dispose()
  }
}

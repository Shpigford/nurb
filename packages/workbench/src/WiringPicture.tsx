import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { useIsDark } from "@nurb/ui"
import { fetchWay, type WireWay } from "./api"
import { edgeOn } from "./WireList"

/** Sizes in steps, so a window that moves by a pixel doesn't ask for a new picture. */
const STEP = 16
const PAUSE = 150
/** How long a wire takes from its own end to where it goes. */
const DRAWS = 0.42

export const sized = (src: string, { w, h }: { w: number; h: number }) => `${src}&w=${w}&h=${h}`

/**
 * A picture the engine lays out for the room it gets. The one before stays until the next is here, so the map
 * stands still while somebody goes from wire to wire.
 */
export default function WiringPicture({ src, alt, failed, way, onDrawn, onSize, onError }: {
  src: string
  /** Where the way of this step's wire is, to draw it once, the way the hand goes. */
  way?: string
  onDrawn?: () => void
  alt: string
  failed: boolean
  onSize?: (size: { w: number; h: number }) => void
  onError: () => void
}) {
  const room = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [shown, setShown] = useState<{ src: string; alt: string; w: number; h: number } | null>(null)
  // The map without this wire, and the wire on its way over it.
  const [drawing, setDrawing] = useState<{ bare: string; way: WireWay; w: number; h: number } | null>(null)
  const still = useReducedMotion() === true
  const dark = useIsDark()
  const heard = useRef({ onSize, onError, onDrawn, way: still ? undefined : way })
  heard.current = { onSize, onError, onDrawn, way: still ? undefined : way }
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const measure = () => {
      const box = room.current
      if (!box?.clientWidth || !box.clientHeight) return
      const next = { w: Math.floor(box.clientWidth / STEP) * STEP, h: Math.floor(box.clientHeight / STEP) * STEP }
      setSize((was) => (was?.w === next.w && was.h === next.h ? was : next))
      heard.current.onSize?.(next)
    }
    measure()
    const watch = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(measure, PAUSE)
    })
    watch.observe(room.current!)
    return () => {
      clearTimeout(timer)
      watch.disconnect()
    }
  }, [])
  const wanted = size && sized(src, size)
  useEffect(() => {
    if (!wanted || !size) return
    let live = true
    const images: HTMLImageElement[] = []
    const load = (url: string) =>
      new Promise<void>((done, fail) => {
        const image = new Image()
        images.push(image)
        image.onload = () => done()
        image.onerror = () => fail(new Error("no picture"))
        image.src = url
      })
    const bare = `${wanted}&bare=1`
    // Nothing waits for the drawing: when a piece of it doesn't come, the picture is just there.
    const { way } = heard.current
    const drawn = way ? Promise.all([fetchWay(`${way}?w=${size.w}&h=${size.h}`), load(bare)]).then(([it]) => it, () => null) : Promise.resolve(null)
    void Promise.all([load(wanted), drawn]).then(
      ([, it]) => {
        if (!live) return
        setShown({ src: wanted, alt, ...size })
        setDrawing(it && { bare, way: it, ...size })
        if (it) heard.current.onDrawn?.()
      },
      () => live && heard.current.onError()
    )
    return () => {
      live = false
      for (const image of images) {
        image.onload = image.onerror = null
        image.src = ""
      }
    }
  }, [wanted, alt])
  return (
    <div ref={room} className="absolute inset-0 flex items-center justify-center overflow-hidden">
      {shown || failed ? null : <span role="status" aria-label="Drawing the picture" className="absolute inset-0 m-auto size-4 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />}
      {shown ? <img src={shown.src} alt={shown.alt} width={shown.w} height={shown.h} className="max-h-full max-w-full object-contain" /> : null}
      {drawing && drawing.bare === `${shown?.src}&bare=1` ? (
        <motion.div
          key={drawing.bare}
          aria-hidden
          data-testid="wire-drawing"
          className="absolute inset-0 flex items-center justify-center bg-ground"
          animate={{ opacity: 0 }}
          transition={{ delay: DRAWS + 0.04, duration: 0.09, ease: "linear" }}
          onAnimationComplete={() => setDrawing(null)}
        >
          <div className="relative" style={{ width: drawing.w, height: drawing.h }}>
            <img src={drawing.bare} alt="" width={drawing.w} height={drawing.h} />
            <svg viewBox={`0 0 ${drawing.w} ${drawing.h}`} className="absolute inset-0 size-full" fill="none" strokeLinejoin="round">
              {drawing.way.lines.flatMap(({ d, color, edge }) => [
                ...(edge ? [{ d, stroke: edgeOn(dark, color, edge), width: drawing.way.width * 1.18 }] : []),
                { d, stroke: color, width: drawing.way.width },
              ]).map(({ d, stroke, width }, i) => (
                <motion.path key={i} d={d} stroke={stroke} strokeWidth={width} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: DRAWS, ease: [0.35, 0, 0.35, 1] }} />
              ))}
            </svg>
          </div>
        </motion.div>
      ) : null}
    </div>
  )
}

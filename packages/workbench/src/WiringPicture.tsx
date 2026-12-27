import { useEffect, useRef, useState } from "react"

/** Sizes in steps, so a window that moves by a pixel doesn't ask for a new picture. */
const STEP = 16
const PAUSE = 150

export const sized = (src: string, { w, h }: { w: number; h: number }) => `${src}&w=${w}&h=${h}`

/**
 * A picture the engine lays out for the room it gets. The one before stays until the next is here, so the map
 * stands still while somebody goes from wire to wire.
 */
export default function WiringPicture({ src, alt, failed, onSize, onError }: {
  src: string
  alt: string
  failed: boolean
  onSize?: (size: { w: number; h: number }) => void
  onError: () => void
}) {
  const room = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [shown, setShown] = useState<{ src: string; alt: string; w: number; h: number } | null>(null)
  const heard = useRef({ onSize, onError })
  heard.current = { onSize, onError }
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
    const image = new Image()
    image.onload = () => setShown({ src: wanted, alt, ...size })
    image.onerror = () => heard.current.onError()
    image.src = wanted
    return () => {
      image.onload = image.onerror = null
      image.src = ""
    }
  }, [wanted, alt])
  return (
    <div ref={room} className="absolute inset-0 flex items-center justify-center overflow-hidden">
      {shown || failed ? null : <span role="status" aria-label="Drawing the picture" className="absolute inset-0 m-auto size-4 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" />}
      {shown ? <img src={shown.src} alt={shown.alt} width={shown.w} height={shown.h} className="max-h-full max-w-full object-contain" /> : null}
    </div>
  )
}

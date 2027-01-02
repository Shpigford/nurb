import { useEffect, useState, useSyncExternalStore } from "react"

// A picture has as many pixels as the screen it is on, and never fewer than two to a point. The engine draws for whole
// numbers of them, and for no more than four.
const density = () => Math.min(4, Math.max(2, Math.ceil(window.devicePixelRatio || 1)))

const watch = (onChange: () => void) => {
  if (typeof window.matchMedia !== "function") return () => {}
  let media: MediaQueryList
  // A query is about one density only, so each change needs the next one.
  const next = () => {
    media?.removeEventListener("change", next)
    media = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    media.addEventListener("change", next)
    onChange()
  }
  next()
  return () => media.removeEventListener("change", next)
}

/** How many pixels to a point a picture needs here. It follows the window onto another screen, and a page that is zoomed. */
export const useDensity = () => useSyncExternalStore(watch, density, () => 2)

/** A picture that the engine draws, for an `<img>`, in the pixels this screen has. `at` says where it is with so many to a point, and
 * it is as large on the page at each. The one that is there stays until the next one is loaded, so nothing blinks or moves. */
export function usePicture(at: (density: number) => string): { src: string; srcSet: string } {
  const density = useDensity()
  const src = at(density)
  const [shown, setShown] = useState({ src, density })
  useEffect(() => {
    if (src === shown.src) return
    let live = true
    const next = new Image()
    // One that can't be loaded takes its place too, as it would without this.
    next.onload = next.onerror = () => { if (live) setShown({ src, density }) }
    next.src = src
    return () => { live = false }
  }, [src, density, shown.src])
  return { src: shown.src, srcSet: `${shown.src} ${shown.density}x` }
}

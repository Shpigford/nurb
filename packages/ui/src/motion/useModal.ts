import { useLayoutEffect, useRef } from "react"

/** The time a modal takes to go. How it comes is `modal` in tokens.css, and nurb's modal with a window of its own goes in the same time (`FADE` in private_window.rs). */
export const LEAVES = 140

/**
 * Every modal in nurb opens and fades with this. Mount it to open it and unmount it to close it: give the ref to a `<dialog className="modal">`,
 * or to an overlay with `modal-over`. What somebody closes is out of React at once, and only its look stays for a moment.
 */
export function useModal<T extends HTMLElement = HTMLDialogElement>() {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const node = ref.current!
    if (node instanceof HTMLDialogElement) node.showModal()
    return () => {
      const look = fades() ? looks(node) : undefined
      // Gives the focus back to what opened it.
      if (node instanceof HTMLDialogElement) node.close?.()
      // React takes it out of the page right after this, and before the next frame it is back as a picture of itself.
      if (look?.box.width) queueMicrotask(() => { if (!node.isConnected) fade(node, look) })
    }
  }, [])
  return ref
}

const fades = () => typeof Element.prototype.animate === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

function looks(node: HTMLElement) {
  return {
    box: node.getBoundingClientRect(),
    scrim: node instanceof HTMLDialogElement ? getComputedStyle(node, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [node, ...node.querySelectorAll("*")].filter((el) => el.scrollTop || el.scrollLeft).map((el) => [el, el.scrollTop, el.scrollLeft] as const),
  }
}

function fade(node: HTMLElement, { box, scrim, scrolled }: ReturnType<typeof looks>) {
  const over = document.createElement("div")
  over.inert = true
  over.ariaHidden = "true"
  Object.assign(over.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: scrim })
  Object.assign(node.style, { position: "fixed", margin: "0", left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" })
  if (node instanceof HTMLDialogElement) node.setAttribute("open", "")
  over.append(node)
  // A modal under this one is above everything else in the page, so what leaves goes into it.
  const under = [...document.querySelectorAll("dialog:modal")].pop() ?? document.body
  under.append(over)
  for (const [el, top, left] of scrolled) el.scrollTo({ top, left, behavior: "instant" })
  const gone = () => over.remove()
  over.animate({ opacity: [1, 0] }, { duration: LEAVES, easing: "ease-out", fill: "forwards" }).finished.then(gone, gone)
}

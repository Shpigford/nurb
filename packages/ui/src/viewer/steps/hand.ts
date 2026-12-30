import type { StepStage } from "./stage"

/** Turning the thing with the mouse or the fingers, sliding it with the other button and going in close with the wheel. Gives back what ends it. */
export function handOn(element: HTMLElement, host: HTMLElement, stage: () => StepStage | null): () => void {
  const off = new AbortController()
  const { signal } = off
  let held: { id: number; x: number; y: number; slides: boolean } | null = null
  let pinch = 1
  const spot = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = host.getBoundingClientRect()
    return [event.clientX - box.left, event.clientY - box.top]
  }
  const on = <T extends Event>(name: string, act: (event: T) => void, passive = true) => element.addEventListener(name, act as EventListener, { signal, passive })
  on<PointerEvent>("pointerdown", (event) => {
    if (held || !stage() || event.button > 2 || (event.target as Element).closest("button, a, input")) return
    held = { id: event.pointerId, x: event.clientX, y: event.clientY, slides: event.button > 0 || event.shiftKey }
    element.setPointerCapture(event.pointerId)
  })
  on<PointerEvent>("pointermove", (event) => {
    if (held?.id !== event.pointerId) return
    const [x, y] = [event.clientX - held.x, event.clientY - held.y]
    if (!x && !y) return
    Object.assign(held, { x: event.clientX, y: event.clientY })
    if (held.slides) stage()?.slide(x, y)
    else stage()?.turn(x, y)
  })
  const release = (event: PointerEvent) => {
    if (held?.id === event.pointerId) held = null
  }
  on<PointerEvent>("pointerup", release)
  on<PointerEvent>("pointercancel", release)
  on<Event>("contextmenu", (event) => stage() && event.preventDefault(), false)
  on<WheelEvent>("wheel", (event) => {
    // Over a picture it scrolls the page, as ever.
    if (!stage()) return
    event.preventDefault()
    const lines = event.deltaMode === 1 ? 16 : 1
    stage()?.zoom(Math.exp(-Math.max(-60, Math.min(60, event.deltaY * lines)) * (event.ctrlKey ? 0.012 : 0.0025)), ...spot(event))
  }, false)
  // WebKit says a pinch on a trackpad in its own way.
  on<MouseEvent & { scale: number }>("gesturestart", (event) => {
    event.preventDefault()
    pinch = event.scale
  }, false)
  on<MouseEvent & { scale: number }>("gesturechange", (event) => {
    event.preventDefault()
    stage()?.zoom(event.scale / pinch, ...spot(event))
    pinch = event.scale
  }, false)
  return () => off.abort()
}

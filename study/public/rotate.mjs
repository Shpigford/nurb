// Keep native button clicks for taps, keyboards and assistive technology.
// A drag remains a drag even if the pointer returns to where it started.
export function gestures(button, rotate, signal) {
  let pointer, x, y, moved
  function cancel() {
    if (pointer != null) moved = true
    pointer = null
  }
  function move(event) {
    if (pointer !== event.pointerId) return
    const dx = event.clientX - x, dy = event.clientY - y
    if ((!dx && !dy) || (!moved && Math.hypot(dx, dy) < 7)) return
    moved = true
    x = event.clientX
    y = event.clientY
    rotate(dx, dy)
  }
  button.addEventListener('pointerdown', event => {
    if (button.disabled || !event.isPrimary || event.button !== 0) return
    pointer = event.pointerId
    x = event.clientX
    y = event.clientY
    moved = false
    button.setPointerCapture(pointer)
  }, { signal })
  button.addEventListener('pointermove', move, { signal })
  button.addEventListener('pointerup', event => {
    if (pointer !== event.pointerId) return
    move(event)
    pointer = null
  }, { signal })
  for (const type of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      if (event.pointerId === pointer) cancel()
    }, { signal })
  }
  button.addEventListener('click', event => {
    if (moved && event.detail) {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
  }, { capture: true, signal })
  return cancel
}

export function rotation(frame, onTurn) {
  let controller, timer, animation, draw, surface, mesh, url
  let turn = 0, tilt = 0, loading = false, active = false, failed = false
  const events = new AbortController()
  const cancel = gestures(frame.parentElement, (dx, dy) => {
    if (failed) return
    const sensitivity = Math.PI / Math.min(frame.clientWidth, frame.clientHeight)
    turn += dx * sensitivity
    tilt += dy * sensitivity
    active = true
    onTurn()
    if (mesh) schedule()
    else {
      frame.dataset.status = 'Loading 3D…'
      load()
    }
  }, events.signal)

  function unavailable() {
    failed = true
    frame.querySelector('canvas')?.remove()
    frame.dataset.status = '3D unavailable'
  }

  function schedule() {
    if (animation) return
    animation = requestAnimationFrame(() => {
      animation = null
      try {
        draw ??= surface(() => {
          draw = null
          if (frame.querySelector('canvas')) unavailable()
        })
        const canvas = draw(mesh, turn, tilt)
        if (!canvas.isConnected) frame.append(canvas)
        delete frame.dataset.status
      } catch {
        unavailable()
      }
    })
  }

  async function load() {
    if (loading || mesh || !url || failed) return
    const { signal } = controller
    loading = true
    try {
      const viewer = await import('./surface.mjs')
      if (signal.aborted) return
      const data = await viewer.loadView(url, signal)
      if (signal.aborted) return
      surface = viewer.surface
      mesh = data
      if (active) schedule()
    } catch {
      if (!signal.aborted && active) unavailable()
    } finally {
      if (!signal.aborted) loading = false
    }
  }

  function stop() {
    cancel()
    if (animation) cancelAnimationFrame(animation)
    animation = null
    active = failed = false
    turn = tilt = 0
    delete frame.dataset.status
  }

  function reset() {
    stop()
    frame.querySelector('canvas')?.remove()
  }

  function clear() {
    // Keep the chosen angle visible through the pick animation. The next
    // matchup replaces the canvas and preview together when both images decode.
    stop()
    clearTimeout(timer)
    controller?.abort()
    mesh = url = null
    loading = false
  }

  function show(path) {
    controller = new AbortController()
    url = path
    // Fast voters only fetch images. A deliberate drag always takes priority.
    if (!navigator.connection?.saveData) timer = setTimeout(load, 900)
  }
  return { show, reset, clear, destroy() { clear(); reset(); events.abort() } }
}

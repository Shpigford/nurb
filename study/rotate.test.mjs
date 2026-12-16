import assert from 'node:assert/strict'
import test from 'node:test'
import { pack } from './build.mjs'
import { gestures, rotation } from './public/rotate.mjs'
import { loadView } from './public/surface.mjs'

function ballot() {
  const button = new EventTarget()
  button.setPointerCapture = id => assert.equal(id, 1)
  const events = []
  const fire = (type, x = 0, y = 0, extra = {}) => {
    const event = Object.assign(new Event(type), {
      pointerId: 1, isPrimary: true, button: 0, detail: 1, clientX: x, clientY: y, ...extra,
    })
    button.dispatchEvent(event)
  }
  const cancel = gestures(button, (x, y) => events.push([x, y]))
  button.addEventListener('click', () => events.push('vote'))
  return { fire, events, cancel }
}

test('a tap tolerates jitter, and a drag back to the start never votes', () => {
  const { fire, events } = ballot()
  fire('pointerdown')
  fire('pointermove', 2, 3)
  fire('pointerup', 2, 4)
  fire('click')
  fire('pointerdown')
  fire('pointermove', 20, 5)
  fire('pointermove', 0, 0)
  fire('pointerup')
  fire('click')
  assert.deepEqual(events, ['vote', [20, 5], [-20, -5]])
  fire('click', 0, 0, { detail: 0 }) // Keyboard activation after dragging.
  fire('pointerdown')
  fire('pointerup')
  fire('click')
  assert.deepEqual(events.slice(3), ['vote', 'vote'])
})

test('pointer cancellation, a card switch and release outside the card cannot pick', () => {
  const { fire, events, cancel } = ballot()
  for (const type of ['lostpointercapture', 'pointercancel', 'switch']) {
    fire('pointerdown')
    fire('pointermove', 60, 15, { pointerId: 2 })
    if (type === 'switch') cancel()
    else fire(type)
    fire('pointerup', 50, 100)
    fire('click')
  }
  fire('pointerdown')
  fire('pointerup', 0, 500)
  fire('click')
  assert.deepEqual(events, [[0, 500]])
})

test('a quick vote does not start a 3D load and leaving a pair aborts in-flight work', async t => {
  const frame = { parentElement: new EventTarget(), dataset: {} }
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const requested = []
  t.mock.method(globalThis, 'fetch', (path, { signal }) => {
    requested.push({ path, signal })
    return new Promise(() => {})
  })
  const view = rotation(frame, () => {})
  view.show('first')
  t.mock.timers.tick(300)
  view.clear()
  view.show('second')
  t.mock.timers.tick(1000)
  await new Promise(setImmediate)
  assert.deepEqual(requested.map(r => r.path), ['second'])
  assert.equal(requested[0].signal.aborted, false)
  view.clear()
  assert.equal(requested[0].signal.aborted, true)
})

test('the packed view preserves its camera, welded positions and separate blue faces', async () => {
  const raw = new ArrayBuffer(16 + 5 * 12 + 6 * 4)
  new Float32Array(raw, 0, 2).set([1.25, -0.5])
  new Uint32Array(raw, 8, 2).set([5, 3])
  new Float32Array(raw, 16, 15).set([0,0,0, 1,0,0, 0,1,0, 0,0,0, 0,0,-1])
  new Uint32Array(raw, 76).set([0,1,2, 3,2,4])
  const data = pack(raw)
  const mesh = await loadView('data:application/octet-stream;base64,' + data.toString('base64'))
  assert.equal(mesh.yaw, 1.25)
  assert.equal(mesh.pitch, -0.5)
  assert.equal(mesh.split, 3)
  assert.deepEqual([...mesh.indices], [0,1,2, 0,2,3])
  assert.deepEqual([...mesh.points], [0,0,0, 32,0,0, 0,32,0, 0,0,-32])
})

test('a missing 3D file leaves the image up and the next tap can still vote', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }))
  const button = new EventTarget()
  button.setPointerCapture = () => {}
  const frame = {
    parentElement: button, clientWidth: 300, clientHeight: 200, dataset: {},
    querySelector: selector => assert.equal(selector, 'canvas'),
  }
  const view = rotation(frame, () => {})
  view.show('missing')
  let votes = 0
  button.addEventListener('click', () => votes++)
  function press(distance) {
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      button.dispatchEvent(Object.assign(new Event(type), {
        pointerId: 1, isPrimary: true, button: 0, detail: 1, clientX: type === 'pointerdown' ? 0 : distance, clientY: 0,
      }))
    }
  }
  press(20)
  await new Promise(setImmediate)
  assert.equal(votes, 0)
  assert.equal(frame.dataset.status, '3D unavailable')
  press(0)
  assert.equal(votes, 1)
  view.clear()
  assert.equal(frame.dataset.status, undefined)
})

import assert from 'node:assert/strict'
import test from 'node:test'

test('initial results and minute refresh bypass a long-lived browser cache on the same edge URL', async t => {
  globalThis.location = { search: '' }
  globalThis.document = {
    querySelector: () => ({}),
    querySelectorAll: () => [],
    addEventListener() {},
  }
  t.after(() => {
    delete globalThis.document
    delete globalThis.location
  })
  const timer = t.mock.method(globalThis, 'setInterval', () => {})
  // Stop at the network boundary, before the results table needs a real DOM.
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({ ok: false }))
  await import('./public/results.js')
  const [refresh, delay] = timer.mock.calls[0].arguments
  assert.equal(delay, 60000)
  await refresh()
  assert.equal(fetch.mock.callCount(), 2)
  for (const call of fetch.mock.calls) {
    const [url, options] = call.arguments
    assert.equal(url, '/api/community')
    assert.equal(options.cache, 'no-store')
  }
})

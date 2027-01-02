/** Lets the page have a turn. A timer would wait a whole second in a window that nobody sees. */
export const turn = () => new Promise<void>((done) => {
  const { port1, port2 } = new MessageChannel()
  port1.onmessage = () => {
    port1.close()
    done()
  }
  port2.postMessage(0)
})

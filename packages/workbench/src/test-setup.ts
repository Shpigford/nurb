import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

afterEach(cleanup)

// jsdom lays nothing out, so there is nothing to watch.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// It draws nothing either, and says so at length each time.
HTMLCanvasElement.prototype.getContext = () => null

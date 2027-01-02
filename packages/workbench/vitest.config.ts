import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"

export default defineConfig({
  plugins: [react()],
  // The source of the other package, so its changes count without a build of it.
  resolve: { alias: [{ find: /^@nurb\/ui$/, replacement: fileURLToPath(new URL("../ui/src/index.ts", import.meta.url)) }, { find: /^@nurb\/workbench\//, replacement: fileURLToPath(new URL("./src/", import.meta.url)) }] },
  test: {
    environment: "jsdom",
    globals: false,
    // Five seconds are too few for a test while other checkouts use the same computer.
    testTimeout: 30_000,
    setupFiles: ["src/test-setup.ts"],
  },
})

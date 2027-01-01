import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: false,
    testTimeout: 30_000,
    setupFiles: ["src/test-setup.ts"],
  },
})

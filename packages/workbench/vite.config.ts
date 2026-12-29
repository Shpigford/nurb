import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { uiSource } from "../ui/vite.source"

const serve = `127.0.0.1:${process.env.NURB_PORT ?? 7373}`

export default defineConfig({
  plugins: [uiSource(), react(), tailwindcss()],
  // The workspace symlink can resolve a second copy of these; two Reacts break hooks.
  resolve: { dedupe: ["react", "react-dom", "three"] },
  // The page ships inside the Python package, so the bundle lands there directly.
  build: { outDir: "../../engine/src/nurb/workbench", emptyOutDir: true },
  server: {
    // Written out, because the short form changes the Host, and the engine takes a write only from a page of its own.
    proxy: Object.fromEntries(["/api", "/glb", "/render", "/starters", "/thumbnail", "/ws"].map((path) => [path, { target: `http://${serve}`, ws: path === "/ws" }])),
  },
})

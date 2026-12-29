import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { engine, uiSource } from "../ui/vite.source"

export default defineConfig({
  plugins: [uiSource(), react(), tailwindcss()],
  // The workspace symlink can resolve a second copy of these; two Reacts break hooks.
  resolve: { dedupe: ["react", "react-dom", "three"] },
  // The page ships inside the Python package, so the bundle lands there directly.
  build: { outDir: "../../engine/src/nurb/workbench", emptyOutDir: true },
  server: { proxy: engine(process.env.NURB_PORT) },
})

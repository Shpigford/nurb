import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// @ts-expect-error process is a nodejs global
const host = process.env.TAURI_DEV_HOST;

// WKWebView is the system WebKit, and before Safari 16.4 it rejects regex lookbehind with
// "invalid group specifier name", which kills the whole page (Sentry NURB-DESKTOP-B/C).
// A dependency update can bring one back, so the build refuses any chunk that has one.
const noLookbehind = {
  name: "no-regex-lookbehind",
  generateBundle(_: unknown, bundle: Record<string, { type: string; code?: string }>) {
    for (const [file, chunk] of Object.entries(bundle)) {
      const at = chunk.type === "chunk" ? chunk.code!.search(/\(\?<[=!]/) : -1;
      if (at >= 0) {
        throw new Error(
          `${file} has a regex lookbehind, which older macOS WebKit cannot parse: ` +
            `...${chunk.code!.slice(Math.max(0, at - 80), at + 80)}...`,
        );
      }
    }
  },
};

// https://vite.dev/config/
export default defineConfig(async () => ({
  plugins: [react(), tailwindcss(), noLookbehind],

  resolve: {
    // The workspace symlink can resolve a second copy of these; two Reacts break hooks.
    dedupe: ["react", "react-dom", "three"],
    // The workbench's source, not its build: the shell composes the same modules the page does.
    alias: {
      "@nurb/workbench": fileURLToPath(new URL("../packages/workbench/src", import.meta.url)),
    },
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,

  // The app's own window has a page of its own (src/private.ts).
  build: { rollupOptions: { input: ["index.html", "private.html"] } },
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
}));

import { fileURLToPath } from "node:url"
import type { Plugin } from "vite"

/** A dev server takes @nurb/ui from its source, so a change there shows without a build. Builds go on taking dist. */
export function uiSource(): Plugin {
  return {
    name: "nurb-ui-source",
    apply: "serve",
    enforce: "pre",
    config: () => ({
      resolve: { alias: [{ find: /^@nurb\/ui$/, replacement: fileURLToPath(new URL("src/index.ts", import.meta.url)) }] },
    }),
    // Tailwind finds the classes there too.
    transform: (code, id) => (/\.css$/.test(id) && code.includes("/ui/dist\"") ? code.replace("/ui/dist\"", "/ui/src\"") : null),
  }
}

/** Where a dev server finds the engine. Written out, because the short form changes the Host, and the engine takes a write only from a page of its own. */
export const engine = (port = "7373") => Object.fromEntries(["/api", "/glb", "/render", "/starters", "/thumbnail", "/ws"].map((path) => [path, { target: `http://127.0.0.1:${port}`, ws: path === "/ws" }]))

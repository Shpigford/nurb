import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// nurb.app/look, the page an invitation opens. The site is plain files with no build of its
// own, so what this writes is committed beside them, under names that do not change.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      // Every picture in the package comes along, and the page shows none of them.
      name: "only-used-pictures",
      generateBundle: (_, bundle) => {
        const app = bundle["look/app.js"]
        for (const file of Object.keys(bundle)) {
          if (file.endsWith(".svg") && app.type === "chunk" && !app.code.includes(file.slice("look/".length))) delete bundle[file]
        }
      },
    },
  ],
  resolve: {
    dedupe: ["react", "react-dom", "three"],
    // From source rather than the one built file, so the page carries only the parts it shows.
    alias: [{ find: /^@nurb\/ui$/, replacement: fileURLToPath(new URL("../ui/src/index.ts", import.meta.url)) }],
  },
  build: {
    outDir: "../../site",
    emptyOutDir: false,
    rollupOptions: {
      input: "look.html",
      output: { entryFileNames: "look/app.js", assetFileNames: "look/[name][extname]", inlineDynamicImports: true },
    },
  },
})

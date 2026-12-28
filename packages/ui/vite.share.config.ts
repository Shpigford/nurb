import { defineConfig } from "vite"

const NOTICE = "/*! The 3D view of a shared nurb link, built from packages/ui/share/view.js. Contains three.js, copyright 2010-2026 three.js authors, MIT License: nurb.app/vendor/three-LICENSE.txt */"

/** The 3D view of a shared link as one file that nurb.app serves itself, with no script from anybody else's server. */
export default defineConfig({
  publicDir: false,
  // Minifying drops the notice, so it goes on last.
  plugins: [{ name: "notice", generateBundle: (_, files) => Object.values(files).forEach((file) => { if (file.type === "chunk") file.code = `${NOTICE}\n${file.code}` }) }],
  build: {
    outDir: "../../site",
    emptyOutDir: false,
    target: "es2022",
    modulePreload: false,
    chunkSizeWarningLimit: 1000,
    // Not a library build: that one keeps its white space, and this file goes to phones.
    rollupOptions: { input: "share/view.js", output: { entryFileNames: "shared-view.js", inlineDynamicImports: true } },
  },
})

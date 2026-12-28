// @vitest-environment node
import { readFileSync } from "node:fs"
import { build } from "vite"
import { expect, it } from "vitest"

it("nurb.app serves the view that share/view.js makes today", async () => {
  const made = await build({ configFile: "vite.share.config.ts", logLevel: "silent", build: { write: false } })
  const [file] = (made as { output: { code: string }[] }).output
  expect(file.code === readFileSync("../../site/shared-view.js", "utf8"), "run `npm run share:build -w packages/ui` and commit site/shared-view.js").toBe(true)
}, 60_000)

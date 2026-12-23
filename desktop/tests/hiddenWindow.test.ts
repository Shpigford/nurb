import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = join(import.meta.dirname, "../..");
const sources = ["desktop/src", "packages/ui/src", "packages/workbench/src"].flatMap((folder) =>
  readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
    .map((file) => join(root, folder, file)),
);

// A window out of sight gets no animation frames. Content that waits for the last one to fade
// out never comes: the app sat on "Starting the engine" with the engine running.
test("nothing waits for another thing to fade out before it is shown", () => {
  assert.ok(sources.length > 50);
  assert.deepEqual(sources.filter((file) => /mode=["'{]+wait/.test(readFileSync(file, "utf8"))), []);
});

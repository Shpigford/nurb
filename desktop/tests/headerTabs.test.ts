import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// "Lid" and "Clip" are narrower than the room a cut name needs, and were hidden however much room their tab had.
test("a tab asks for no more room than its whole name, so a short one always shows", () => {
  const name = readFileSync(join(import.meta.dirname, "../src/HeaderTabs.tsx"), "utf8").split("function Name(")[1].split("\n}\n")[0];
  assert.match(name, /flex flex-wrap content-start overflow-hidden/);
  assert.match(name, /max-w-max min-w-0 flex-\[1_1_25px\] truncate/);
  assert.doesNotMatch(name, /@max-|@container/);
});

import assert from "node:assert/strict";
import test from "node:test";
import { engineFailure, engineFileWords } from "../src/engineFailure.ts";

test("a failure keeps its message and its file, whatever threw it", () => {
  assert.deepEqual(engineFailure({ message: "gone", file: "missing" }), { message: "gone", file: "missing" });
  assert.deepEqual(engineFailure({ message: "newer library", file: null }), { message: "newer library", file: null });
  assert.deepEqual(engineFailure("no bridge"), { message: "no bridge", file: null });
});

test("the words say may, say the designs are safe, and never ask for less protection", () => {
  for (const platform of ["windows", "macos", "linux"] as const) {
    for (const file of ["missing", "denied"] as const) {
      const words = engineFileWords(file, platform);
      const all = `${words.title} ${words.why} ${words.next}`;
      assert.match(all, /Your designs are safe/);
      assert.match(all, /Try again/);
      assert.doesNotMatch(all, /turn off|disable|os error|engine|managed process/i);
      assert.equal(/antivirus/.test(all), platform === "windows");
      if (platform === "windows") assert.match(all, /An antivirus program may /);
      assert.equal(words.help !== null, platform === "windows");
    }
  }
});

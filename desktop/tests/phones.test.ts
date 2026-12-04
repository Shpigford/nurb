import assert from "node:assert/strict";
import { test } from "node:test";
import { squaresPath, timeLeft } from "../src/phones.ts";

test("a code's time counts down to zero and stops", () => {
  assert.equal(timeLeft(300_000, 0), "5:00");
  assert.equal(timeLeft(300_000, 28_500), "4:32");
  assert.equal(timeLeft(300_000, 400_000), "0:00");
});

test("the code draws each run of dark squares once", () => {
  assert.equal(squaresPath(["1101", "0000"]), "M0 0h2v1h-2zM3 0h1v1h-1z");
});

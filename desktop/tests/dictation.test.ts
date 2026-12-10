import assert from "node:assert/strict";
import test from "node:test";
import { dictated } from "../src/dictation.ts";

test("dictation fills an empty box", () => {
  assert.equal(dictated("", "Make a bracket.", "", ""), "Make a bracket.");
});

test("finished and still-changing words read as one run", () => {
  assert.equal(dictated("", "Make a bracket.", "with two holes", ""), "Make a bracket. with two holes");
});

test("words land at the cursor with a space either side", () => {
  assert.equal(dictated("Make it", "two millimeters", "", "thicker"), "Make it two millimeters thicker");
  assert.equal(dictated("Make it ", "two millimeters", "", " thicker"), "Make it two millimeters thicker");
});

test("nothing heard leaves the text as it was", () => {
  assert.equal(dictated("Make it", "", "  ", " thicker"), "Make it thicker");
});

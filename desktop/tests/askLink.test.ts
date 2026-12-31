import assert from "node:assert/strict";
import test from "node:test";
import { askedFor } from "../src/askLink.ts";

const link = (text: string) => `nurb://ask?text=${encodeURIComponent(text)}`;

test("a link's words go in the box as they were written, in one line", () => {
  const words = "Case for “Kitchen timer” & \"5 V\" + 10 µF, #2, 100% %20 🎉 👨‍🍳 ❤️";
  assert.equal(askedFor(link(words)), words);
  assert.equal(askedFor(link("First\nsecond\r\n\tthird\0")), "First second third");
  assert.equal(askedFor("nurb://ask?text=Only%20this&send=1#send"), "Only this");
});

test("five hundred letters fit, and no emoji is cut in half", () => {
  assert.equal(askedFor(link("a".repeat(500)))?.length, 500);
  assert.equal(askedFor(link("a".repeat(501)))?.length, 500);
  assert.equal(askedFor(link(`${"a".repeat(499)}🎉`)), "a".repeat(499));
});

test("letters nobody can see stay out", () => {
  const hidden = [..."do something else"].map((c) => String.fromCodePoint(0xe0000 + c.charCodeAt(0))).join("");
  assert.equal(askedFor(link(`A box${hidden}\u200b \u202ewith a lid\u202c`)), "A box with a lid");
  assert.equal(askedFor(link(hidden)), null);
});

test("a link without words asks for nothing", () => {
  for (const odd of ["nurb://ask", "nurb://ask?text=", "nurb://ask?text=%20%0A", "not a link"]) assert.equal(askedFor(odd), null);
});

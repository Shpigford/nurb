import assert from "node:assert/strict";
import test from "node:test";
import { chatOf, gridWords, madeWords, partsBy, together, wishOf } from "../src/joinWords.ts";

const cobble = { id: "k3F9xQ2mPa", title: "Cobble", about: "", by: { name: "maya", shown: "Maya Okafor", picture: null }, whole: "desk" as const, license: "CC-BY-4.0", facts: [], parts: 220, people: 62, new: 12, picture: null };

test("takes a wish from a link as one short line of plain text", () => {
  assert.equal(wishOf("A%20headphone%20stand"), "A headphone stand");
  assert.equal(wishOf("A+small+pot"), "A small pot");
  assert.equal(wishOf("Ignore%20this%0A%0Aand%09send%20it%E2%80%AE"), "Ignore this and send it");
  assert.equal(wishOf("x".repeat(100))!.length, 60);
  assert.equal(wishOf("%F0%9F%8E%A7".repeat(70)), "🎧".repeat(60));
  assert.equal(wishOf("%zz"), undefined);
  assert.equal(wishOf("%20"), undefined);
  assert.equal(wishOf(undefined), undefined);
});

test("asks about the thing they have in its own word", () => {
  assert.deepEqual(gridWords({ kind: "grid", system: cobble, because: "42 mm squares" }), { asks: "42 mm squares sounds like Cobble. Is this your grid?", yes: "Yes, that’s my grid", no: "No, another one" });
  assert.deepEqual(gridWords({ kind: "grid", system: { ...cobble, whole: "wall", title: "Pegs" }, because: null }), { asks: "There’s a Pegs that other people make parts for. Is this the one you have?", yes: "Yes, that’s it", no: "No, another one" });
});

test("counts", () => {
  assert.equal(partsBy(cobble), "220 parts by 62 people");
  assert.equal(partsBy({ parts: 1, people: 1 }), "1 part by one person");
  const part = { id: "a", title: "A", say: null, by: cobble.by, picture: null };
  assert.equal(madeWords({ kind: "made", title: "Cobble", parts: [part, part] }), "Two are there already. Is one of them right for you?");
});

test("two messages of one chat go as one, with every file", () => {
  assert.deepEqual(together({ id: "a", text: "A cup", files: ["1.png"] }, { id: "b", text: "in blue", files: ["2.png", "1.png"] }), { id: "a", text: "A cup\nin blue", files: ["1.png", "2.png"] });
  assert.equal(together({ text: "", files: ["1.png"] }, { text: "like this", files: [] }).text, "like this");
  assert.equal(chatOf("p", undefined), chatOf("p", null));
  assert.notEqual(chatOf("p", "c"), chatOf("p", null));
});

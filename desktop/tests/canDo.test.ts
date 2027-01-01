import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { piecesFor, search, withPiece, type CanDoList } from "../src/canDo.ts";

const list: CanDoList = JSON.parse(readFileSync(new URL("../../site/can-do.json", import.meta.url), "utf8"));
const names = (items: { name: string }[]) => items.map((item) => item.name);

test("a request about a jar finds threads and a seal", () => {
  const found = names(piecesFor(list, "a lid for my coffee jar that screws on and keeps it airtight"));
  assert.ok(found.includes("Printed threads"), found.join(", "));
  assert.ok(found.includes("O-ring seals"), found.join(", "));
  assert.ok(found.length <= 3);
});

test("a request with nothing tested in it offers nothing", () => {
  assert.deepEqual(piecesFor(list, "an ornament shaped like a pinecone"), []);
});

test("a piece already in the request is not offered again", () => {
  const found = names(piecesFor(list, "a jar lid that screws on, with printed threads"));
  assert.ok(!found.includes("Printed threads"), found.join(", "));
});

test("what the app does by itself is never added to a request", () => {
  const found = names(piecesFor(list, "a tray, and tell me the print time and filament in my slicer"));
  assert.ok(!found.includes("Print time and filament"), found.join(", "));
  assert.ok(!found.includes("Opens in your slicer"), found.join(", "));
});

test("search reads plurals, accents and filler words the way people type", () => {
  assert.deepEqual(names(search(list, "skadis")), ["IKEA SKÅDIS hooks", "IKEA SKÅDIS T-clips"]);
  assert.ok(names(search(list, "hinges")).includes("Living hinges"));
  assert.ok(names(search(list, "a spring for my button")).includes("Serpentine springs"));
  assert.deepEqual(search(list, "bayonet mount"), []);
  assert.equal(search(list, "  ").length, list.items.length);
});

test("a piece starts a request, or joins the one being typed", () => {
  const hinge = list.items.find((item) => item.name === "Living hinges")!;
  assert.equal(withPiece("", hinge), "A living hinge for ");
  assert.equal(withPiece("A case for my glasses.", hinge), "A case for my glasses, with a living hinge");
  const magnets = list.items.find((item) => item.name === "Magnet pockets")!;
  assert.equal(
    withPiece("A case for my glasses, with a living hinge", magnets),
    `A case for my glasses, with a living hinge and ${magnets.add}`,
  );
});

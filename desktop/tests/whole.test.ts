import assert from "node:assert/strict";
import test from "node:test";
import { chosen, toShow, wholeOf } from "../../packages/workbench/src/whole.ts";

const built = { glb_url: "/a.glb" };
const part = (name: string, more = {}) => ({ id: `id-${name}`, name, build: built, ...more });
const said = (...ids: string[]) => ids.map((id) => ({ id, role: "user" }));
const frame = part("frame", { assembly: "winder" });
const crank = part("crank", { assembly: "winder" });
const winder = part("winder", { uses: ["frame", "crank"], created_at: "2" });
const before = { folder: true, parts: [part("frame"), part("crank")], messages: said("1") };
const drawn = { ...before, parts: [frame, crank, winder] };

test("the stage goes to the whole thing once it has a shape, unless somebody chose a part", () => {
  assert.equal(toShow(before, "frame", undefined, false), "frame");
  assert.equal(toShow({ ...before, parts: [frame, crank, { ...winder, build: null }] }, "frame", undefined, false), "frame");
  assert.equal(toShow(drawn, "frame", undefined, false), "winder");
  assert.equal(toShow(drawn, "winder", undefined, false), "winder");

  // Chosen since the last message, the part stays. With a message after it, the whole thing is news.
  const early = chosen(before, "id-crank");
  assert.equal(toShow(drawn, "crank", early, false), "crank");
  assert.equal(toShow({ ...drawn, messages: said("1", "2") }, "crank", early, false), "winder");
  // "Make the crank longer", from somebody who went to it past the whole thing.
  assert.equal(toShow({ ...drawn, messages: said("1", "2") }, "crank", chosen(drawn, "id-crank"), false), "crank");
  // The overview, and a part that is alone, stay as they are.
  assert.equal(toShow(drawn, null, undefined, false), null);
  assert.equal(toShow({ ...drawn, folder: false }, null, undefined, true), null);
});

test("a project opens on the whole thing, or on the part somebody was on", () => {
  assert.equal(toShow(drawn, null, undefined, true), "winder");
  assert.equal(toShow(drawn, null, chosen(drawn, "id-crank"), true), "crank");
  assert.equal(toShow(before, null, undefined, true), null);
});

test("of several assemblies the one that contains the others counts, and otherwise the newest", () => {
  const stand = part("stand", { uses: ["foot"], created_at: "3" });
  assert.equal(wholeOf([frame, winder, stand])?.name, "stand");
  const all = part("all", { uses: ["winder", "stand"], created_at: "1" });
  assert.equal(wholeOf([{ ...winder, assembly: "all" }, { ...stand, assembly: "all" }, all])?.name, "all");
});

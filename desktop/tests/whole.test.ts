import assert from "node:assert/strict";
import test from "node:test";
import { chosen, mainThings, toShow } from "../../packages/workbench/src/whole.ts";

const built = { glb_url: "/a.glb" };
const part = (name: string, more = {}) => ({ id: `id-${name}`, name, build: built, ...more });
const said = (...ids: string[]) => ids.map((id) => ({ id, role: "user" }));
const frame = part("frame", { assembly: "winder" });
const crank = part("crank", { assembly: "winder" });
const winder = part("winder", { uses: ["frame", "crank"], created_at: "2" });
const before = { name: "Winder", folder: true, parts: [part("frame"), part("crank")], messages: said("1") };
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
  // Without an assembly, that is the part in the project's picture. Nobody is taken away from another one.
  const loose = { ...before, name: "Crank" };
  assert.equal(toShow(loose, null, undefined, true), "crank");
  assert.equal(toShow({ ...loose, messages: said("1", "2") }, null, chosen(loose, "id-frame"), true), "frame");
  assert.equal(toShow(loose, "frame", undefined, false), "frame");
  // Nothing says which one is the main part, so it stays on the overview, also for somebody who was on a part.
  assert.equal(toShow(before, null, chosen(before, "id-frame"), true), null);
  assert.equal(toShow({ ...before, parts: [frame] }, null, undefined, true), "frame");
  assert.equal(toShow({ ...before, parts: [{ ...frame, build: null }] }, null, undefined, true), null);
});

const thing = (name: string, uses: string[] = [], more: object = {}) =>
  ({ id: name, name, uses, created_at: "2026-12-01", build: { thumbnail_url: `/${name}.png`, stats: { bbox: [10, 10, 10] } }, ...more });
const large = { build: { thumbnail_url: "/l.png", stats: { bbox: [200, 200, 50] } } };
const bare = { build: null };
const shown = (project: string, ...things: ReturnType<typeof thing>[]) => mainThings(things, project).map(({ name }) => name);

test("shows the assembly alone, without its pieces and without loose parts beside it", () => {
  assert.deepEqual(shown("Rewinder", thing("rail", [], large), thing("tray"), thing("spool"), thing("rewinder", ["tray", "spool"])), ["rewinder"]);
  // The room it stands in uses the shelf, and through it the shelf's pieces.
  assert.deepEqual(shown("Shelf", thing("board"), thing("shelf", ["board"]), thing("room", ["shelf"])), ["room"]);
  // A small assembly is no match for one that holds most of the project.
  assert.deepEqual(shown("Knob", thing("rack", ["a", "b", "c", "d", "e"]), thing("knob", ["cap", "pin"])), ["rack"]);
});

test("shows one version of a thing, and two different things", () => {
  const old = thing("stand_old", ["base", "disk", "foot"]);
  assert.deepEqual(shown("Desk", old, thing("stand", ["base", "disk"], { published: true })), ["stand"]);
  assert.deepEqual(shown("Desk", old, thing("stand_new", ["base", "disk", "foot"], { created_at: "2026-12-02" })), ["stand_new"]);
  assert.deepEqual(shown("Badges", thing("star", ["star_back", "pin"]), thing("shield", ["shield_back", "pin"])), ["star", "shield"]);
  assert.equal(shown("Six", ...["a", "b", "c", "d", "e", "f"].map((name) => thing(name, [`${name}_foot`]))).length, 4);
});

test("without an assembly takes the public ones or the project's name, and shows up to four when neither says", () => {
  for (const name of ["plug", "lid_plug", "lid_plug_v2"]) assert.deepEqual(shown("Lid plug", thing("ring", [], large), thing(name)), [name]);
  assert.deepEqual(shown("Lid plug", thing("ring", [], large), thing("part_2", [], { title: "Lid plug v2" })), ["part_2"]);
  assert.deepEqual(shown("Retro TV phone stand", thing("round_tray", [], large), thing("phone_stand")), ["phone_stand"]);
  assert.deepEqual(shown("Retro TV phone stand", thing("retro_tv_tray", [], large), thing("retro_tv_phone_stand")), ["retro_tv_phone_stand"]);
  assert.deepEqual(shown("Lamp", thing("lamp_clip"), thing("shade", [], large), thing("lamp_clip_fit_test")), ["lamp_clip", "shade"]);
  assert.deepEqual(shown("Hooks", thing("a", [], { published: true }), thing("b", [], { published: true }), thing("hooks")), ["a", "b"]);
  assert.deepEqual(shown("Six", ...["a", "b", "c", "d", "e", "f"].map((name) => thing(name))), ["a", "b", "c", "d"]);
});

test("shows what has a picture while the assembly has none", () => {
  assert.deepEqual(shown("Box", thing("lid"), thing("base", [], large), thing("box", ["lid", "base"], bare)), ["lid", "base"]);
  assert.deepEqual(shown("Box", thing("lid", [], bare), thing("box", ["lid"], bare)), ["box"]);
  assert.deepEqual(shown("Box", thing("away", [], { ...large, archived: true }), thing("lid_fit_test", [], large), thing("lid")), ["lid"]);
  assert.deepEqual(shown("Box"), []);
});

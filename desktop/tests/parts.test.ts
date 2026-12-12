import assert from "node:assert/strict";
import test from "node:test";
import {
  activeParts,
  archivedParts,
  folderNamed,
  folders,
  libraryCards,
  matchesSearch,
  moveTargets,
  partsIn,
  sortParts,
} from "../src/parts.ts";
import type { LibraryPart, ProjectSummary } from "@nurb/workbench/api";

const project = (id: string, name: string, folder: boolean, parts = 1): ProjectSummary => ({
  id,
  name,
  created_at: "2026-09-18T00:00:00Z",
  parts,
  last_built: null,
  folder,
});

const held = (id: string, projectId: string): LibraryPart =>
  ({ id, name: id, project_id: projectId, project_name: projectId, folder: true }) as LibraryPart;

test("the rail lists folders and hides the containers", () => {
  const list = [project("a", "Shelf", true, 3), project("b", "bracket", false)];
  assert.deepEqual(
    folders(list).map((p) => p.id),
    ["a"],
  );
});

test("a new folder's name finds the folder that already has it", () => {
  const list = [project("a", "Desk organizer", true), project("b", "bracket", false)];
  assert.equal(folderNamed(list, "  desk ORGANIZER ")?.id, "a");
  // A part's own container is not a folder, so its name is free to take.
  assert.equal(folderNamed(list, "bracket"), undefined);
  assert.equal(folderNamed(list, "Desk"), undefined);
});

test("the rail alphabetizes folders regardless of case", () => {
  const list = [project("a", "notch", true), project("b", "Akrobins", true), project("c", "birdhouses", true)];
  assert.deepEqual(
    folders(list).map((p) => p.name),
    ["Akrobins", "birdhouses", "notch"],
  );
});

test("a part cannot move into the folder it is already in", () => {
  const list = [project("a", "Shelf", true, 3), project("b", "Rack", true, 2), project("c", "x", false)];
  assert.deepEqual(moveTargets(list, held("p1", "a")), [{ id: "b", name: "Rack", parts: 2 }]);
});

test("a loose part can move into every folder", () => {
  const list = [project("a", "Shelf", true, 3), project("b", "x", false)];
  assert.deepEqual(moveTargets(list, held("p1", "b")), [{ id: "a", name: "Shelf", parts: 3 }]);
});

test("a folder's cards come from the library, with no project read to wait on", () => {
  const library = [held("p1", "a"), held("p2", "b"), held("p3", "a")];
  assert.deepEqual(
    partsIn(library, "a").map((p) => p.id),
    ["p1", "p3"],
  );
  assert.deepEqual(partsIn(library, "empty"), []);
  assert.deepEqual(partsIn(library, null), []);
});

test("the library sorts by newest build, or by the name on the card", () => {
  const parts = [
    { name: "zeta", build: { finished_at: "2026-11-01T10:00:00Z" } },
    { name: "alpha", build: null },
    { name: "mid", title: "Drill Bits", build: { finished_at: "2026-11-01T11:00:00Z" } },
  ];
  assert.deepEqual(sortParts(parts, "built").map((p) => p.name), ["mid", "zeta", "alpha"]);
  assert.deepEqual(sortParts(parts, "name").map((p) => p.name), ["alpha", "mid", "zeta"]);
});

test("search matches the name on the card as well as the slug", () => {
  const chart = { name: "reward_chart", title: null };
  assert.ok(matchesSearch(chart, "reward chart"));
  assert.ok(matchesSearch(chart, "Reward Chart"));
  assert.ok(matchesSearch(chart, "reward_chart"));
  assert.ok(!matchesSearch(chart, "bracket"));
  const named = { name: "part_3", title: "Sticker sheet" };
  assert.ok(matchesSearch(named, "sticker"));
  assert.ok(matchesSearch(named, "part_3"));
});

test("Everything shows a project as one card among the loose parts, newest build first", () => {
  const built = (id: string, projectId: string, folder: boolean, at: string | null) =>
    ({ id, name: id, project_id: projectId, project_name: projectId, folder, source: "x", build: at ? { finished_at: at } : null }) as LibraryPart;
  const all = [
    built("hook", "c1", false, "2026-11-01T00:00:00Z"),
    built("bin", "shelf", true, "2026-11-03T00:00:00Z"),
    built("rail", "shelf", true, "2026-10-01T00:00:00Z"),
    built("clip", "c2", false, "2026-11-02T00:00:00Z"),
  ];
  const shelf = project("shelf", "Shelf", true, 2);
  const cards = libraryCards(all, [shelf], all, "built");
  assert.deepEqual(
    cards.map((c) => (c.kind === "project" ? `project:${c.summary.name}:${c.held.map((p) => p.name)}` : c.part.name)),
    ["project:Shelf:bin,rail", "clip", "hook"],
  );
  // Without projects to group, as inside one or while searching, every part is a card.
  assert.deepEqual(libraryCards(all, null, all, "built").map((c) => c.kind), ["part", "part", "part", "part"]);
});

test("archived parts are separated and omitted from project card thumbnails", () => {
  const mk = (id: string, projectId: string, folder: boolean, archived: boolean) =>
    ({ id, name: id, project_id: projectId, project_name: projectId, folder, archived, source: "x", build: null }) as LibraryPart;
  const all = [mk("bin", "shelf", true, false), mk("old_bin", "shelf", true, true), mk("hook", "c1", false, true)];
  assert.deepEqual(activeParts(all).map((p) => p.id), ["bin"]);
  assert.deepEqual(archivedParts(all).map((p) => p.id), ["old_bin", "hook"]);
  const shelf = project("shelf", "Shelf", true, 1);
  const cards = libraryCards(activeParts(all), [shelf], all, "built");
  assert.equal(cards.length, 1);
  assert.equal(cards[0].kind, "project");
  if (cards[0].kind === "project") {
    assert.deepEqual(cards[0].held.map((p) => p.id), ["bin"]);
  }
});

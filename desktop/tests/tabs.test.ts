import assert from "node:assert/strict";
import test from "node:test";
import { addTab, closeTab, keepProjects, NO_TABS, openTab, readTabs, renameInTabs, settleActive, stepTab, writeTabs, type Tabs } from "../src/tabs.ts";

// A folder has one tab, whichever of its parts is on screen; a part on its own is its tab.
const shelf = { projectId: "shelf", part: "bin" };
const hook = { projectId: "hook", part: null };
const desk = { projectId: "desk", part: null };

const three: Tabs = { open: [shelf, hook, desk], active: 1 };

test("opening a part adds a tab after the others and shows it", () => {
  assert.deepEqual(openTab(NO_TABS, shelf), { open: [shelf], active: 0 });
  assert.deepEqual(openTab({ open: [shelf], active: 0 }, hook), { open: [shelf, hook], active: 1 });
});

test("a part the library started joins the tabs without taking the person off theirs", () => {
  assert.deepEqual(addTab({ open: [shelf], active: 0 }, hook), { open: [shelf, hook], active: 0 });
  assert.deepEqual(addTab(three, { projectId: "shelf", part: null }), three);
});

test("opening a part in a folder that has a tab brings that tab forward on the part", () => {
  const rail = { projectId: "shelf", part: "rail" };
  assert.deepEqual(openTab(three, rail), { open: [rail, hook, desk], active: 0 });
  assert.equal(openTab(three, hook), three);
});

test("moving to another part of the same folder keeps the one tab", () => {
  const overview = { projectId: "shelf", part: null };
  const onShelf: Tabs = { ...three, active: 0 };
  assert.deepEqual(settleActive(onShelf, overview), { open: [overview, hook, desk], active: 0 });
  assert.equal(settleActive(onShelf, shelf), onShelf);
});

test("moving in place to a project with its own tab keeps that tab and drops this one", () => {
  assert.deepEqual(settleActive(three, desk), { open: [shelf, desk], active: 1 });
  const rail = { projectId: "shelf", part: "rail" };
  assert.deepEqual(settleActive(three, rail), { open: [rail, desk], active: 0 });
});

test("moving in place with no tabs opens one", () => {
  assert.deepEqual(settleActive(NO_TABS, shelf), { open: [shelf], active: 0 });
});

test("closing the active tab shows the next one, or the one before at the end", () => {
  assert.deepEqual(closeTab(three, 1), { open: [shelf, desk], active: 1 });
  assert.deepEqual(closeTab({ ...three, active: 2 }, 2), { open: [shelf, hook], active: 1 });
});

test("closing a tab before the active one keeps the same part on screen", () => {
  assert.deepEqual(closeTab(three, 0), { open: [hook, desk], active: 0 });
  assert.deepEqual(closeTab(three, 2), { open: [shelf, hook], active: 1 });
});

test("closing the last tab leaves none", () => {
  assert.deepEqual(closeTab({ open: [shelf], active: 0 }, 0), NO_TABS);
});

test("stepping wraps at both ends", () => {
  assert.equal(stepTab({ ...three, active: 2 }, 1).active, 0);
  assert.equal(stepTab({ ...three, active: 0 }, -1).active, 2);
  assert.equal(stepTab(NO_TABS, 1), NO_TABS);
});

test("a rename follows the part on screen in its folder's tab", () => {
  assert.deepEqual(renameInTabs(three, "shelf", "bin", "tray").open[0], { projectId: "shelf", part: "tray" });
  assert.equal(renameInTabs(three, "shelf", "lid", "top"), three);
});

test("a container that is gone closes its tabs", () => {
  assert.deepEqual(keepProjects(three, (id) => id !== "hook"), { open: [shelf, desk], active: 1 });
  assert.deepEqual(keepProjects(three, () => false), NO_TABS);
});

test("tabs saved one per part of a folder come back as one tab", () => {
  const store = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  } as Storage;
  writeTabs({ open: [shelf, hook, { projectId: "shelf", part: "rail" }], active: 2 });
  assert.deepEqual(readTabs(), { open: [shelf, hook], active: 0 });
});

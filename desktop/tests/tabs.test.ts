import assert from "node:assert/strict";
import test from "node:test";
import { closeTab, keepProjects, NO_TABS, openTab, renameInTabs, settleActive, stepTab, type Tabs } from "../src/tabs.ts";

const bin = { projectId: "shelf", part: "bin" };
const rail = { projectId: "shelf", part: "rail" };
const hook = { projectId: "hook", part: null };

const three: Tabs = { open: [bin, rail, hook], active: 1 };

test("opening a part adds a tab after the others and shows it", () => {
  assert.deepEqual(openTab(NO_TABS, bin), { open: [bin], active: 0 });
  assert.deepEqual(openTab({ open: [bin], active: 0 }, hook), { open: [bin, hook], active: 1 });
});

test("opening a part that has a tab brings that tab forward", () => {
  assert.deepEqual(openTab(three, bin), { ...three, active: 0 });
  assert.equal(openTab(three, rail), three);
});

test("moving to another part in place changes the active tab", () => {
  const other = { projectId: "shelf", part: "lid" };
  assert.deepEqual(settleActive(three, other), { open: [bin, other, hook], active: 1 });
  assert.equal(settleActive(three, rail), three);
});

test("moving in place to a part with its own tab keeps that tab and drops this one", () => {
  assert.deepEqual(settleActive(three, hook), { open: [bin, hook], active: 1 });
  assert.deepEqual(settleActive(three, bin), { open: [bin, hook], active: 0 });
});

test("moving in place with no tabs opens one", () => {
  assert.deepEqual(settleActive(NO_TABS, bin), { open: [bin], active: 0 });
});

test("closing the active tab shows the next one, or the one before at the end", () => {
  assert.deepEqual(closeTab(three, 1), { open: [bin, hook], active: 1 });
  assert.deepEqual(closeTab({ ...three, active: 2 }, 2), { open: [bin, rail], active: 1 });
});

test("closing a tab before the active one keeps the same part on screen", () => {
  assert.deepEqual(closeTab(three, 0), { open: [rail, hook], active: 0 });
  assert.deepEqual(closeTab(three, 2), { open: [bin, rail], active: 1 });
});

test("closing the last tab leaves none", () => {
  assert.deepEqual(closeTab({ open: [bin], active: 0 }, 0), NO_TABS);
});

test("stepping wraps at both ends", () => {
  assert.equal(stepTab({ ...three, active: 2 }, 1).active, 0);
  assert.equal(stepTab({ ...three, active: 0 }, -1).active, 2);
  assert.equal(stepTab(NO_TABS, 1), NO_TABS);
});

test("a rename follows the part into its tab", () => {
  assert.deepEqual(renameInTabs(three, "shelf", "rail", "rail_long").open[1], { projectId: "shelf", part: "rail_long" });
  assert.equal(renameInTabs(three, "shelf", "lid", "top"), three);
});

test("a draft's tab takes the name the agent gives its part, even out of sight", () => {
  const draft = { projectId: "shelf", part: null };
  const open: Tabs = { open: [bin, draft, hook], active: 2 };
  assert.deepEqual(renameInTabs(open, "shelf", null, "lid"), { open: [bin, { projectId: "shelf", part: "lid" }, hook], active: 2 });
});

test("a rename onto a part that has a tab merges the two", () => {
  assert.deepEqual(renameInTabs(three, "shelf", "rail", "bin"), { open: [bin, hook], active: 0 });
});

test("a container that is gone closes its tabs", () => {
  const tabs: Tabs = { open: [bin, hook, rail], active: 1 };
  assert.deepEqual(keepProjects(tabs, (id) => id !== "shelf"), { open: [hook], active: 0 });
  assert.deepEqual(keepProjects(tabs, () => false), NO_TABS);
});

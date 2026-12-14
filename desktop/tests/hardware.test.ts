import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import type { HardwareItem } from "@nurb/ui";
import { groupHardware, hardwareTypes, photoAgent } from "../src/hardware.ts";

const screw = (length: number): HardwareItem => ({
  kind: "screw", size: "M3", length, head: "socket", count: 0, name: `M3 × ${length} mm socket-head screw`,
});
const items: HardwareItem[] = [
  screw(12), { kind: "nut", size: "M3", count: 0, name: "M3 hex nut" }, screw(8),
];

test("the drawer groups by type and sorts lengths without changing saved order", () => {
  const { groups, searching } = groupHardware(items, "");
  assert.equal(searching, false);
  assert.deepEqual(groups.map((group) => group.kind), ["screw", "nut"]);
  assert.deepEqual(groups[0].rows.map((item) => item.length), [8, 12]);
  assert.deepEqual(groups[0].sizes, ["M3"]);
  assert.equal(items[0].length, 12);
});

test("search accepts label dimensions and words in any order", () => {
  assert.deepEqual(groupHardware(items, "m3x8").groups[0].rows, [screw(8)]);
  assert.equal(groupHardware(items, "screws M3").groups[0].rows.length, 2);
  assert.equal(groupHardware(items, "M3").groups.length, 2);
  assert.deepEqual(groupHardware(items, "M5"), { groups: [], searching: true });
});

test("each group has an offline render for both themes", () => {
  for (const kind of Object.keys(hardwareTypes)) {
    for (const suffix of ["", ".dark"]) {
      assert.ok(existsSync(new URL(`../public/hardware/${kind}${suffix}.png`, import.meta.url)));
    }
  }
});

test("scans prefer the best signed-in agent and never use signed-out agents", () => {
  const claude = { id: "claude", loggedIn: true };
  const codex = { id: "codex", loggedIn: true };
  const gemini = { id: "antigravity", loggedIn: true };
  assert.equal(photoAgent([claude, gemini, codex]), codex);
  assert.equal(photoAgent([claude, gemini]), gemini);
  assert.equal(photoAgent([{ ...codex, loggedIn: null }, claude]), claude);
  assert.equal(photoAgent([{ ...claude, loggedIn: false }]), undefined);
  assert.equal(photoAgent([]), undefined);
});

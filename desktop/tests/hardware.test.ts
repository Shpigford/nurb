import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import type { HardwareItem } from "@nurb/ui";
import { groupHardware, hardwareTypes, photoAgent, scanPhotos, sizesLine } from "../src/hardware.ts";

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

test("the drawer keeps washer styles and labeled components searchable", () => {
  const kit: HardwareItem[] = [
    { kind: "washer", style: "lock", size: "M3", name: "M3 lock washer", count: 0 },
    { kind: "washer", style: "flat", size: "M3", name: "M3 flat washer", count: 0 },
    { kind: "pulley", size: "GT2 20T", name: "GT2 20T pulley", count: 0 },
  ];
  assert.deepEqual(groupHardware(kit, "lock M3").groups[0].rows, [kit[0]]);
  assert.deepEqual(groupHardware(kit, "20t GT2").groups[0].rows, [kit[2]]);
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

test("a large photo selection reaches one review in order, including the final partial batch", async () => {
  const paths = Array.from({ length: 17 }, (_, i) => `photo-${i}.jpg`);
  const offsets: number[] = [];
  const result = await scanPhotos(paths, async (batch, offset) => {
    offsets.push(offset);
    return batch;
  });
  assert.deepEqual(offsets, [0, 4, 8, 12, 16]);
  assert.deepEqual(result, { rows: paths, failed: [] });
});

test("a failed batch preserves other results and a total failure surfaces the error", async () => {
  const paths = Array.from({ length: 9 }, (_, i) => String(i));
  const result = await scanPhotos(paths, async (batch, offset) => {
    if (offset === 4) throw new Error("Unreadable");
    return batch;
  });
  assert.deepEqual(result, { rows: ["0", "1", "2", "3", "8"], failed: ["4", "5", "6", "7"] });
  await assert.rejects(scanPhotos(paths, async () => { throw new Error("Offline"); }), /Offline/);
});

test("a kind's sizes read as they are sold, with mm said once", () => {
  assert.equal(sizesLine("magnet", ["6x3", "10x5x2"]), "6 × 3 · 10 × 5 × 2 mm");
  assert.equal(sizesLine("zip_tie", ["3.6"]), "3.6 mm");
  assert.equal(sizesLine("screw", ["M3", "#8"]), "M3 · #8");
});

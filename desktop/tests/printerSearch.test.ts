import assert from "node:assert/strict";
import test from "node:test";
import { searchNetwork } from "../src/printerSearch.ts";

const first = { serial: "FIRST", name: "Upstairs", host: "192.168.1.10", profile: "bambu_a1_mini", machine_id: null };
const second = { ...first, serial: "SECOND", name: "Studio", host: "192.168.1.11", profile: "bambu_p1s" };

test("recover after permission, keep staggered printers and deduplicate by serial", async () => {
  const windows = [[], [first], [second], [{ ...first, name: "Renamed" }]];
  const results: [string[], boolean][] = [];
  await searchNetwork(
    async () => ({ blocked: windows.length === 4, busy: true, printers: windows.shift()! }),
    new AbortController().signal,
    (result, searching) => results.push([result.printers.map((p) => p.name), searching]),
  );
  assert.deepEqual(results, [[[], true], [["Upstairs"], true], [["Upstairs", "Studio"], true], [["Renamed", "Studio"], false]]);
});

test("closing the dialog ignores the pending response and stops discovery", async () => {
  const search = new AbortController();
  await searchNetwork(async () => {
    search.abort();
    return { printers: [first], blocked: false, busy: false };
  }, search.signal, () => assert.fail("closed search updated"));
});

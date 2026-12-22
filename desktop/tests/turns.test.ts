import assert from "node:assert/strict";
import test from "node:test";
import { applyUpdate, librarySide, type TurnStatus } from "../src/turns.ts";

const status: TurnStatus = {
  agent: "codex",
  session: "s1",
  phase: "running",
  scanning: false,
  since: 1,
  current: null,
  queue: [],
  paused: false,
  permissions: [],
  trouble: null,
  retry: false,
};

test("a screen that opens mid-turn gets what it missed, then follows along", () => {
  let turn = applyUpdate(null, {
    type: "snapshot",
    status,
    entries: [{ at: 10, event: { type: "agent_text", text: "Making " } }],
  });
  turn = applyUpdate(turn, { type: "event", entry: { at: 20, event: { type: "agent_text", text: "it." } } });
  assert.deepEqual(turn?.items, [{ kind: "agent", text: "Making it." }]);
  assert.equal(turn?.heard, 20);
  turn = applyUpdate(turn, { type: "event", entry: { at: 30, row: "r1", event: { type: "prose", text: "Making it." } } });
  turn = applyUpdate(turn, { type: "status", status: { ...status, phase: "idle" } });
  assert.deepEqual(turn?.items, [{ kind: "agent", text: "Making it.", row: "r1" }]);
  assert.equal(turn?.status.phase, "idle");
});

test("a new snapshot replaces everything the last turn left", () => {
  const before = applyUpdate(null, {
    type: "snapshot",
    status,
    entries: [{ at: 10, event: { type: "note", text: "an old note" } }],
  });
  const after = applyUpdate(before, { type: "snapshot", status: { ...status, phase: "starting" }, entries: [] });
  assert.deepEqual(after?.items, []);
});

test("a part shows the library's turn without repeating what it has a copy of", () => {
  let turn = applyUpdate(null, {
    type: "snapshot",
    status,
    entries: [{ at: 1, row: "old", event: { type: "prose", text: "An earlier answer." } }],
  });
  turn = applyUpdate(turn, { type: "event", entry: { at: 2, row: "r1", event: { type: "prose", text: "I'll make it." } } });
  turn = applyUpdate(turn, { type: "event", entry: { at: 3, event: { type: "agent_text", text: "Nearly" } } });
  assert.ok(turn);
  const words = (messages: { from_library?: string }[]) => librarySide(turn, messages).map((item) => "text" in item && item.text);
  assert.deepEqual(words([]), ["I'll make it.", "Nearly"]);
  assert.deepEqual(words([{ from_library: "r1" }]), ["Nearly"]);
});

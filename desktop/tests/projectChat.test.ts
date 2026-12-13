import assert from "node:assert/strict";
import test from "node:test";
import { projectChat } from "../../packages/workbench/src/projectChat.ts";

const parts = [
  { name: "hook", id: "a" },
  { name: "bin", id: "b" },
  { name: "lid", assembly: "bin", id: "c" },
];
const rows = [{ part: "hook" }, { part: null }, { part: "lid" }, { part: "bin" }, { part: "removed" }];

test("a part has its own chat and Overview keeps the unassigned history", () => {
  assert.deepEqual(projectChat(parts, rows, "hook"), { id: "a", messages: [rows[0]] });
  assert.deepEqual(projectChat(parts, rows, null), { id: null, messages: [rows[1], rows[4]] });
});

test("an assembly and its pieces open the same conversation", () => {
  for (const selected of ["lid", "bin"]) {
    assert.deepEqual(projectChat(parts, rows, selected), { id: "b", messages: [rows[2], rows[3]] });
  }
});

test("a draft stays separate while the selection and transcript catch up", () => {
  assert.deepEqual(projectChat(parts, rows, "draft", "d"), { id: "d", messages: [] });
  assert.equal(projectChat(parts, rows, "draft"), null);
});

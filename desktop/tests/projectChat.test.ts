import assert from "node:assert/strict";
import test from "node:test";
import { projectChat } from "../../packages/workbench/src/projectChat.ts";

const parts = [
  { name: "hook", id: "a" },
  { name: "bin", id: "b" },
  { name: "lid", assembly: "bin", id: "c" },
];
const rows = [{ part: "hook" }, { part: null }, { part: "lid" }, { part: "bin" }, { part: "removed" }];

test("a part has its own chat and only explicit project messages appear in Overview", () => {
  assert.deepEqual(projectChat("project", parts, rows, "hook"), { id: "a", messages: [rows[0]] });
  const project = { part: null, project_chat: true };
  const removed = { part: "gone", project_chat: true };
  assert.deepEqual(projectChat("project", parts, [...rows, project, removed], null), {
    id: "project",
    messages: [project],
    history: [rows[1], rows[4], removed],
  });
});

test("an assembly and its pieces open the same conversation", () => {
  for (const selected of ["lid", "bin"]) {
    assert.deepEqual(projectChat("project", parts, rows, selected), { id: "b", messages: [rows[2], rows[3]] });
  }
});

test("a draft stays separate while the selection and transcript catch up", () => {
  assert.deepEqual(projectChat("project", parts, rows, "draft", "d"), { id: "d", messages: [] });
  assert.equal(projectChat("project", parts, rows, "draft"), null);
});

import assert from "node:assert/strict";
import test from "node:test";
import { chatBeside, projectChat } from "../../packages/workbench/src/projectChat.ts";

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

test("the chat somebody is in stays through every change the agent makes to the part on the stage", () => {
  const project = { id: "project", parts, messages: rows };
  assert.equal(chatBeside(project, null, "bin").id, "b");
  // Another name: the stage still has the old one for a moment, or for good.
  const renamed = { ...project, parts: [parts[0], { ...parts[1], name: "box" }, { ...parts[2], assembly: "box" }], messages: [{ part: "box" }] };
  assert.deepEqual(chatBeside(renamed, "b", "bin"), { id: "b", messages: [{ part: "box" }] });
  // The stage went to a new assembly by itself.
  assert.equal(chatBeside({ ...project, parts: [...parts, { name: "crate", id: "d" }] }, "b", "crate").id, "b");
  // A piece is gone, and its assembly's conversation isn't.
  assert.equal(chatBeside({ ...project, parts: parts.slice(0, 2) }, "b", "lid").id, "b");
  // Its assembly is gone, and a new one took the pieces and what was said about them.
  const crate = [{ ...parts[2], assembly: "crate" }, { name: "crate", id: "d" }];
  assert.equal(chatBeside({ ...project, parts: crate }, "b", "bin").id, "d");
  // All of it is gone. There is still a chat.
  assert.equal(chatBeside({ ...project, parts: [] }, "b", "bin").id, "project");
  // Somebody went to the overview.
  assert.equal(chatBeside(project, "b", null).id, "project");
});

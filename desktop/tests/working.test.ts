import assert from "node:assert/strict";
import test from "node:test";
import { turnChat } from "../../packages/workbench/src/projectChat.ts";
import { settledIn, workingIn, type Turn, type TurnActivity, type TurnMessage, type TurnStatus } from "../src/turns.ts";

const message = (id: string, chatId: string | null): TurnMessage => ({ id, text: "rounder", files: [], agent: "codex", chatId });
const turn = (status: Partial<TurnStatus>): Turn => ({
  status: { chatId: null, agent: "codex", session: "s1", phase: "running", scanning: false, since: 1, current: null, queue: [], paused: false, permissions: [], trouble: null, retry: false, ...status },
  items: [],
  heard: 0,
});
const activity: TurnActivity = { projectId: "p", chatId: "a", message: "m1", agent: "claude", busy: true, completed: false, stopped: false };

const badge = { id: "a", name: "badge" };
const star = { id: "b", name: "star" };
const clicker = { id: "c", name: "clicker" };
const inClicker = [{ ...badge, assembly: "clicker" }, { ...star, assembly: "clicker" }, clicker];
const asked = (part: string | null, id = "m1") => ({ id, role: "user", part });
const project = (parts: { id: string; name: string; assembly?: string }[], part: string | null = "badge") => ({ id: "p", folder: true, parts, messages: [asked(part)] });

test("a turn stays in its conversation while its own work moves that conversation", () => {
  assert.equal(turnChat({ ...project([badge]), folder: false }, null, "m1"), null);
  // The second part makes a project of it, and the assembly takes both in.
  assert.equal(turnChat(project([badge, star]), null, "m1"), "a");
  assert.equal(turnChat(project(inClicker), null, "m1"), "c");
  assert.equal(turnChat(project(inClicker), "a", "m1"), "c");
  assert.equal(turnChat(project(inClicker), "b", "m1"), "c");
  // Its message can be missing for a moment, and the last thing said stands for it.
  assert.equal(turnChat(project([badge, star]), null, "not here yet"), "a");
});

test("a turn about a sibling, the project or a part with no row yet is not this part's", () => {
  assert.equal(turnChat(project([badge, star], "star"), "b", "m1"), "b");
  assert.equal(turnChat(project([badge, star], null), "p", "m1"), "p");
  assert.equal(turnChat(project([badge, star], null), null, "m1"), "p");
  assert.equal(turnChat(project([badge, star]), "draft", "m9"), "draft");
});

test("what waits behind a turn moves with it, and what another chat queued stays there", () => {
  const { parts, messages } = project([...inClicker, { id: "d", name: "stand" }]);
  const home = (chatId: string | null, id: string | null) => turnChat({ id: "p", folder: true, parts, messages }, chatId, id);
  const { status } = settledIn(turn({ chatId: "a", current: message("m1", "a"), queue: [message("m2", "a"), message("m3", "d")] }), home);
  assert.equal(status.chatId, "c");
  assert.equal(status.current?.chatId, "c");
  assert.deepEqual(status.queue.map((m) => m.chatId), ["c", "d"]);
});

test("the app's word stands in only until the turn itself is here", () => {
  assert.deepEqual(workingIn(null, activity), { agent: "claude", chatId: "a", message: "m1", stopping: false });
  assert.equal(workingIn(null, undefined), null);
  // It ended while the person was elsewhere, and an older word about it is still around.
  assert.equal(workingIn(turn({ phase: "idle" }), activity), null);
  assert.equal(workingIn(turn({ phase: "restoring" }), activity), null);
  assert.deepEqual(workingIn(turn({ chatId: "c", phase: "stopping", current: message("m1", "c") }), undefined), { agent: "codex", chatId: "c", message: "m1", stopping: true });
});

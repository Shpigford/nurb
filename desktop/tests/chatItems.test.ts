import assert from "node:assert/strict";
import test from "node:test";
import {
  activity,
  applyChatEvent,
  claudeNote,
  mentionedParts,
  pruneLanded,
  toolWords,
  type ChatEvent,
  type Item,
} from "../src/chatItems.ts";

const fold = (events: [ChatEvent, number][]): Item[] =>
  events.reduce<Item[]>((items, [event, at]) => applyChatEvent(items, event, at), []);

const START = Date.parse("2026-09-15T12:00:00Z");

test("a Claude turn leaves the finished step and the streaming text", () => {
  const items = fold([
    [{ type: "agent_text", text: "Making " }, START],
    [{ type: "agent_text", text: "the clip." }, START + 100],
    [
      {
        type: "tool_call",
        id: "t1",
        title: "write_part_source",
        kind: "nurb",
        status: "in_progress",
        input: '{"project_id":"p1","part_name":"cable_clip","source":"..."}',
      },
      START + 200,
    ],
  ]);

  assert.equal(items.length, 2);
  assert.deepEqual(items[0], { kind: "agent", text: "Making the clip." });
  const step = items[1];
  assert.equal(step.kind, "step");
  if (step.kind !== "step") return;
  assert.equal(step.toolKind, "nurb");
  assert.equal(step.step.verb, "write");
  assert.equal(step.step.object, "cable_clip");
  assert.equal(step.step.status, "running");
});

test("a nurb step leaves the overlay once its own transcript row lands", () => {
  const call: ChatEvent = {
    type: "tool_call",
    id: "t1",
    title: "write_part_source",
    kind: "nurb",
    status: "in_progress",
    input: '{"project_id":"p1","part_name":"cable_clip","source":"..."}',
  };
  const done: ChatEvent = {
    type: "tool_call_update",
    id: "t1",
    status: "completed",
    output: "wrote cable_clip",
  };
  const items = fold([
    [call, START],
    [done, START + 2500],
  ]);
  const steps = (list: Item[]) => list.filter((item) => item.kind === "step");
  assert.equal(steps(items).length, 1, "the step waits for its row");

  // An older row for the same tool is not this call's row.
  const row = (at: number, payload: object) => [{ id: "r", created_at: new Date(at).toISOString(), payload }];
  const older = row(START - 1000, { type: "step", tool: "write_part_source" });
  assert.equal(steps(pruneLanded(items, older)).length, 1);
  const landed = row(START + 2400, { type: "build", tool: "write_part_source" });
  assert.deepEqual(pruneLanded(items, landed), []);
});

test("a nurb call that never reached the serve keeps its failure on screen", () => {
  const items = fold([
    [
      { type: "tool_call", id: "t1", title: "run_build", kind: "nurb", status: "in_progress" },
      START,
    ],
    [
      { type: "tool_call_update", id: "t1", status: "failed", output: "MCP server nurb failed" },
      START + 100,
    ],
  ]);
  const later = [{ id: "r", created_at: new Date(START + 500).toISOString(), payload: { type: "step", tool: "get_project" } }];
  assert.equal(pruneLanded(items, later).length, 1);
  assert.equal(items[0].kind === "step" && items[0].step.status, "failed");
});

test("an ACP step stays put and records how long it took", () => {
  const items = fold([
    [
      {
        type: "tool_call",
        id: "t1",
        title: "Edit parts/cable_clip.py",
        kind: "edit",
        status: "in_progress",
      },
      START,
    ],
    [{ type: "tool_call_update", id: "t1", status: "completed", output: "ok" }, START + 1500],
  ]);

  assert.equal(items.length, 1);
  const step = items[0];
  assert.equal(step.kind, "step");
  if (step.kind !== "step") return;
  assert.equal(step.step.verb, "edit");
  assert.equal(step.step.object, "cable_clip");
  assert.equal(step.step.status, "done");
  assert.ok(step.step.elapsed_s !== undefined && step.step.elapsed_s >= 0);
  assert.equal(step.step.output, "ok");
});

test("a nurb tool with no named part reads as its own words", () => {
  assert.deepEqual(toolWords("list_project_parts", "nurb", undefined), ["list", "project parts"]);
});

test("the words landing clear the finished steps before them, not the failures", () => {
  const items = fold([
    [{ type: "tool_call", id: "t1", title: "Read", kind: "read", status: "in_progress" }, START],
    [{ type: "tool_call_update", id: "t1", status: "completed" }, START + 10],
    [{ type: "tool_call", id: "t2", title: "run_build", kind: "nurb", status: "in_progress" }, START + 20],
    [{ type: "tool_call_update", id: "t2", status: "failed", output: "MCP server nurb failed" }, START + 30],
    [{ type: "agent_text", text: "That did not build." }, START + 40],
    [{ type: "prose", text: "That did not build." }, START + 50],
  ]);
  assert.equal(items.length, 2);
  assert.equal(items[0].kind === "step" && items[0].step.id, "t2");
  assert.deepEqual(items[1], { kind: "agent", text: "That did not build.", row: undefined });
});

test("a finished block stays on screen until its row is in the transcript", () => {
  let items = applyChatEvent([{ kind: "note", text: "starting" }], { type: "agent_text", text: "Do" }, START);
  items = applyChatEvent(items, { type: "prose", text: "Done." }, START + 10, "row-1");
  assert.deepEqual(items, [
    { kind: "note", text: "starting" },
    { kind: "agent", text: "Done.", row: "row-1" },
  ]);
  // What comes next is a block of its own.
  items = applyChatEvent(items, { type: "agent_text", text: "And" }, START + 20);
  assert.equal(items.length, 3);
  const landed = { id: "row-1", created_at: new Date(START + 15).toISOString() };
  assert.deepEqual(pruneLanded(items, [landed]), [
    { kind: "note", text: "starting" },
    { kind: "agent", text: "And" },
  ]);
});

test("each Claude Code failure says what to do about it", () => {
  assert.equal(claudeNote("claude_missing"), null);
  assert.match(String(claudeNote("claude_outdated: 2.1.100")), /you have 2\.1\.100/);
  assert.equal(claudeNote("auth_required"), null);
  assert.equal(claudeNote("something else broke"), null);
});

test("the working line names the running call in plain words", () => {
  const running = fold([
    [{ type: "tool_call", id: "t1", title: "get_project", kind: "nurb", status: "in_progress" }, START],
    [{ type: "tool_call_update", id: "t1", status: "completed" }, START + 10],
    [{ type: "tool_call", id: "t2", title: "edit_part_source", kind: "nurb", status: "in_progress" }, START + 20],
  ]);
  assert.equal(activity(running), "building the part");
  // A long build is still the build, however quiet it is.
  assert.equal(activity(running, 10 * 60_000), "building the part");
  const drawing = fold([[{ type: "tool_call", id: "t3", title: "export_document", kind: "nurb", status: "in_progress" }, START]]);
  assert.equal(activity(drawing), "drawing the pages");
});

test("with no call running the line says the agent is thinking, and for how long once it is quiet", () => {
  assert.equal(activity([]), "thinking");
  assert.equal(activity([], 29_000), "thinking");
  assert.equal(activity([], 45_000), "thinking (45 s)");
  assert.equal(activity([], 75_000), "measuring twice (1 min)");
  assert.equal(activity([], 4 * 60_000), "doodling in the margins (4 min)");
  assert.match(activity([], 19.5 * 60_000), / \(19 min\)$/);
});

test("agent prose names a part by slug, by its words, or by its title", () => {
  const parts = [
    { name: "phone_stand_fit_test", title: "Puck Fit Test" },
    { name: "rib_grip" },
    { name: "lid" },
  ];
  assert.deepEqual(mentionedParts("Next step is still the Puck Fit Test ring.", parts), ["phone_stand_fit_test"]);
  assert.deepEqual(mentionedParts("Leave `rib_grip` alone, and the phone stand fit test too.", parts), [
    "phone_stand_fit_test",
    "rib_grip",
  ]);
  assert.deepEqual(mentionedParts("The lidded box and the puck fit are fine.", parts), []);
});

test("thinking between tool calls stays one Thinking row", () => {
  const call = (id: string): ChatEvent => ({ type: "tool_call", id, title: "pwd", kind: "execute", status: "in_progress" });
  const items = fold([
    [{ type: "agent_thought", text: "Reading the guide. " }, START],
    [call("t1"), START + 100],
    [{ type: "agent_thought", text: "Listing the folder." }, START + 200],
    [call("t2"), START + 300],
    [{ type: "agent_text", text: "Done." }, START + 400],
    [{ type: "agent_thought", text: "Checking it." }, START + 500],
  ]);
  const thoughts = items.filter((item) => item.kind === "thought");
  assert.deepEqual(thoughts, [
    { kind: "thought", text: "Reading the guide. Listing the folder." },
    { kind: "thought", text: "Checking it." },
  ]);
});

test("looking up a past decision tells the person which history is being checked", () => {
  const items = fold([
    [{ type: "tool_call", id: "lookup", title: "read_project_chat", kind: "nurb", status: "in_progress" }, START],
  ]);
  assert.equal(activity(items, 0), "checking earlier chats");
});

test("a search of the web is said as one, whatever an agent calls it", () => {
  const said = (title: string, kind: string) => activity(fold([[{ type: "tool_call", id: "w", title, kind, status: "in_progress" }, START]]));
  for (const [title, kind] of [["WebSearch", "fetch"], ["WebFetch", "fetch"], ["Searching the web", "search"], ["web_search", "other"], ["MCP Tool read_page", "execute"], ["Web Search: HW-364A", "search"], ['"HW-364A" on Web', "search"]])
    assert.equal(said(title, kind), "looking something up", title);
  assert.equal(said("Searching parts for chamfer", "search"), "working");
});

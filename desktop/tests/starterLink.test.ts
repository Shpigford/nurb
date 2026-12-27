import assert from "node:assert/strict";
import test from "node:test";
import { isStarterLink, starterNamed } from "../src/starterLink.ts";

test("a starter link carries a plain name", () => {
  assert.equal(starterNamed("nurb://starter/tool_tote"), "tool_tote");
  // Some systems add the slash themselves.
  assert.equal(starterNamed("nurb://starter/tool_tote/"), "tool_tote");
});

test("anything more than a name is still a starter link, with no name in it", () => {
  const odd = [
    "nurb://starter",
    "nurb://starter/",
    "nurb://starter?name=tool_tote",
    "nurb://starter/tool_tote?without=3D%20printer",
    "nurb://starter/tool_tote#text",
    "nurb://starter/tool_tote/extra",
    "nurb://starter/../tool_tote",
    "nurb://starter/%2e%2e%2fetc",
    "nurb://starter//etc/passwd",
    "nurb://starter/C:\\\\Windows",
    "nurb://starter/tool%20tote",
    "nurb://starter/tool_tote%00",
    "nurb://starter/tool_tote\n",
    "nurb://starter/Tool_Tote",
    "nurb://starter/t\u043eol_tote",
    "nurb://starter/__proto__",
    "nurb://starter/<img src=x>",
    `nurb://starter/${"a".repeat(5000)}`,
  ];
  for (const link of odd) {
    assert.ok(isStarterLink(link), link);
    assert.equal(starterNamed(link), null, link);
  }
});

test("the other links are not starters", () => {
  for (const link of ["nurb://open/Abcde12345", "nurb://ask?text=nurb://starter/tool_tote", "nurb://starters/tool_tote", "https://nurb.app/starter/tool_tote"]) {
    assert.ok(!isStarterLink(link), link);
  }
});

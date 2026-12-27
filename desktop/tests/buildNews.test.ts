import assert from "node:assert/strict";
import { test } from "node:test";
import { finished, seenNow } from "../src/buildNews.ts";

const part = (id: string, project_id: string, build: string | null, finished_at: string | null = "2026-12-26") => ({ id, project_id, build: build ? { id: build, finished_at } : null });

test("a build is news only in the project somebody has open", () => {
  const before = seenNow([part("lid", "box", "b1", "2026-12-25"), part("drawer", "rack", "b2", "2026-12-25")]);
  const now = [part("lid", "box", "b3"), part("drawer", "rack", "b4")];
  assert.deepEqual(finished(now, before, "box").map((p) => p.id), ["lid"]);
  assert.deepEqual(finished(now, before, "rack").map((p) => p.id), ["drawer"]);
  assert.deepEqual(finished(now, before, null), []);
});

test("what was there already, is still building or has just arrived is no news", () => {
  const before = seenNow([part("lid", "box", "b1"), part("base", "box", null)]);
  assert.deepEqual(finished([part("lid", "box", "b1"), part("base", "box", "b2", null), part("new", "box", "b3")], before, "box"), []);
  assert.deepEqual(finished([part("base", "box", "b2")], before, "box").map((p) => p.id), ["base"]);
});

test("an old build that a newer nurb looked at again is no news", () => {
  const before = seenNow([part("lid", "box", "b1")]);
  assert.deepEqual(finished([part("lid", "box", "b1-again")], before, "box"), []);
});

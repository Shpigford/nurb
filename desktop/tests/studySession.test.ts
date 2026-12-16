import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { useStudySession } from "../src/study/session.ts";
import { versions } from "../../study/public/models.mjs";

test("lost replies, unavailable results and reconnecting never replay a vote", async (t) => {
  const { window } = new JSDOM("<main></main>", { url: "http://localhost", pretendToBeVisual: true });
  const { document, localStorage } = window;
  Object.assign(globalThis, { window, document, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: localStorage });
  Object.defineProperty(navigator, "onLine", { value: true });
  const root = createRoot(document.querySelector("main")!);
  let session: ReturnType<typeof useStudySession>;
  function App() {
    session = useStudySession();
    return null;
  }
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });

  const picks: object[] = [];
  let reportsAvailable = false;
  const cards = Array.from({ length: 12 }, (_, i) => ({ a: "a" + i, b: "b" + i }));
  const all = { models: {}, configs: {}, direct: {}, within: {} };
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (url.endsWith("/community")) return Response.json({ error: true }, { status: 503 });
    if (url.endsWith("/pick")) {
      picks.push(JSON.parse(String(init.body)));
      if (picks.length === 1) throw Error("Dropped reply after commit");
      return Response.json({ ok: true });
    }
    if (url.endsWith("/profile")) {
      if (!reportsAvailable) throw Error("Unavailable");
      return Response.json({ versions, count: 12, insights: { all }, favorites: [] });
    }
    return Response.json(picks.length
      ? { ticket: "second", total: 12, cards, votes: [] }
      : { ticket: "first", total: 11, cards, votes: Array(11).fill("A") });
  });

  await act(() => root.render(createElement(App)));
  await act(async () => { session.open("vote"); await session.play(); });
  await act(() => session.play("A"));
  assert.equal(session.failed, true);
  assert.equal(session.card, undefined);
  await act(() => session.play());
  await act(() => wait(10));
  assert.equal(session.tab, "personal");
  assert.equal(session.reportFailed, true);
  assert.equal(session.failed, false);
  assert.equal(localStorage.getItem("nurb.study.picks"), "12");
  assert.equal(session.card?.a, "a0");

  reportsAvailable = true;
  await act(() => session.refreshReport());
  await act(() => wait(10));
  assert.equal(session.profile?.count, 12);
  await act(() => session.open("vote"));
  await act(() => session.play("B"));
  await act(() => { window.dispatchEvent(new window.Event("offline")); });
  assert.equal(session.offline, true);
  assert.equal(session.count, 13);
  assert.equal(session.profile?.count, 12);
  await act(() => session.play("B"));
  await act(() => { window.dispatchEvent(new window.Event("online")); });
  await act(() => session.open("personal"));
  await act(() => wait(10));
  assert.equal(session.offline, false);
  assert.equal(session.reportFailed, true, "an outdated 12-pick reply cannot stand in for 13");
  assert.equal(session.count, 13);
  assert.equal(session.profile?.count, 12);
  assert.deepEqual(picks, [
    { ticket: "first", position: 11, choice: "A" },
    { ticket: "second", position: 0, choice: "B" },
  ]);
});

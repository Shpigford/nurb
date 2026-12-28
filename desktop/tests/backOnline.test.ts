import assert from "node:assert/strict";
import test from "node:test";
import { whenBackOnline } from "../src/backOnline.ts";

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

test("setup goes on once, when the internet was away and is back", async () => {
  let there = false;
  let went = 0;
  const stop = whenBackOnline(() => void went++, () => (there ? Promise.resolve() : Promise.reject(new Error("offline"))), 5);
  await pause(40);
  assert.equal(went, 0);
  there = true;
  await pause(60);
  assert.equal(went, 1);
  stop();
});

test("an internet that never was away starts nothing again, and neither does a screen that is gone", async () => {
  let went = 0;
  const stop = whenBackOnline(() => void went++, () => Promise.resolve(), 5);
  await pause(40);
  stop();
  let there = false;
  const other = whenBackOnline(() => void went++, () => (there ? Promise.resolve() : Promise.reject(new Error("offline"))), 5);
  await pause(20);
  other();
  there = true;
  await pause(30);
  assert.equal(went, 0);
});

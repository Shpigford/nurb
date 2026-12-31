import assert from "node:assert/strict";
import test from "node:test";
import { untilAnswered } from "../src/untilAnswered.ts";

const turn = () => new Promise((done) => setImmediate(done));

test("it asks again until there is an answer, less and less often, and then no more", async () => {
  const waits: number[] = [];
  const answers = [() => Promise.reject(new Error("no engine")), async () => false, async () => true];
  let asked = 0;
  untilAnswered(() => answers[asked++](), (ms, work) => { waits.push(ms); setImmediate(work); return () => {}; });
  for (let n = 0; n < 12; n++) await turn();
  assert.deepEqual([asked, waits], [3, [1000, 2000]]);
});

test("nobody asks any more once it was ended", async () => {
  let asked = 0;
  let ended = false;
  const stop = untilAnswered(async () => { asked++; return false; }, () => () => { ended = true; });
  await turn();
  stop();
  await turn();
  assert.deepEqual([asked, ended], [1, true]);
});

import assert from "node:assert/strict";
import test from "node:test";
import { wayBack } from "../src/wayBack.ts";

test("a phone somebody went to connect leads back to where they were, once and after a moment", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let back = 0;
  const way = wayBack(() => back++);
  way.left();
  way.phones(0);
  t.mock.timers.tick(5000);
  assert.equal(back, 0, "nothing is connected yet");
  way.phones(1);
  assert.equal(back, 0, "they can read that it is");
  way.phones(1);
  t.mock.timers.tick(1500);
  assert.equal(back, 1);
  way.phones(2);
  t.mock.timers.tick(5000);
  assert.equal(back, 1, "a second phone takes nobody anywhere");
});

test("a phone connected in Settings by itself closes nothing", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let back = 0;
  const way = wayBack(() => back++);
  way.phones(1);
  t.mock.timers.tick(5000);
  assert.equal(back, 0);
});

test("nothing happens after the window is gone", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let back = 0;
  const way = wayBack(() => back++);
  way.left();
  way.phones(1);
  way.stop();
  t.mock.timers.tick(5000);
  assert.equal(back, 0);
});

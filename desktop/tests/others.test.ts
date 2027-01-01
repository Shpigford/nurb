import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { shown } from "../../site/others.js";

const home = readFileSync(new URL("../../site/index.html", import.meta.url), "utf8");
const section = /<section[^>]* id="others"[^>]*>[\s\S]*?<\/section>/.exec(home)![0];
const list = (many: number) => Array.from({ length: many }, (_, n) => ({ title: `Thing ${n}`, picture: "x" }));

test("other people's projects come in threes, and fewer are left for the script to hide", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 24].map((many) => shown(list(many)).length), [0, 1, 2, 3, 3, 3, 6, 6, 6]);
  assert.deepEqual(shown([{ title: "No picture", picture: null }, ...list(3)]).map(({ title }) => title), ["Thing 0", "Thing 1", "Thing 2"]);
});

test("the home page names nobody's project itself, and hides the section until there are some", () => {
  assert.match(section, /^<section[^>]* hidden>/);
  assert.match(section, /<ul class="others"><\/ul>/);
  assert.ok(!home.includes('href="/@'));
  assert.ok(home.includes("import('/others.js')") && existsSync(new URL("../../site/others.js", import.meta.url)));
});

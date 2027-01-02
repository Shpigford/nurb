import assert from "node:assert/strict";
import test from "node:test";
import { IN_ALL, PER_CONNECTION, connection, count } from "../../functions/_shares.js";
import { onRequestPost } from "../../functions/api/shares/index.js";
import { onRequestDelete, onRequestPut } from "../../functions/api/shares/[id].js";
import { onRequestGet as page } from "../../functions/s/[id]/index.js";
import { onRequestGet as file } from "../../functions/s/[id]/[file].js";
import { bucket, sent } from "./share-kit.ts";

const post = (SHARES: any, ...how: Parameters<typeof sent>) => onRequestPost({ request: sent(...how), env: { SHARES } });

test("one connection makes its links for a day, all at once too, and no more", async () => {
  const SHARES = bucket();
  const answers = await Promise.all(Array.from({ length: PER_CONNECTION + 15 }, () => post(SHARES, "192.0.2.7")));
  assert.equal(answers.filter(({ status }) => status === 201).length, PER_CONNECTION);
  const no = answers.find(({ status }) => status === 429)!;
  assert.match((await no.json()).error, /Try again tomorrow/);
  assert.equal([...SHARES.kept.keys()].filter((key) => key.endsWith("/part.json")).length, PER_CONNECTION);
  assert.equal((await post(SHARES, "192.0.2.8")).status, 201);
  assert.ok(![...SHARES.kept.keys()].some((key) => key.includes("192.0")));
});

test("a link that is there can be changed and taken down when the day is full", async () => {
  const SHARES = bucket();
  const { id, token } = await (await post(SHARES, "192.0.2.7")).json();
  for (let n = 1; n < PER_CONNECTION; n++) assert.deepEqual(await count({ SHARES }, sent("192.0.2.7")), {});
  assert.equal((await post(SHARES, "192.0.2.7")).status, 429);
  const env = { SHARES }, params = { id };
  for (let n = 0; n < 3; n++) assert.equal((await onRequestPut({ params, env, request: sent("192.0.2.7", { token }) })).status, 200);
  assert.equal((await onRequestDelete({ params, env, request: sent("192.0.2.7", { token }) })).status, 200);
});

test("everybody together has a limit, and the next day starts again without what the last one kept", async () => {
  const SHARES = bucket();
  const today = new Date("2026-12-28T10:00:00Z"), tomorrow = new Date("2026-12-29T10:00:00Z");
  const from = (n: number, day: Date) => count({ SHARES }, sent(`10.0.${n >> 8}.${n & 255}`), day);
  const said = await Promise.all(Array.from({ length: IN_ALL + 5 }, (_, n) => from(n, today)));
  assert.equal(said.filter(({ error }: any) => error).length, 5);
  assert.deepEqual(await from(1, tomorrow), {});
  assert.deepEqual([...SHARES.kept.keys()].filter((key) => !key.startsWith("limits/2026-12-29/")), []);
});

test("an upload that is refused counts for nothing", async () => {
  const SHARES = bucket();
  assert.equal((await onRequestPost({ request: new Request("https://nurb.app/api/shares", { method: "POST", body: "{}" }), env: { SHARES } })).status, 400);
  const answer = await post(SHARES, "192.0.2.7", { big: 40 * 1024 * 1024 });
  assert.equal(answer.status, 400);
  assert.match((await answer.json()).error, /at most 40 MB/);
  assert.equal(SHARES.kept.size, 0);
});

test("a link holds every kind of design but the large ones, and none from a nurb the site doesn't know", async () => {
  const taken = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9].map(async (format) => (await post(bucket(), "192.0.2.7", { format })).status));
  assert.deepEqual(taken, [201, 201, 201, 400, 201, 201, 400, 201, 400]);
});

test("a home's IPv6 addresses are one connection", () => {
  assert.equal(connection("2001:db8:1:2:aaaa::1"), connection("2001:0DB8:0001:0002:bbbb:1:2:3"));
  assert.notEqual(connection("2001:db8:1:2::1"), connection("2001:db8:1:3::1"));
  assert.equal(connection("2001:db8::1"), "2001:db8:0:0");
  assert.equal(connection("192.0.2.7"), "192.0.2.7");
});

test("a shared part stays out of search engines and loads no script from anybody else", async () => {
  const SHARES = bucket();
  const { id } = await (await post(SHARES, "192.0.2.7")).json();
  const env = { SHARES }, request = new Request(`https://nurb.app/s/${id}`);
  const answers = [await page({ params: { id }, env, request }), await page({ params: { id: "Gone567890" }, env, request }), await file({ params: { id, file: "part.stl" }, env }), await file({ params: { id, file: "no" }, env })];
  assert.deepEqual(answers.map(({ status }) => status), [200, 404, 200, 404]);
  for (const { headers } of answers) assert.equal(headers.get("X-Robots-Tag"), "noindex");
  const html = await answers[0].text();
  assert.deepEqual([...html.matchAll(/<script[^>]*src="([^"]*)"/g)].map(([, src]) => src), ["/shared-view.js"]);
  assert.doesNotMatch(html, /importmap|jsdelivr/);
  const inline = /<script>([\s\S]*?)<\/script>/.exec(html)![1];
  const hash = Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(inline))).toString("base64");
  assert.match(answers[0].headers.get("Content-Security-Policy")!, new RegExp(`script-src 'self' 'sha256-${hash.replace(/[+/]/g, "\\$&")}'`));
});

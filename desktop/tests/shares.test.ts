import assert from "node:assert/strict";
import test from "node:test";
import { IN_ALL, PER_CONNECTION, connection, count } from "../../functions/_shares.js";
import { onRequestPost } from "../../functions/api/shares/index.js";
import { onRequestDelete, onRequestPut } from "../../functions/api/shares/[id].js";
import { onRequestGet as page } from "../../functions/s/[id]/index.js";
import { onRequestGet as file } from "../../functions/s/[id]/[file].js";

/** R2 as far as a share needs it: every answer comes a moment later, and a write can ask to be the first. */
function bucket() {
  const kept = new Map<string, { body: any; customMetadata?: object }>();
  const later = () => new Promise((go) => setTimeout(go, Math.random() * 3));
  const one = (key: string) => { const it = kept.get(key); return it ? { ...it, httpEtag: '"1"', text: () => new Response(it.body).text() } : null; };
  return {
    kept,
    async get(key: string) { await later(); return one(key); },
    async head(key: string) { await later(); return one(key); },
    async put(key: string, body: any, options: any = {}) {
      await later();
      if (options.onlyIf?.get("If-None-Match") === "*" && kept.has(key)) return null;
      kept.set(key, { body, customMetadata: options.customMetadata });
      return {};
    },
    async list({ prefix }: { prefix: string }) { await later(); return { objects: [...kept.keys()].filter((key) => key.startsWith(prefix)).sort().slice(0, 1000).map((key) => ({ key })) }; },
    async delete(keys: string | string[]) { for (const key of [keys].flat()) kept.delete(key); },
  };
}

const PNG = [0x89, 0x50, 0x4e, 0x47];
function sent(address: string, { token = "", big = 0 } = {}) {
  const form = new FormData();
  const add = (name: string, bytes: BlobPart) => form.append(name, new Blob([bytes]), name);
  add("part.json", JSON.stringify({ format: 1, name: "hook", source: "x", params: [] }));
  add("part.glb", new Uint8Array([0x67, 0x6c, 0x54, 0x46, ...Array(big ? 0 : 1).fill(0)]));
  add("part.stl", new Uint8Array(big || 4));
  add("part.3mf", new Uint8Array([0x50, 0x4b]));
  add("part.png", new Uint8Array(PNG));
  add("og.png", new Uint8Array(PNG));
  return new Request("https://nurb.app/api/shares", { method: "POST", body: form, headers: { "CF-Connecting-IP": address, ...(token && { Authorization: `Bearer ${token}` }) } });
}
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

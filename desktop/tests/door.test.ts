import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { LINK, OPEN } from "../../functions/_door.js";
import { onRequest as rest, OURS } from "../../functions/[[path]].js";
import { onRequestPost } from "../../functions/api/shares/index.js";
import { onRequestDelete, onRequestPut } from "../../functions/api/shares/[id].js";
import * as changing from "../../functions/api/shares/_middleware.js";
import { onRequestGet as page, onRequestHead as pageHead } from "../../functions/s/[id]/index.js";
import { onRequestGet as file, onRequestHead as fileHead } from "../../functions/s/[id]/[file].js";
import { onRequestGet as looking, onRequestHead as lookingHead } from "../../functions/s/_middleware.js";
import { bucket, sent } from "./share-kit.ts";

type Answer = (request: Request) => Response | Promise<Response>;
const says = (link: string | null, status = 200, body = "{}", headers = {}) => new Response(body, { status, headers: { ...(link && { [LINK]: link }), ...headers } });

/** nurb.app with one link in its store, and what the site was asked. No `answer` is a door without its binding. */
async function nurb(answer?: Answer) {
  const SHARES = bucket();
  const asked: { url: string; method: string; headers: Headers; body: string }[] = [];
  const PEOPLE = answer && { async fetch(request: Request) { asked.push({ url: request.url, method: request.method, headers: request.headers, body: await request.clone().text() }); return answer(request); } };
  const env: any = { SHARES, PEOPLE };
  const { id, token } = await (await onRequestPost({ request: sent("192.0.2.7"), env })).json();
  // Which function answers which address, the way Pages does it.
  const go = async (path: string, init: RequestInit = {}): Promise<Response> => {
    const request = new Request(`https://nurb.app${path}`, init);
    const [, own, link, name] = path.match(/^\/(s|api\/shares)\/([^/?]+)(?:\/([^/?]+))?/) ?? [];
    const all: any = { request, env, params: { id: link, file: name } };
    if (!own) return rest({ ...all, next: () => new Response("a plain file") });
    if (own === "s" && request.method === "HEAD") return lookingHead({ ...all, next: () => (name ? fileHead(all) : pageHead(all)) });
    if (own === "s") return looking({ ...all, next: () => (name ? file(all) : page(all)) });
    return request.method === "PUT" ? changing.onRequestPut({ ...all, next: () => onRequestPut(all) }) : changing.onRequestDelete({ ...all, next: () => onRequestDelete(all) });
  };
  const there = () => SHARES.kept.has(`s/${id}/part.json`);
  const put = (token: string) => { const it = sent("192.0.2.7", { token }); return go(`/api/shares/${id}`, { method: "PUT", headers: it.headers, body: it.body, duplex: "half" } as RequestInit); };
  const drop = (token: string) => go(`/api/shares/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  const claim = (body: unknown, headers = {}) => go("/api/v1/projects", { method: "POST", headers: { Authorization: "Bearer a-session", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return { SHARES, env, asked, id, token, go, put, drop, claim, there };
}

test("only the addresses of people's pages reach the door, and every other page stays a plain file", () => {
  const { include, exclude } = JSON.parse(readFileSync(new URL("../../site/_routes.json", import.meta.url), "utf8"));
  assert.deepEqual(include, ["/s/*", "/api/shares", "/api/shares/*", "/@*", "/projects", "/projects/*", "/account", "/report", "/rules", "/terms", "/sitemap-projects.xml", "/api/v1/*"]);
  assert.deepEqual(exclude, []);
  for (const path of ["/@maya", "/@maya/hall-bench", "/projects", "/projects/systems", "/projects/", "/account", "/report", "/rules", "/terms", "/sitemap-projects.xml", "/api/v1/hello"]) assert.ok(OURS.test(path), path);
  for (const path of ["/", "/@", "/woodworking", "/projects.html", "/projectsx", "/accounts", "/rules/x", "/sitemap.xml", "/s/abc", "/api/shares", "/api/v2/x", "/x/@maya", "/site.css"]) assert.ok(!OURS.test(path), path);
});

test("every address of those pages goes through both lists, and all the menu and the footer lead to is there", () => {
  const { include } = JSON.parse(readFileSync(new URL("../../site/_routes.json", import.meta.url), "utf8"));
  const sent = (path: string) => include.some((one: string) => (one.endsWith("*") ? path.startsWith(one.slice(0, -1)) : path === one));
  const id = "k3F9xQ2mPa", hash = "a".repeat(64);
  const theirs = ["/@maya", "/@maya/hall-bench-k3f9", "/@maya/hall-bench-k3f9/made", "/@/style.css", "/@/tools/drill.webp", "/@/link/maya.jpg", "/projects", "/projects/systems", "/account", "/report", "/rules", "/terms",
    ...["hello", "sign-in/code", "sign-in", "sign-out", "me", "me/picture", "me/everything.zip", "me/email/codes", "me/projects", "mail/off", "names/maya", "reports", "projects", `projects/${id}/files/${hash}`, `projects/${id}/versions/2/publish`].map((path) => `/api/v1/${path}`)];
  for (const path of theirs) assert.ok(sent(path) && OURS.test(path), path);
  const html = readFileSync(new URL("../../site/index.html", import.meta.url), "utf8");
  const frame = [/<header class="site-head">[\s\S]*?<\/header>/, /<footer class="site-foot">[\s\S]*?<\/footer>/].map((part) => part.exec(html)![0]).join("");
  const led = [...frame.matchAll(/href="(\/[^"#]*)"/g)].map(([, path]) => path);
  for (const path of ["/projects", "/account", "/rules", "/terms"]) assert.ok(led.includes(path), path);
  for (const path of new Set(led)) assert.ok(OURS.test(path) || existsSync(new URL(`../../site${path === "/" ? "/index" : path}.html`, import.meta.url)), path);
});

test("without the binding everything answers as before", async () => {
  const { id, token, go, put, drop, claim, there } = await nurb();
  for (const path of ["/@maya", "/projects", "/api/v1/hello"]) assert.equal(await (await go(path)).text(), "a plain file");
  assert.equal(await (await claim({ old_link: { id, token } })).text(), "a plain file");
  assert.equal((await go(`/s/${id}`, { headers: { [LINK]: "delete" } })).status, 200);
  assert.equal((await go(`/s/${id}/part.json`)).status, 200);
  assert.equal((await put("guess")).status, 403);
  assert.equal((await put(token)).status, 200);
  assert.deepEqual(await (await drop(token)).json(), { deleted: id });
  assert.ok(!there());
});

/** What HEAD says is what GET says, without the body. */
async function sameHead(go: (path: string, init?: RequestInit) => Promise<Response>, path: string, status: number) {
  const [get, head] = [await go(path), await go(path, { method: "HEAD" })];
  assert.deepEqual([get.status, head.status, await head.text()], [status, status, ""], path);
  assert.deepEqual([...head.headers], [...get.headers], path);
}

test("a link answers HEAD like GET, without the body", async () => {
  const { id, go } = await nurb();
  for (const path of [`/s/${id}`, `/s/${id}/part.json`, `/s/${id}/part.stl`]) await sameHead(go, path, 200);
  for (const path of ["/s/Gone567890", "/s/Gone567890/part.json", "/s/abc", `/s/${id}/nothing`]) await sameHead(go, path, 404);
});

// From here on the door is open. With OPEN set to false there's nothing to test.
const open = (name: string, run: () => Promise<void>) => test(name, { skip: !OPEN }, run);

open("a request goes over whole, and what only nurb.app may say is taken off both ways", async () => {
  const { go, asked } = await nurb(() => says("yours", 201, "made", { "Set-Cookie": "a=1" }));
  const answer = await go("/api/v1/sign-in?x=1", { method: "POST", body: "hello", headers: { [LINK]: "abcdefghij", Cookie: "b=2", "CF-Connecting-IP": "192.0.2.9" } });
  assert.deepEqual([answer.status, await answer.text(), answer.headers.get("Set-Cookie"), answer.headers.get(LINK)], [201, "made", "a=1", null]);
  const [{ url, method, body, headers }] = asked;
  assert.deepEqual([url, method, body, headers.get("Cookie"), headers.get("CF-Connecting-IP"), headers.get(LINK)], ["https://nurb.app/api/v1/sign-in?x=1", "POST", "hello", "b=2", "192.0.2.9", null]);
});

open("a page's own error is handed on, and only a door that leads nowhere says so itself", async () => {
  const busy = await nurb(() => says(null, 503, "closed for a moment"));
  assert.equal(await (await busy.go("/projects")).text(), "closed for a moment");
  const nowhere = await nurb(() => { throw new Error("no such program"); });
  const answer = await nowhere.go("/projects");
  assert.equal(answer.status, 503);
  assert.equal((await answer.json()).code, "paused");
});

open("a link is claimed with its token, which goes no further", async () => {
  const { id, token, claim, asked } = await nurb(() => says(null, 201));
  await claim({ design: "d", old_link: { id, token } });
  await claim({ design: "d", old_link: { id, token: "guess" } }, { [LINK]: id });
  await claim({ design: "d", old_link: { id: "Gone567890", token } });
  await claim({ design: "d", old_link: { id: "../x", token } });
  await claim({ design: "d", old_link: { id } });
  assert.deepEqual(asked.map(({ headers }) => headers.get(LINK)), [id, null, null, null, null]);
  assert.deepEqual(JSON.parse(asked[0].body), { design: "d", old_link: { id } });
  assert.equal(asked[0].headers.get("Authorization"), "Bearer a-session");
  for (const { body } of asked) assert.ok(!body.includes(token) && !body.includes("guess"));
});

open("a claim that isn't one goes on as it is, and one that's far too long stops here", async () => {
  const { claim, asked } = await nurb(() => says(null, 400));
  for (const body of ["not json", "null", "[1]", '{"design": "d",  "old_link": null}']) { await claim(body); assert.equal(asked.at(-1)!.body, body); }
  assert.equal((await claim(JSON.stringify({ old_link: { token: "x".repeat(70_000) } }))).status, 413);
  assert.equal(asked.length, 4);
});

open("a link that is still nurb.app's alone goes on as today", async () => {
  const { id, token, go, put, drop, asked, there } = await nurb(() => says("yours", 404));
  assert.equal((await go(`/s/${id}`)).status, 200);
  assert.equal((await go(`/s/${id}/part.json`)).headers.get(LINK), null);
  assert.equal((await go("/s/Gone567890")).status, 404);
  assert.equal((await put(token)).status, 200);
  assert.deepEqual([asked.at(-1)!.headers.get(LINK), asked.at(-1)!.headers.get("Authorization"), asked.at(-1)!.body], [id, null, ""]);
  assert.equal((await drop(token)).status, 200);
  assert.ok(!there());
});

open("a link that shows a project forwards, and its upload can't be changed any more", async () => {
  const { id, token, go, put, drop, there } = await nurb(({ method }) => (method === "GET" ? says(null, 302, "", { Location: "https://nurb.app/@maya/hall-bench" }) : says(null, 409, '{"code":"moved"}')));
  const answer = await go(`/s/${id}`);
  assert.deepEqual([answer.status, answer.headers.get("Location")], [302, "https://nurb.app/@maya/hall-bench"]);
  assert.deepEqual([(await put(token)).status, (await drop(token)).status], [409, 409]);
  assert.ok(there());
});

open("the door answers HEAD like GET, and a link's HEAD is never taken for a change", async () => {
  const alone = await nurb(({ method }) => (method === "GET" ? says("yours", 404) : says(null, 409)));
  await sameHead(alone.go, `/s/${alone.id}`, 200);
  await sameHead(alone.go, "/s/Gone567890", 404);
  assert.ok(alone.asked.every(({ method, headers }) => method === "GET" && !headers.has(LINK)));
  const project = await nurb(({ method }) => (method === "GET" ? says(null, 302, "", { Location: "https://nurb.app/@maya/hall-bench" }) : says(null, 409)));
  await sameHead(project.go, `/s/${project.id}`, 302);
  const pages = await nurb(({ method }) => new Response(method === "HEAD" ? null : "a page", { headers: { "Content-Type": "text/html" } }));
  for (const path of ["/@maya", "/projects", "/api/v1/hello"]) await sameHead(pages.go, path, 200);
  assert.deepEqual(pages.asked.map(({ method }) => method), ["GET", "HEAD", "GET", "HEAD", "GET", "HEAD"]);
});

open("somebody without the token is refused before the site is asked", async () => {
  const { put, drop, asked, there } = await nurb(() => says("yours"));
  assert.deepEqual([(await put("guess")).status, (await drop("guess")).status, (await drop("")).status], [403, 403, 403]);
  assert.equal(asked.length, 0);
  assert.ok(there());
});

open("a link that was taken down is deleted here, and says so again when it's asked again", async () => {
  const { id, go, SHARES } = await nurb(() => says("delete", 404));
  for (let n = 0; n < 2; n++) {
    const answer = await go(`/s/${id}/part.json`);
    assert.deepEqual([answer.status, answer.headers.get(LINK)], [404, "deleted"]);
    assert.ok(![...SHARES.kept.keys()].some((key) => key.startsWith("s/")));
  }
  const answer = await go(`/s/${id}`);
  assert.deepEqual([answer.status, answer.headers.get(LINK), answer.headers.get("X-Robots-Tag")], [404, "deleted", "noindex"]);
  assert.match(await answer.text(), /no longer shared/);
});

open("a link that can't be deleted right now isn't shown, and nobody is told that it's gone", async () => {
  const { id, go, env } = await nurb(() => says("delete", 404));
  env.SHARES.delete = async () => { throw new Error("busy"); };
  for (const path of [`/s/${id}`, `/s/${id}/part.json`]) {
    const answer = await go(path);
    assert.deepEqual([answer.status, answer.headers.get(LINK)], [404, null]);
  }
});

open("a link never depends on the site: when it breaks, fails or takes too long, all is as today", async () => {
  const answers: Answer[] = [() => { throw new Error("gone"); }, () => says("delete", 500), () => new Promise(() => {})];
  await Promise.all(answers.map(async (answer) => {
    const { id, token, go, put, drop, there } = await nurb(answer);
    const began = Date.now();
    assert.deepEqual((await Promise.all([go(`/s/${id}`), put(token)])).map(({ status }) => status), [200, 200]);
    assert.ok(Date.now() - began < 4000);
    assert.ok(there());
    assert.equal((await drop(token)).status, 200);
  }));
});

open("an answer that came in time may take longer than that to arrive", async () => {
  const slow = () => new ReadableStream({ async start(to) { to.enqueue(new TextEncoder().encode("a")); await new Promise((go) => setTimeout(go, 3300)); to.enqueue(new TextEncoder().encode("b")); to.close(); } });
  const { id, go } = await nurb(() => new Response(slow()));
  assert.equal(await (await go(`/s/${id}/part.json`)).text(), "ab");
});

import { env, exports } from "cloudflare:workers";
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Env, Things } from "../src/index";
import { ROOM_THING_PUSHES, THING_IDLE, THING_QUIET } from "../src/limits";

const relay = (exports as unknown as { default: Fetcher }).default;
const vars = env as unknown as Env;
const ON = "2026-01-01T00:00:00Z";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const LIST = "0123456789abcdef".repeat(2);
let address = 0;
const from = () => `10.${3 + (address >> 16)}.${(address >> 8) & 255}.${address++ & 255}`;
const b64 = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const hex = (bytes: number) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const hash = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Apple, as far as the relay can tell. */
let apple: { status: number; body: string; asked: { url: string; headers: Headers; body: any }[] };
beforeEach(() => {
  (vars as { THINGS: string }).THINGS = ON;
  apple = { status: 200, body: "", asked: [] };
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    apple.asked.push({ url, headers: new Headers(init.headers), body: JSON.parse(init.body as string) });
    return new Response(apple.body || null, { status: apple.status });
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  (vars as { THINGS: string }).THINGS = "off";
});
const later = (ms: number) => vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + ms });

async function computer() {
  const token = b64();
  const room = await hash(token);
  const answer = await relay.fetch("https://relay.nurb.app/v1/host", { headers: { Upgrade: "websocket", Authorization: `Bearer ${token}`, "CF-Connecting-IP": from() } });
  const socket = answer.webSocket!;
  const heard: any[] = [];
  let ended = 0;
  socket.accept();
  socket.addEventListener("message", (event) => void heard.push(JSON.parse(event.data as string)));
  socket.addEventListener("close", (event) => void (ended = event.code));
  const ask = async (said: object) => {
    socket.send(JSON.stringify(said));
    await vi.waitFor(() => expect(heard.length + ended).toBeGreaterThan(0));
    return heard.shift() ?? ended;
  };
  return {
    room,
    ask,
    get stub() {
      return vars.THINGS_OF.getByName(room) as DurableObjectStub<Things>;
    },
  };
}
type Computer = Awaited<ReturnType<typeof computer>>;

const allow = async (at: Computer, ...joins: string[]) => at.ask({ t: "phones", allow: await Promise.all(joins.map(async (join) => ({ join: await hash(join), ttl: null }))) });
const freezer = async () => {
  const key = b64();
  return { board: key, entry: { thing: hex(16), key: await hash(key), list: LIST } };
};
const phone = () => ({ join: b64(), token: hex(32), stop: b64() });
const follow = (room: string, who: ReturnType<typeof phone>, entry: { thing: string; list: string }, more: object = {}) => {
  const body = JSON.stringify({ thing: entry.thing, list: entry.list, token: who.token, env: "sandbox", stop: who.stop, ...more });
  return relay.fetch("https://relay.nurb.app/v1/follow", {
    method: "PUT",
    body,
    headers: { "X-Nurb-Room": room, Authorization: `Bearer ${who.join}`, "CF-Connecting-IP": from(), "Content-Length": String(body.length) },
  });
};
const unfollow = (room: string, stop: string) =>
  relay.fetch("https://relay.nurb.app/v1/follow", { method: "DELETE", headers: { "X-Nurb-Room": room, Authorization: `Bearer ${stop}`, "CF-Connecting-IP": from() } });
const speak = (room: string, key: string, body: object = {}, ip = from()) => {
  const text = JSON.stringify("say" in body ? { list: LIST, ...body } : body);
  return relay.fetch("https://relay.nurb.app/v1/thing", { method: "POST", body: text, headers: { "X-Nurb-Room": room, Authorization: `Bearer ${key}`, "CF-Connecting-IP": ip, "Content-Length": String(text.length) } });
};
const alerts = (many: number) => vi.waitFor(() => expect(apple.asked).toHaveLength(many));
const kinds = () => apple.asked.map((asked) => asked.body.kind);
const waiting = (at: Computer) => runInDurableObject(at.stub, (things) => (things as any).all.waiting.length as number);

/** A computer with one phone that said yes to one thing. */
async function set() {
  const at = await computer();
  const who = phone();
  const { board, entry } = await freezer();
  await allow(at, who.join);
  expect(await at.ask({ t: "senders", id: 1, things: [entry] })).toEqual({ t: "senders", id: 1, status: 200 });
  expect((await follow(at.room, who, entry)).status).toBe(204);
  return { at, who, board, entry };
}

it("sends a number to the phone that said yes, and no word of what the thing is", async () => {
  const { at, who, board, entry } = await set();
  const answer = await speak(at.room, board, { say: 2, text: "Click here", name: "Freezer" });
  expect(answer.status).toBe(200);
  expect(await answer.json()).toEqual({ every: 3600, phones: 1 });
  await alerts(1);
  const [asked] = apple.asked;
  expect(asked.url).toBe(`https://api.sandbox.push.apple.com/3/device/${who.token}`);
  expect(asked.body).toEqual({
    aps: { alert: { title: "Something you made has news", body: "Open nurb to see what." }, sound: "default", "mutable-content": 1 },
    kind: "thing_says", thing: entry.thing, list: entry.list, say: 2, at: expect.any(Number),
  });
  // Gone after an hour, and the same sentence takes its own place.
  expect(Math.abs(Number(asked.headers.get("apns-expiration")) - Date.now() / 1000 - 3600)).toBeLessThan(5);
  expect(asked.headers.get("apns-collapse-id")).toBe(`${entry.thing}-2`);
  await vi.waitFor(async () => expect(await waiting(at)).toBe(0));
});

it("says there are things only when they are on, and keeps nothing while they are off", async () => {
  const at = await computer();
  const who = phone();
  const { board, entry } = await freezer();
  expect(await allow(at, who.join)).toEqual({ t: "phones", push: ["sandbox"], printAlerts: true, android: true, things: true });
  (vars as { THINGS: string }).THINGS = "off";
  expect(await allow(at, who.join)).toEqual({ t: "phones", push: ["sandbox"], printAlerts: true, android: true });
  expect(await at.ask({ t: "senders", id: 4, things: [entry] })).toEqual({ t: "senders", id: 4, status: 503 });
  expect((await follow(at.room, who, entry)).status).toBe(503);
  expect((await speak(at.room, board)).status).toBe(503);
  expect(await runInDurableObject(at.stub, (_, state) => [...state.storage.kv.list()].length)).toBe(0);
});

it("works on with the computer gone, and the phone can still say no and give a new token", async () => {
  const { at, who, board, entry } = await set();
  // The room is forgotten, as after half a year without its computer.
  await runInDurableObject(vars.ROOM.getByName(at.room), (_, state) => state.storage.deleteAll());
  await evictDurableObject(at.stub);
  expect((await speak(at.room, board, { say: 1 })).status).toBe(200);
  await alerts(1);
  const token = hex(32);
  expect((await follow(at.room, { ...who, token }, entry)).status).toBe(204);
  expect((await follow(at.room, phone(), entry)).status).toBe(403);
  await speak(at.room, board, { say: 2 });
  await alerts(2);
  expect(apple.asked[1].url).toContain(token);
  // A guess stops nothing and doesn't say so.
  expect((await unfollow(at.room, b64())).status).toBe(204);
  expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 1 });
  expect((await unfollow(at.room, who.stop)).status).toBe(204);
  expect(await (await speak(at.room, board, { say: 3 })).json()).toMatchObject({ phones: 0 });
  expect(apple.asked).toHaveLength(2);
});

it("takes a yes only from a paired phone, for the sentences it was shown", async () => {
  const { at, who, entry } = await set();
  const other = await set();
  const stranger = phone();
  expect((await follow(at.room, stranger, entry)).status).toBe(403);
  expect((await follow(at.room, other.who, entry)).status).toBe(403); // paired, with another computer
  expect((await follow(at.room, who, other.entry)).status).toBe(404);
  expect((await follow(at.room, who, { ...entry, list: hex(16) })).status).toBe(409);
  for (const bad of [{ token: "../../x" }, { env: "x" }, { stop: "short" }, { thing: "Freezer" }, { list: 3 }]) {
    expect((await follow(at.room, who, entry, bad)).status).toBe(400);
  }
  // Somebody with a pairing code on screen, but not paired yet, gets nothing.
  const guest = phone();
  await at.ask({ t: "phones", allow: [{ join: await hash(who.join), ttl: null }, { join: await hash(guest.join), ttl: 300 }] });
  expect((await follow(at.room, guest, entry)).status).toBe(403);
});

it("gives a board only its own thing's sentences, in its own room", async () => {
  const { at, board } = await set();
  const other = await set();
  expect((await speak(other.at.room, board, { say: 1 })).status).toBe(401);
  expect((await speak(at.room, b64(), { say: 1 })).status).toBe(401);
  expect((await speak(at.room, "guess", { say: 1 })).status).toBe(401);
  expect((await speak("Freezer", board, { say: 1 })).status).toBe(400);
  for (const list of ["Freezer", null, 3]) expect((await speak(at.room, board, { say: 1, list })).status).toBe(400);
  for (const say of [0, 21, -1, 1.5, "1", null, [1]]) expect((await speak(at.room, board, { say })).status).toBe(400);
  expect((await speak(at.room, board, { say: 1, text: "x".repeat(3000) })).status).toBe(413);
  expect(apple.asked).toHaveLength(0);
  // Asking about a room nobody has leaves nothing there.
  const nowhere = await hash(b64());
  expect((await speak(nowhere, board)).status).toBe(401);
  expect(await runInDurableObject(vars.THINGS_OF.getByName(nowhere), async (_, state) => [[...state.storage.kv.list()].length, await state.storage.getAlarm()])).toEqual([0, null]);
});

it("forgets a phone the computer removed, and a thing it no longer has", async () => {
  const { at, who, board, entry } = await set();
  const second = phone();
  await allow(at, who.join, second.join);
  expect((await follow(at.room, second, entry)).status).toBe(204);
  await allow(at, second.join);
  await vi.waitFor(async () => expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 1 }));
  expect((await follow(at.room, who, entry)).status).toBe(403);
  await at.ask({ t: "senders", id: 2, things: [] });
  expect((await speak(at.room, board)).status).toBe(401);
  expect(await runInDurableObject(at.stub, async (_, state) => [[...state.storage.kv.list()].length, await state.storage.getAlarm()])).toEqual([0, null]);
});

it("marks each sentence with the list the board has, whatever the computer and the phone have by then", async () => {
  const { at, who, board, entry } = await set();
  const list = hex(16);
  await at.ask({ t: "senders", id: 2, things: [{ ...entry, list }] });
  expect((await follow(at.room, who, entry)).status).toBe(409);
  expect((await follow(at.room, who, { ...entry, list })).status).toBe(204);
  // The board still runs the program from before.
  await speak(at.room, board, { say: 1 });
  await alerts(1);
  expect(apple.asked[0].body).toMatchObject({ list: entry.list, say: 1 });
  // The new one says something else with the same number, and that is another sentence.
  expect((await speak(at.room, board, { say: 1, list })).status).toBe(200);
  await alerts(2);
  expect(apple.asked[1].body).toMatchObject({ list, say: 1 });
});

it("holds each limit: the hour, the thing's day, the room's day, and the address", async () => {
  const at = await computer();
  const who = phone();
  const made = await Promise.all(Array.from({ length: 2 }, freezer));
  await allow(at, who.join);
  await at.ask({ t: "senders", id: 1, things: made.map(({ entry }, i) => (i ? entry : { ...entry, most: 2 })) });
  // One key ends one yes, so the phone makes one for each.
  expect((await follow(at.room, who, made[0].entry)).status).toBe(204);
  expect((await follow(at.room, who, made[1].entry)).status).toBe(400);
  expect((await follow(at.room, { ...who, stop: b64() }, made[1].entry)).status).toBe(204);

  expect((await speak(at.room, made[0].board, { say: 1 })).status).toBe(200);
  const again = await speak(at.room, made[0].board, { say: 1 });
  expect([again.status, Number(again.headers.get("Retry-After")) > 3500]).toEqual([429, true]);
  expect((await speak(at.room, made[0].board, { say: 2 })).status).toBe(200);
  expect((await speak(at.room, made[0].board, { say: 3 })).status).toBe(429);
  expect((await speak(at.room, made[1].board, { say: 3 })).status).toBe(200);
  await runInDurableObject(at.stub, (things) => void ((things as any).all.pushes = ROOM_THING_PUSHES));
  expect((await speak(at.room, made[1].board, { say: 1 })).status).toBe(429);
  later(DAY);
  expect((await speak(at.room, made[0].board, { say: 1 })).status).toBe(200);

  const ip = from();
  const statuses: number[] = [];
  for (let i = 0; i < 32; i++) statuses.push((await speak(at.room, b64(), {}, ip)).status);
  expect([statuses[0], statuses.at(-1)]).toEqual([401, 429]);
  // The phones and computers behind that address go on.
  const host = await relay.fetch("https://relay.nurb.app/v1/host", { headers: { Upgrade: "websocket", Authorization: `Bearer ${b64()}`, "CF-Connecting-IP": ip } });
  expect(host.status).toBe(101);
  host.webSocket!.accept();
  host.webSocket!.close();
});

it("refuses a list that isn't one", async () => {
  const { entry } = await freezer();
  const many = await Promise.all(Array.from({ length: 11 }, async () => (await freezer()).entry));
  for (const things of ["x", [{}], [null], [{ ...entry, most: 0 }], [{ ...entry, list: "x" }], [{ ...entry, most: 21 }], [{ ...entry, key: "x" }], [{ ...entry, thing: "Freezer" }], [entry, entry], [entry, { ...entry, thing: hex(16) }], many]) {
    const at = await computer();
    expect(await at.ask({ t: "senders", id: 1, things })).toBe(1008);
  }
});

it("tells once that a thing fell silent, and once that it is back", async () => {
  const { at, board, entry } = await set();
  // Not before it has ever spoken.
  later(THING_QUIET + MINUTE);
  await runDurableObjectAlarm(at.stub);
  expect(apple.asked).toHaveLength(0);
  await speak(at.room, board);
  // An early alarm only looks.
  later(HOUR);
  await runDurableObjectAlarm(at.stub);
  await speak(at.room, board);
  const last = Date.now();
  later(THING_QUIET - MINUTE);
  await runDurableObjectAlarm(at.stub);
  expect(apple.asked).toHaveLength(0);
  later(2 * MINUTE);
  await runDurableObjectAlarm(at.stub);
  await alerts(1);
  expect(apple.asked[0].body).toMatchObject({ kind: "thing_quiet", thing: entry.thing, at: Math.floor(last / 1000), aps: { alert: { title: "Something you made is silent", body: "It hasn't been heard from for 3 hours or more." } } });
  later(5 * HOUR);
  await runDurableObjectAlarm(at.stub);
  expect(apple.asked).toHaveLength(1);
  await speak(at.room, board);
  await alerts(2);
  await speak(at.room, board);
  expect(kinds()).toEqual(["thing_quiet", "thing_back"]);
});

it("keeps the word about silence out of reach of every other limit", async () => {
  const { at, board } = await set();
  await speak(at.room, board);
  await runInDurableObject(at.stub, (things) => {
    const { all } = things as any;
    Object.assign(all, { day: Math.floor(Date.now() / DAY), pushes: ROOM_THING_PUSHES });
    Object.assign(all.things[0], { day: all.day, sent: 20 });
  });
  await runInDurableObject(vars.PUSH.getByName("apns"), (_, state) => {
    const day = Math.floor((Date.now() + THING_QUIET) / DAY);
    for (const counted of ["sent", "things"]) state.storage.kv.put(counted, { day, count: 1e9 });
  });
  later(THING_QUIET + MINUTE);
  await runDurableObjectAlarm(at.stub);
  await alerts(1);
  expect(kinds()).toEqual(["thing_quiet"]);
  await runInDurableObject(vars.PUSH.getByName("apns"), (_, state) => ["sent", "things"].forEach((counted) => state.storage.kv.delete(counted)));
});

it("tells of two silences a day, always with the return, and of the third the next day", async () => {
  const { at, board } = await set();
  vi.useFakeTimers({ toFake: ["Date"], now: (Math.floor(Date.now() / DAY) + 1) * DAY + MINUTE });
  for (let i = 0; i < 3; i++) {
    await speak(at.room, board);
    await vi.waitFor(async () => expect(await waiting(at)).toBe(0));
    later(THING_QUIET + MINUTE);
    await runDurableObjectAlarm(at.stub);
  }
  expect(kinds()).toEqual(["thing_quiet", "thing_back", "thing_quiet", "thing_back"]);
  later(DAY);
  await runDurableObjectAlarm(at.stub);
  await alerts(5);
  expect(kinds().at(-1)).toBe("thing_quiet");
});

it("answers the board at once and tries Apple again by itself, until it is too late", async () => {
  const { at, board } = await set();
  apple.status = 500;
  expect((await speak(at.room, board, { say: 1 })).status).toBe(200);
  await alerts(2);
  await vi.waitFor(() => runInDurableObject(at.stub, (things) => expect((things as any).all.waiting[0].tries).toBe(1)));
  // Nothing of it is lost when the object goes to sleep in between.
  await evictDurableObject(at.stub);
  apple.status = 200;
  later(2 * MINUTE);
  await runDurableObjectAlarm(at.stub);
  await alerts(3);
  expect(await waiting(at)).toBe(0);
  apple.status = 500;
  await speak(at.room, board, { say: 2 });
  await alerts(5);
  await vi.waitFor(() => runInDurableObject(at.stub, (things) => expect((things as any).all.waiting[0].tries).toBe(1)));
  later(HOUR + MINUTE);
  await runDurableObjectAlarm(at.stub);
  expect(apple.asked).toHaveLength(5);
  expect(await waiting(at)).toBe(0);
});

it("forgets a phone Apple no longer reaches, and a thing nobody heard for half a year", async () => {
  const { at, board } = await set();
  Object.assign(apple, { status: 410, body: '{"reason":"Unregistered"}' });
  await speak(at.room, board, { say: 1 });
  await alerts(1);
  await vi.waitFor(async () => expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 0 }));
  later(THING_IDLE + MINUTE);
  await runDurableObjectAlarm(at.stub);
  expect(await runInDurableObject(at.stub, async (_, state) => [[...state.storage.kv.list()].length, await state.storage.getAlarm()])).toEqual([0, null]);
});

it("doesn't blame a thing for the hours this was off, and still forgets it in time", async () => {
  const { at, board } = await set();
  await speak(at.room, board);
  (vars as { THINGS: string }).THINGS = "off";
  later(THING_QUIET + MINUTE);
  await runDurableObjectAlarm(at.stub);
  (vars as { THINGS: string }).THINGS = ON;
  later(HOUR);
  await runDurableObjectAlarm(at.stub);
  expect(apple.asked).toHaveLength(0);
  later(THING_QUIET);
  await runDurableObjectAlarm(at.stub);
  await alerts(1);
  (vars as { THINGS: string }).THINGS = "off";
  later(THING_IDLE);
  await runDurableObjectAlarm(at.stub);
  expect(await runInDurableObject(at.stub, (_, state) => [...state.storage.kv.list()].length)).toBe(0);
});

const alarm = (at: Computer, after: number) => (later(after), runDurableObjectAlarm(at.stub));
/** What the phone shows in the end: the last word about silence that Apple took. */
const settled = (at: Computer) => vi.waitFor(() => runInDurableObject(at.stub, (things) => expect((things as any).sending.size).toBe(0)));
const fall = async (at: Computer, board: string) => {
  await speak(at.room, board);
  await alarm(at, THING_QUIET + MINUTE);
};

it("tells a phone that says yes to a thing that is silent already", async () => {
  const { at, who, board, entry } = await set();
  await fall(at, board);
  await alerts(1);
  const second = phone();
  await allow(at, who.join, second.join);
  await follow(at.room, second, entry);
  await alerts(2);
  expect(apple.asked[1].url).toContain(second.token);
  expect(kinds()).toEqual(["thing_quiet", "thing_quiet"]);
  // The same yes again is no news.
  await follow(at.room, second, entry);
  await settled(at);
  expect(apple.asked).toHaveLength(2);
});

it("never loses the word about silence to a new token, a new key, a switch or a day of trouble", async () => {
  const { at, who, board, entry } = await set();
  apple.status = 503;
  await fall(at, board);
  await settled(at);
  const again = { ...who, stop: b64(), token: hex(32) };
  expect((await follow(at.room, again, entry)).status).toBe(204);
  await settled(at);
  (vars as { THINGS: string }).THINGS = "off";
  await alarm(at, HOUR);
  (vars as { THINGS: string }).THINGS = ON;
  apple.status = 403;
  for (let i = 0; i < 30; i++) await alarm(at, HOUR + MINUTE);
  await evictDurableObject(at.stub);
  apple = { status: 200, body: "", asked: [] };
  await alarm(at, HOUR + MINUTE);
  await alerts(1);
  expect(apple.asked[0].body.kind).toBe("thing_quiet");
  expect(apple.asked[0].url).toContain(again.token);
  await alarm(at, HOUR);
  expect(apple.asked).toHaveLength(1);
});

it("asks with the new token when Apple refuses the old one meanwhile", async () => {
  const { at, who, board, entry } = await set();
  const token = hex(32);
  let held = true;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    apple.asked.push({ url, headers: new Headers(init.headers), body: JSON.parse(init.body as string) });
    if (url.endsWith(token)) return new Response(null);
    while (held) await new Promise((done) => setTimeout(done, 5));
    return new Response('{"reason":"Unregistered"}', { status: 410 });
  });
  await speak(at.room, board);
  later(THING_QUIET + MINUTE);
  const running = runDurableObjectAlarm(at.stub);
  await alerts(1);
  await follow(at.room, { ...who, token }, entry);
  held = false;
  await running;
  await alerts(2);
  expect(apple.asked[1].url).toContain(token);
  expect(kinds()).toEqual(["thing_quiet", "thing_quiet"]);
});

it("leaves the phone with what is true, however the answers come in", async () => {
  const { at, board } = await set();
  await fall(at, board);
  await alerts(1);
  // It is back while Apple has trouble, and dies again before Apple recovers.
  apple.status = 503;
  await speak(at.room, board);
  await settled(at);
  await alarm(at, THING_QUIET + MINUTE);
  apple = { status: 200, body: "", asked: [] };
  await alarm(at, 2 * HOUR);
  await alerts(1);
  expect(kinds()).toEqual(["thing_quiet"]);

  // It speaks while the word about its silence is still with Apple: the two go one after the other.
  await speak(at.room, board);
  await alerts(2);
  await settled(at);
  let held = true;
  apple.asked = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    apple.asked.push({ url, headers: new Headers(init.headers), body: JSON.parse(init.body as string) });
    if (apple.asked.length === 1) while (held) await new Promise((done) => setTimeout(done, 5));
    return new Response(null);
  });
  later(DAY);
  const running = runDurableObjectAlarm(at.stub);
  await alerts(1);
  await speak(at.room, board);
  expect(kinds()).toEqual(["thing_quiet"]);
  held = false;
  await running;
  await alerts(2);
  expect(kinds()).toEqual(["thing_quiet", "thing_back"]);
});

it("warns of nothing that was taken off on purpose, by the computer or the phone, also while a warning is on its way", async () => {
  for (const off of [(one: Awaited<ReturnType<typeof set>>) => one.at.ask({ t: "senders", id: 2, things: [] }), (one: Awaited<ReturnType<typeof set>>) => unfollow(one.at.room, one.who.stop)]) {
    const fine = await set();
    await speak(fine.at.room, fine.board);
    await off(fine);
    await alarm(fine.at, THING_QUIET + MINUTE);
    const silent = await set();
    apple.status = 503;
    await fall(silent.at, silent.board);
    await settled(silent.at);
    apple = { status: 200, body: "", asked: [] };
    await off(silent);
    await alarm(silent.at, DAY);
    expect(apple.asked).toHaveLength(0);
  }
});

it("sends a test when the computer asks and the thing was just heard, off no other count", async () => {
  const { at, who, board, entry } = await set();
  const test = (thing = entry.thing) => at.ask({ t: "test", id: 7, thing });
  expect(await test()).toEqual({ t: "tested", id: 7, status: 409, phones: 0 });
  await speak(at.room, board);
  await runInDurableObject(at.stub, (things) => {
    const { all } = things as any;
    Object.assign(all, { day: Math.floor(Date.now() / DAY), pushes: ROOM_THING_PUSHES, silences: 100 });
    Object.assign(all.things[0], { day: all.day, sent: 20 });
  });
  expect(await test()).toEqual({ t: "tested", id: 7, status: 200, phones: 1 });
  expect(apple.asked[0].url).toContain(who.token);
  expect(apple.asked[0].body).toMatchObject({ kind: "thing_test", thing: entry.thing, aps: { alert: { title: "A test from something you made" } } });
  expect(await test(hex(16))).toMatchObject({ status: 404 });
  expect(await test("Freezer")).toMatchObject({ status: 404 });
  apple.status = 503;
  expect(await test()).toMatchObject({ status: 502, phones: 0 });
  apple.status = 200;
  for (let i = 0; i < 18; i++) expect(await test()).toMatchObject({ status: 200 });
  expect(await test()).toMatchObject({ status: 429 });
  expect(await runInDurableObject(at.stub, (things) => [(things as any).all.pushes, (things as any).all.things[0].sent])).toEqual([ROOM_THING_PUSHES, 20]);
  later(11 * MINUTE);
  expect(await test()).toMatchObject({ status: 409 });
  // A board can't ask for one.
  expect((await speak(at.room, board, { test: true })).status).toBe(200);
  expect(apple.asked.filter((one) => one.body.kind === "thing_test")).toHaveLength(21);
  (vars as { THINGS: string }).THINGS = "off";
  expect(await test()).toMatchObject({ status: 503 });
});

it("counts silence from the moment this went on again", async () => {
  const { at, board } = await set();
  await speak(at.room, board);
  later(THING_QUIET - 5 * MINUTE);
  (vars as { THINGS: string }).THINGS = new Date().toISOString();
  await alarm(at, 10 * MINUTE);
  expect(apple.asked).toHaveLength(0);
  await alarm(at, THING_QUIET);
  await alerts(1);
});

it("doesn't take a yes for a kind of app it can't reach", async () => {
  const { at, who, entry } = await set();
  expect((await follow(at.room, who, entry, { env: "production" })).status).toBe(501);
});

it("takes everything off for sure, also after a failure, an absence and with the switch off", async () => {
  const { at, who, board, entry } = await set();
  await runInDurableObject(at.stub, (_, state) => state.abort("reset")).catch(() => {});
  // The room finds its way back to it by itself.
  let answer = await at.ask({ t: "senders", id: 2, things: [entry] });
  if (answer.status !== 200) answer = await at.ask({ t: "senders", id: 3, things: [entry] });
  expect(answer.status).toBe(200);
  expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 1 });
  // The room was forgotten, and with it that it had things.
  await runInDurableObject(vars.ROOM.getByName(at.room), (_, state) => state.storage.deleteAll());
  await allow(at, who.join);
  (vars as { THINGS: string }).THINGS = "off";
  expect(await at.ask({ t: "senders", id: 4, things: [] })).toEqual({ t: "senders", id: 4, status: 200 });
  expect(await runInDurableObject(at.stub, (_, state) => [...state.storage.kv.list()].length)).toBe(0);
});

it("tells no phone that was removed, even when the room's word about it got lost", async () => {
  const { at, who, board } = await set();
  await runInDurableObject(vars.ROOM.getByName(at.room), (_, state) => state.storage.kv.put("phones", {}));
  expect(await (await speak(at.room, board, { say: 1 })).json()).toMatchObject({ phones: 1 });
  await vi.waitFor(async () => expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 0 }));
  expect(apple.asked).toHaveLength(0);
  expect(await runInDurableObject(at.stub, (_, state) => JSON.stringify([...state.storage.kv.list()]))).not.toContain(who.token);
});

it("lets a phone say no with the whole relay off", async () => {
  const { at, who, board } = await set();
  (vars as { RELAY: string }).RELAY = "off";
  try {
    expect((await unfollow(at.room, who.stop)).status).toBe(204);
    expect((await speak(at.room, board)).status).toBe(503);
  } finally {
    (vars as { RELAY: string }).RELAY = "on";
  }
  expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 0 });
});

it("reaches an Android phone through Google, with numbers and no words", async () => {
  const at = await computer();
  const who = { ...phone(), token: "cXz5b0kMTe6-_x9aQkS0Wd" };
  const { board, entry } = await freezer();
  // Without Google's key nothing says a word about it, and a yes for it isn't taken.
  const key = vars.FCM_KEY;
  (vars as { FCM_KEY?: string }).FCM_KEY = undefined;
  expect(await allow(at, who.join)).not.toHaveProperty("android");
  await at.ask({ t: "senders", id: 1, things: [entry] });
  expect((await follow(at.room, who, entry, { env: "android" })).status).toBe(501);
  (vars as { FCM_KEY?: string }).FCM_KEY = key;
  expect(await allow(at, who.join)).toMatchObject({ push: ["sandbox"], android: true });
  expect((await follow(at.room, who, entry, { env: "android", token: "a/b" })).status).toBe(400);
  expect((await follow(at.room, who, entry)).status).toBe(400); // not an address of Apple's
  expect((await follow(at.room, who, entry, { env: "android" })).status).toBe(204);
  const asked: { url: string; init: RequestInit }[] = [];
  let answer = () => Response.json({});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (String(url).endsWith("/token")) return Response.json({ access_token: "a pass", expires_in: 3599 });
    asked.push({ url, init });
    return answer();
  });
  await speak(at.room, board, { say: 2 });
  await vi.waitFor(() => expect(asked).toHaveLength(1));
  expect(asked[0].url).toBe("https://fcm.googleapis.com/v1/projects/nurb-test/messages:send");
  expect(new Headers(asked[0].init.headers).get("authorization")).toBe("Bearer a pass");
  const { message } = JSON.parse(asked[0].init.body as string);
  expect(message).toEqual({
    fid: who.token,
    data: { kind: "thing_says", thing: entry.thing, list: LIST, say: "2", at: expect.stringMatching(/^\d{10}$/) },
    android: { priority: "HIGH", ttl: expect.stringMatching(/^3(600|59\d)s$/) },
  });
  answer = () => new Response('{"error":{"code":404,"details":[{"errorCode": "UNREGISTERED"}]}}', { status: 404 });
  await speak(at.room, board, { say: 3 });
  await vi.waitFor(async () => expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 0 }));
});

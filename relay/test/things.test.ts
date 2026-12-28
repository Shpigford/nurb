import { env, exports } from "cloudflare:workers";
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Env, Things } from "../src/index";
import { ROOM_THING_PUSHES, THING_IDLE, THING_QUIET } from "../src/limits";

const relay = (exports as unknown as { default: Fetcher }).default;
const vars = env as unknown as Env;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
let address = 0;
const from = () => `10.${3 + (address >> 16)}.${(address >> 8) & 255}.${address++ & 255}`;
const b64 = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const hex = (bytes: number) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const hash = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Apple, as far as the relay can tell. */
let apple: { status: number; body: string; asked: { url: string; headers: Headers; body: any }[] };
beforeEach(() => {
  (vars as { THINGS: string }).THINGS = "on";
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
  return { room, ask, stub: vars.THINGS_OF.getByName(room) as DurableObjectStub<Things> };
}
type Computer = Awaited<ReturnType<typeof computer>>;

const allow = async (at: Computer, ...joins: string[]) => at.ask({ t: "phones", allow: await Promise.all(joins.map(async (join) => ({ join: await hash(join), ttl: null }))) });
const freezer = async () => {
  const key = b64();
  return { board: key, entry: { thing: hex(16), key: await hash(key), list: hex(16), says: 3 } };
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
  const text = JSON.stringify(body);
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
    kind: "thing_says", thing: entry.thing, list: entry.list, say: 2,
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
  expect(await allow(at, who.join)).toEqual({ t: "phones", push: ["sandbox"], printAlerts: true, things: true });
  (vars as { THINGS: string }).THINGS = "off";
  expect(await allow(at, who.join)).toEqual({ t: "phones", push: ["sandbox"], printAlerts: true });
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
  for (const say of [0, 4, 21, -1, 1.5, "1", null, [1]]) expect((await speak(at.room, board, { say })).status).toBe(400);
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

it("never lets an old yes stand for new sentences", async () => {
  const { at, who, board, entry } = await set();
  apple.status = 503;
  await speak(at.room, board, { say: 1 });
  await alerts(2);
  await vi.waitFor(() => runInDurableObject(at.stub, (things) => expect((things as any).all.waiting[0].tries).toBe(1)));
  apple.status = 200;
  const list = hex(16);
  await at.ask({ t: "senders", id: 2, things: [{ ...entry, list }] });
  // What was said before is still read off the old list, and what comes now is marked with the new one.
  later(2 * MINUTE);
  await runDurableObjectAlarm(at.stub);
  await alerts(3);
  expect(apple.asked[2].body).toMatchObject({ list: entry.list, say: 1 });
  await speak(at.room, board, { say: 1 });
  await alerts(4);
  expect(apple.asked[3].body).toMatchObject({ list, say: 1 });
  expect((await follow(at.room, who, entry)).status).toBe(409);
  expect((await follow(at.room, who, { ...entry, list })).status).toBe(204);
  expect(await (await speak(at.room, board)).json()).toMatchObject({ phones: 1 });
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
  for (const things of ["x", [{}], [null], [{ ...entry, says: 21 }], [{ ...entry, says: 0 }], [{ ...entry, most: 21 }], [{ ...entry, key: "x" }], [{ ...entry, thing: "Freezer" }], [entry, entry], [entry, { ...entry, thing: hex(16) }], many]) {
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
  later(THING_QUIET - MINUTE);
  await runDurableObjectAlarm(at.stub);
  expect(apple.asked).toHaveLength(0);
  later(2 * MINUTE);
  await runDurableObjectAlarm(at.stub);
  await alerts(1);
  expect(apple.asked[0].body).toMatchObject({ kind: "thing_quiet", thing: entry.thing, hours: 3, aps: { alert: { title: "Something you made is silent", body: "It hasn't been heard from for 3 hours." } } });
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
  (vars as { THINGS: string }).THINGS = "on";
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

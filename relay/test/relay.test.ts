import { env, exports } from "cloudflare:workers";
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, expect, it, vi } from "vitest";
import type { Env, Room } from "../src/index";
import { DAY_BYTES, ROOM_PUSHES } from "../src/limits";

const relay = (exports as unknown as { default: Fetcher }).default;
const rooms = (env as unknown as Env).ROOM;

const b64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const newToken = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const hash = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

let address = 0;
/** A socket that keeps what it hears. Each comes from its own address, so the connect limit stays out of the way. */
class Peer {
  heard: (string | ArrayBuffer)[] = [];
  closed: { code: number } | null = null;
  private wake = () => {};
  constructor(readonly socket: WebSocket) {
    socket.binaryType = "arraybuffer";
    socket.accept();
    socket.addEventListener("message", (event) => {
      this.heard.push(event.data as string | ArrayBuffer);
      this.wake();
    });
    socket.addEventListener("close", (event) => {
      this.closed = { code: event.code };
      this.wake();
    });
  }
  private async until<T>(ready: () => T | undefined | null): Promise<T> {
    for (;;) {
      const found = ready();
      if (found !== undefined && found !== null) return found;
      await new Promise<void>((resolve, reject) => {
        const late = setTimeout(() => reject(new Error("nothing arrived")), 2000);
        this.wake = () => (clearTimeout(late), resolve());
      });
    }
  }
  next = () => this.until(() => this.heard.shift());
  control = async () => JSON.parse((await this.next()) as string);
  binary = async () => new Uint8Array((await this.next()) as ArrayBuffer);
  ending = async () => (await this.until(() => this.closed)).code;
}

const open = (path: string, token: string | null, headers: Record<string, string> = {}) =>
  relay.fetch(`https://relay.nurb.app${path}`, {
    headers: {
      Upgrade: "websocket",
      "CF-Connecting-IP": `10.0.0.${address++}`,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

async function host(token = newToken()) {
  const answer = await open("/v1/host", token);
  expect(answer.status).toBe(101);
  return { token, room: await hash(token), peer: new Peer(answer.webSocket!) };
}
async function allow(h: Awaited<ReturnType<typeof host>>, ...joins: [string, number | null][]) {
  const list = await Promise.all(joins.map(async ([join, ttl]) => ({ join: await hash(join), ttl })));
  h.peer.socket.send(JSON.stringify({ t: "phones", allow: list }));
  expect(await h.peer.control()).toEqual({ t: "phones", push: ["sandbox"], printAlerts: true });
}
const knock = (room: string, join: string) => open("/v1/phone", join, { "X-Nurb-Room": room });
async function paired() {
  const h = await host();
  const join = newToken();
  await allow(h, [join, null]);
  const phone = new Peer((await knock(h.room, join)).webSocket!);
  const { conn } = await h.peer.control();
  expect(await phone.control()).toEqual({ t: "host", up: true });
  return { h, join, phone, conn: conn as number };
}
const framed = (conn: number, ...bytes: number[]) => {
  const out = new Uint8Array(4 + bytes.length);
  new DataView(out.buffer).setUint32(0, conn);
  out.set(bytes, 4);
  return out;
};

it("turns away what is not a computer or an allowed phone", async () => {
  expect((await open("/", newToken())).status).toBe(404);
  expect((await open("/v1/host", null)).status).toBe(401);
  expect((await open("/v1/host", "short")).status).toBe(401);
  expect((await relay.fetch("https://relay.nurb.app/v1/host")).status).toBe(426);
  const h = await host();
  expect((await open("/v1/phone", newToken())).status).toBe(400);
  expect((await knock(h.room, newToken())).status).toBe(403);
});

it("carries frames both ways, in order, with only the connection number added", async () => {
  const { h, phone, conn } = await paired();
  for (let i = 0; i < 50; i++) phone.socket.send(new Uint8Array([i, 9]));
  for (let i = 0; i < 50; i++) expect([...(await h.peer.binary())]).toEqual([...framed(conn, i, 9)]);
  for (let i = 0; i < 50; i++) h.peer.socket.send(framed(conn, i, 7));
  for (let i = 0; i < 50; i++) expect([...(await phone.binary())]).toEqual([i, 7]);
});

it("keeps both sockets and the allow list through hibernation", async () => {
  const { h, phone, conn } = await paired();
  await evictDurableObject(rooms.getByName(h.room));
  phone.socket.send(new Uint8Array([1]));
  expect([...(await h.peer.binary())]).toEqual([...framed(conn, 1)]);
  h.peer.socket.send(framed(conn, 2));
  expect([...(await phone.binary())]).toEqual([2]);
});

it("ends a removed phone's connection and refuses it afterwards", async () => {
  const { h, join, phone } = await paired();
  await allow(h);
  expect(await phone.ending()).toBe(4003);
  expect((await knock(h.room, join)).status).toBe(403);
});

it("stops honoring a pairing token when its time is up", async () => {
  const h = await host();
  const join = newToken();
  await allow(h, [join, 0]);
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect((await knock(h.room, join)).status).toBe(403);
});

it("finds the computer showing a code while the code is up, and nothing after", async () => {
  const h = await host();
  const join = newToken();
  const [find, key] = [await hash("nurb-find-1 7RKM4Q"), newToken()];
  const lookup = (code: string) =>
    relay.fetch("https://relay.nurb.app/v1/code", { headers: { "X-Nurb-Code": code, "CF-Connecting-IP": `10.0.0.${address++}` } });
  expect((await lookup(find)).status).toBe(404);
  h.peer.socket.send(JSON.stringify({ t: "phones", allow: [{ join: await hash(join), ttl: 1, find, key }] }));
  await h.peer.control();
  const found = await lookup(find);
  expect(found.status).toBe(200);
  expect(await found.json()).toEqual({ room: h.room, key });
  expect((await lookup("not a code")).status).toBe(400);
  await new Promise((resolve) => setTimeout(resolve, 1100));
  expect((await lookup(find)).status).toBe(404);
});

it("tells a phone when the computer goes and comes back", async () => {
  const { h, phone, join } = await paired();
  h.peer.socket.close(1000);
  expect(await phone.control()).toEqual({ t: "host", up: false });
  const back = await host(h.token);
  expect(await phone.control()).toEqual({ t: "host", up: true });
  expect(await back.peer.control()).toMatchObject({ t: "open", join: await hash(join) });
});

it("replaces an older connection from the same phone, and from the same computer", async () => {
  const { h, join, phone } = await paired();
  const again = new Peer((await knock(h.room, join)).webSocket!);
  expect(await phone.ending()).toBe(4001);
  expect(await again.control()).toEqual({ t: "host", up: true });
  await host(h.token);
  expect(await h.peer.ending()).toBe(4001);
});

it("drops the one phone the computer names", async () => {
  const { h, phone, conn } = await paired();
  h.peer.socket.send(JSON.stringify({ t: "drop", conn }));
  expect(await phone.ending()).toBe(4002);
  expect(await h.peer.control()).toEqual({ t: "close", conn });
});

it("refuses oversized frames, text from a phone, and more than six phones", async () => {
  const first = await paired();
  first.phone.socket.send(new Uint8Array(65536));
  expect(await first.phone.ending()).toBe(1009);
  const second = await paired();
  second.phone.socket.send("hello");
  expect(await second.phone.ending()).toBe(1008);
  const third = await paired();
  const seven = await Promise.all(Array.from({ length: 7 }, async () => ({ join: await hash(newToken()), ttl: null })));
  third.h.peer.socket.send(JSON.stringify({ t: "phones", allow: seven }));
  third.phone.socket.send(new Uint8Array([5]));
  // No acknowledgement came first, so the list did not change.
  expect(await third.h.peer.binary()).toBeInstanceOf(Uint8Array);
});

it("takes the largest frame each side may send", async () => {
  const { h, phone, conn } = await paired();
  phone.socket.send(new Uint8Array(65535));
  expect((await h.peer.binary()).length).toBe(65539);
  h.peer.socket.send(framed(conn, ...new Uint8Array(65535)));
  expect((await phone.binary()).length).toBe(65535);
});

it("stops a room that has used its day", async () => {
  const { h, phone, join } = await paired();
  await runInDurableObject(rooms.getByName(h.room), (room: Room) => {
    (room as unknown as { used: { bytes: number } }).used.bytes = DAY_BYTES;
  });
  phone.socket.send(new Uint8Array([1]));
  expect(await phone.ending()).toBe(4008);
  expect((await knock(h.room, join)).status).toBe(429);
});

it("limits how fast one address may connect", async () => {
  const answers = [];
  for (let i = 0; i < 31; i++) answers.push((await open("/v1/host", newToken(), { "CF-Connecting-IP": "10.9.9.9" })).status);
  expect(answers.slice(0, 30).every((status) => status === 101)).toBe(true);
  expect(answers[30]).toBe(429);
});

it("forgets a room nobody has used, and stores only the allow list and the counter", async () => {
  const { h, phone } = await paired();
  for (let i = 0; i < 200; i++) phone.socket.send(new Uint8Array([i]));
  for (let i = 0; i < 200; i++) await h.peer.binary();
  const stub = rooms.getByName(h.room);
  const keys = () => runInDurableObject(stub, (_room, state) => [...state.storage.kv.list()].map(([key]) => key));
  expect(await keys()).toEqual(["phones", "used"]);
  h.peer.socket.close(1000);
  expect(await phone.control()).toEqual({ t: "host", up: false });
  expect(await runDurableObjectAlarm(stub)).toBe(true);
  expect(await keys()).toEqual([]);
});

const apns = { status: 200, body: "", asked: [] as { url: string; headers: Headers; body: any }[] };
const realFetch = globalThis.fetch;
afterEach(() => vi.unstubAllGlobals());
/** Apple, as far as the relay can tell. */
function apple(status = 200, body = "") {
  Object.assign(apns, { status, body, asked: [] });
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (!String(url).includes("push.apple.com")) return realFetch(url, init);
    apns.asked.push({ url, headers: new Headers(init.headers), body: JSON.parse(init.body as string) });
    return new Response(apns.body || null, { status: apns.status });
  });
}
const token = "ab".repeat(32);
const ref = "0123456789abcdef".repeat(2);
const push = (more: object = {}) => JSON.stringify({ t: "push", id: 1, token, env: "sandbox", kind: "ready", ref, ...more });

it("sends an alert in its own words, signed once for every room", async () => {
  apple();
  const [a, b] = [await host(), await host()];
  for (const [at, h] of [a, b].entries()) {
    h.peer.socket.send(push({ id: at, part: "Coat hook", title: "Coat hook" }));
  }
  expect(await a.peer.control()).toEqual({ t: "pushed", id: 0, status: 200 });
  expect(await b.peer.control()).toEqual({ t: "pushed", id: 1, status: 200 });
  const [first, second] = apns.asked;
  expect(first.url).toBe(`https://api.sandbox.push.apple.com/3/device/${token}`);
  expect(first.body).toEqual({ aps: { alert: { title: "Your part is ready", body: "Open nurb to look at it." }, sound: "default" }, ref });
  expect(Object.fromEntries(first.headers)).toMatchObject({ "apns-topic": "app.nurb.ios", "apns-push-type": "alert", "apns-collapse-id": ref });
  expect(second.headers.get("authorization")).toBe(first.headers.get("authorization"));
  const [head, claims, signature] = first.headers.get("authorization")!.slice(7).split(".");
  const read = (text: string) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  expect(JSON.parse(new TextDecoder().decode(read(head)))).toEqual({ alg: "ES256", kid: "TESTKEYID0" });
  expect(JSON.parse(new TextDecoder().decode(read(claims))).iss).toBe("TESTTEAM00");
  const key = await crypto.subtle.importKey("spki", read((env as unknown as { TEST_PUBLIC: string }).TEST_PUBLIC), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  const signed = new TextEncoder().encode(`${head}.${claims}`);
  expect(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, read(signature), signed)).toBe(true);
});

it("says when a token is no use, and when there is no key for that kind of app", async () => {
  const h = await host();
  apple(400, '{"reason":"BadDeviceToken"}');
  h.peer.socket.send(push());
  expect(await h.peer.control()).toMatchObject({ status: 410 });
  h.peer.socket.send(push({ env: "production" }));
  expect(await h.peer.control()).toMatchObject({ status: 501 });
  expect(apns.asked).toHaveLength(1);
  // A signature Apple will not take is made again, once.
  apple(403, '{"reason":"ExpiredProviderToken"}');
  h.peer.socket.send(push());
  expect(await h.peer.control()).toMatchObject({ status: 403 });
  const [old, made] = apns.asked.map((asked) => asked.headers.get("authorization"));
  expect(apns.asked).toHaveLength(2);
  expect(made).not.toBe(old);
});

it("keeps frames moving while Apple takes its time, and stops a room that alerts all day", async () => {
  const { h, phone, conn } = await paired();
  vi.stubGlobal("fetch", async () => (await new Promise((done) => setTimeout(done, 300)), new Response(null)));
  h.peer.socket.send(push());
  h.peer.socket.send(framed(conn, 3));
  expect([...(await phone.binary())]).toEqual([3]);
  expect(h.peer.heard).toHaveLength(0);
  expect(await h.peer.control()).toMatchObject({ t: "pushed", status: 200 });
  apple();
  await runInDurableObject(rooms.getByName(h.room), (room: Room) => {
    (room as unknown as { used: { pushes: number } }).used.pushes = ROOM_PUSHES;
  });
  h.peer.socket.send(push());
  expect(await h.peer.control()).toMatchObject({ status: 429 });
  expect(apns.asked).toHaveLength(0);
});

it("ends a computer that asks for an alert in other words, and a phone that asks for any", async () => {
  apple();
  for (const bad of [{ kind: "Coat hook" }, { kind: "toString" }, { token: "../../x" }, { ref: "Coat hook" }, { env: "x" }]) {
    const h = await host();
    h.peer.socket.send(push(bad));
    expect(await h.peer.ending()).toBe(1008);
  }
  const { phone } = await paired();
  phone.socket.send(push());
  expect(await phone.ending()).toBe(1008);
  expect(apns.asked).toHaveLength(0);
});

it("routes print alerts to the library without exposing printer or file names", async () => {
  const h = await host();
  apple();
  for (const kind of ["print_finished", "print_stopped"]) {
    h.peer.socket.send(push({ kind, printer: "Desk", file: "hook" }));
    expect(await h.peer.control()).toMatchObject({ status: 200 });
    const body = apns.asked.at(-1)!.body;
    expect(body).toMatchObject({ kind, ref, aps: { alert: { title: kind === "print_finished" ? "Your print finished" : "Your print stopped" } } });
    expect(JSON.stringify(body)).not.toMatch(/Desk|hook/);
  }
});

const look = (room: string, join: string) => open("/v1/guest", null, { "Sec-WebSocket-Protocol": `nurb.guest.1, ${room}.${join}` });
async function invited(most = 4, ttl = 3600) {
  const h = await host();
  const join = newToken();
  h.peer.socket.send(JSON.stringify({ t: "guests", join: await hash(join), ttl, most }));
  expect(await h.peer.control()).toEqual({ t: "guests", on: true });
  return { h, join };
}
async function joined({ h, join }: Awaited<ReturnType<typeof invited>>) {
  const answer = await look(h.room, join);
  expect([answer.status, answer.headers.get("Sec-WebSocket-Protocol")]).toEqual([101, "nurb.guest.1"]);
  const guest = new Peer(answer.webSocket!);
  const { conn } = await h.peer.control();
  expect(await guest.control()).toEqual({ t: "host", up: true });
  return { guest, conn: conn as number };
}

it("lets several people in on one invitation, up to its limit, and keeps their frames apart", async () => {
  const invite = await invited(2);
  const [a, b] = [await joined(invite), await joined(invite)];
  expect(a.conn).not.toBe(b.conn);
  a.guest.socket.send(new Uint8Array([1]));
  expect([...(await invite.h.peer.binary())]).toEqual([...framed(a.conn, 1)]);
  invite.h.peer.socket.send(framed(b.conn, 2));
  expect([...(await b.guest.binary())]).toEqual([2]);
  expect(a.guest.heard).toHaveLength(0);
  const third = new Peer((await look(invite.h.room, invite.join)).webSocket!);
  expect(await third.ending()).toBe(4005);
});

it("ends every open session when an invitation is taken back, and lets nobody in again", async () => {
  const invite = await invited();
  const { guest } = await joined(invite);
  invite.h.peer.socket.send(JSON.stringify({ t: "guests", join: null }));
  expect(await invite.h.peer.control()).toEqual({ t: "guests", on: false });
  expect(await guest.ending()).toBe(4003);
  expect(await new Peer((await look(invite.h.room, invite.join)).webSocket!).ending()).toBe(4003);
});

it("ends an invitation at its time, with the computer gone or not", async () => {
  const invite = await invited(4, 0.05);
  const { guest } = await joined(invite);
  invite.h.peer.socket.close(1000);
  await new Promise((resolve) => setTimeout(resolve, 100));
  // Its own timer may have run by now; asking again changes nothing.
  await runDurableObjectAlarm(rooms.getByName(invite.h.room));
  expect(await guest.ending()).toBe(4003);
  expect(await new Peer((await look(invite.h.room, invite.join)).webSocket!).ending()).toBe(4003);
});

it("never takes a guest for a phone, or a phone or a stranger for a guest", async () => {
  const invite = await invited();
  expect((await knock(invite.h.room, invite.join)).status).toBe(403);
  expect((await open("/v1/guest", invite.join)).status).toBe(401);
  expect(await new Peer((await look(invite.h.room, newToken())).webSocket!).ending()).toBe(4003);
  const { h, join } = await paired();
  expect(await new Peer((await look(h.room, join)).webSocket!).ending()).toBe(4003);
});

it("tells a guest when the computer sleeps and wakes, and keeps the invitation meanwhile", async () => {
  const invite = await invited();
  const { guest } = await joined(invite);
  invite.h.peer.socket.close(1000);
  expect(await guest.control()).toEqual({ t: "host", up: false });
  await evictDurableObject(rooms.getByName(invite.h.room));
  const back = await host(invite.h.token);
  expect(await guest.control()).toEqual({ t: "host", up: true });
  expect(await back.peer.control()).toMatchObject({ t: "open", join: await hash(invite.join) });
});

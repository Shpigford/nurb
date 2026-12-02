import { env, exports } from "cloudflare:workers";
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";
import type { Env, Room } from "../src/index";
import { DAY_BYTES } from "../src/limits";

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
  expect(await h.peer.control()).toEqual({ t: "phones" });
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

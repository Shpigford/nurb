// The meeting point between a person's computer and their phones. PROTOCOL.md is the
// contract. Everything in a binary frame is encrypted end to end, so this code routes
// bytes, counts them, and keeps none.
import { DurableObject } from "cloudflare:workers";
import { DAY_BYTES, DAY_FRAMES, ROOM_PUSHES } from "./limits";
import { alert, Push, reaches, type Alert, type PushEnv } from "./push";
import { report, Reports, type ReportEnv } from "./reports";
import { senders, taken, thing, Things, type Follow, type Sender, type ThingEnv } from "./things";

export { Push, Reports, Things };

export interface Env extends PushEnv, ReportEnv, ThingEnv {
  ROOM: DurableObjectNamespace<Room>;
  CODE: DurableObjectNamespace<Code>;
  PUSH: DurableObjectNamespace<Push>;
  CONNECTS: RateLimit;
  RELAY: string;
}

type Phone = { role: "phone"; conn: number; join: string };
type Who = { role: "host"; room: string } | Phone;

/** The largest Noise message. The computer's frames carry four more bytes, the connection number. */
const FRAME = 65535;
/** Five paired phones and the one being paired. */
const PHONES = 6;
const DAY = 864e5;
const IDLE = 180 * DAY;
const HASH = /^[0-9a-f]{64}$/;
const KEY = /^[A-Za-z0-9_-]{43}$/;

const sha256 = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const refuse = (status: number, wait?: number) =>
  new Response(null, { status, headers: wait ? { "Retry-After": String(wait) } : {} });

export default {
  async fetch(request: Request, env: Env) {
    const path = new URL(request.url).pathname;
    // A phone can take a yes back with everything else off.
    if (env.RELAY !== "on" && !(path === "/v1/follow" && request.method === "DELETE")) return refuse(503, 3600);
    const ip = request.headers.get("CF-Connecting-IP") ?? "";
    if (path === "/v1/report") return report(request, env);
    if (path === "/v1/thing" || path === "/v1/follow") {
      return thing(request, env, path, (room, join, asked) => env.ROOM.getByName(room).follow(join, asked));
    }
    // A device that cannot scan the squares finds the computer by the six letters under them.
    if (path === "/v1/code") {
      const find = request.headers.get("X-Nurb-Code") ?? "";
      if (!HASH.test(find)) return refuse(400);
      if (!(await env.CONNECTS.limit({ key: ip })).success) return refuse(429, 60);
      const found = await env.CODE.getByName(find).find();
      return found ? Response.json(found) : refuse(404);
    }
    if (path !== "/v1/host" && path !== "/v1/phone") return refuse(404);
    if (request.headers.get("Upgrade") !== "websocket") return refuse(426);
    const token = request.headers.get("Authorization")?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
    if (!token) return refuse(401);
    if (!(await env.CONNECTS.limit({ key: ip })).success) return refuse(429, 60);

    // A computer's room is the hash of its token, so holding the token is the proof.
    // A phone names the room and proves a join token the computer has allowed.
    const hash = await sha256(token);
    const room = path === "/v1/host" ? hash : (request.headers.get("X-Nurb-Room") ?? "");
    if (!HASH.test(room)) return refuse(400);
    const headers = { Upgrade: "websocket", "X-Role": path.slice(4), "X-Hash": hash, "X-Room": room };
    return env.ROOM.getByName(room).fetch("https://room/", { headers });
  },
} satisfies ExportedHandler<Env>;

export class Room extends DurableObject<Env> {
  // Written every 200 frames rather than every frame, so a room that hibernates early
  // is under-counted a little. The cap is there to make a poor free pipe, not a bill.
  private used = this.ctx.storage.kv.get<{ day: number; bytes: number; frames: number; pushes: number }>("used") ?? {
    day: 0,
    bytes: 0,
    frames: 0,
    pushes: 0,
  };
  private unsaved = 0;
  /** One and the same, so what this says to it arrives in order. One that failed is no use any more. */
  private things?: DurableObjectStub<Things>;

  async fetch(request: Request) {
    const hash = request.headers.get("X-Hash")!;
    if (!this.meter(0)) return refuse(429, 3600);

    if (request.headers.get("X-Role") === "host") {
      const [client, server] = Object.values(new WebSocketPair());
      for (const old of this.ctx.getWebSockets("host")) end(old, 4001, "replaced");
      this.ctx.acceptWebSocket(server, ["host"]);
      server.serializeAttachment({ role: "host", room: request.headers.get("X-Room")! } satisfies Who);
      for (const socket of this.ctx.getWebSockets("phone")) {
        if (socket.readyState !== WebSocket.OPEN) continue;
        const { conn, join } = socket.deserializeAttachment() as Phone;
        tell(server, { t: "open", conn, join });
        tell(socket, { t: "host", up: true });
      }
      await this.ctx.storage.setAlarm(Date.now() + IDLE);
      return new Response(null, { status: 101, webSocket: client });
    }

    // A computer that was away for long is forgotten here. Its phones were not removed, and a 403 has them delete their parts.
    if (!this.ctx.storage.kv.get("phones")) return refuse(404);
    const until = this.allowed()[hash];
    if (until === undefined || (until !== 0 && until < Date.now())) return refuse(403);
    const [client, server] = Object.values(new WebSocketPair());
    for (const old of this.ctx.getWebSockets(hash)) end(old, 4001, "replaced");
    const conn = crypto.getRandomValues(new Uint32Array(1))[0];
    this.ctx.acceptWebSocket(server, ["phone", hash, `conn:${conn}`]);
    server.serializeAttachment({ role: "phone", conn, join: hash } satisfies Who);
    const host = this.host();
    tell(host, { t: "open", conn, join: hash });
    tell(server, { t: "host", up: !!host });
    return new Response(null, { status: 101, webSocket: client });
  }

  // No await before a send anywhere in here. That is what keeps frames in order, and
  // the two ends count frames to know none was dropped, repeated or swapped.
  webSocketMessage(socket: WebSocket, message: string | ArrayBuffer) {
    if (this.env.RELAY !== "on") return end(socket, 1013, "off");
    const who = socket.deserializeAttachment() as Who;
    const size = typeof message === "string" ? message.length : message.byteLength;
    if (size > FRAME + (who.role === "host" ? 4 : 0)) return end(socket, 1009, "too big");
    if (!this.meter(size)) return end(socket, 4008, "daily limit");
    if (typeof message === "string") {
      return who.role === "host" ? this.control(socket, message) : end(socket, 1008, "binary only");
    }
    if (who.role === "host") {
      if (size < 5) return;
      const conn = new DataView(message).getUint32(0);
      pass(this.ctx.getWebSockets(`conn:${conn}`)[0], message.slice(4));
    } else {
      const framed = new Uint8Array(size + 4);
      new DataView(framed.buffer).setUint32(0, who.conn);
      framed.set(new Uint8Array(message), 4);
      pass(this.host(), framed);
    }
  }

  webSocketClose(socket: WebSocket) {
    this.gone(socket);
  }

  webSocketError(socket: WebSocket) {
    this.gone(socket);
  }

  async alarm() {
    if (this.host()) await this.ctx.storage.setAlarm(Date.now() + IDLE);
    else await this.ctx.storage.deleteAll();
  }

  /** Join hash to the moment it stops working, or 0 for a paired phone. */
  private allowed() {
    return this.ctx.storage.kv.get<Record<string, number>>("phones") ?? {};
  }

  /** The phones that are paired, or null when this room is new or forgotten. */
  phones() {
    return this.ctx.storage.kv.get("phones") ? this.paired() : null;
  }

  private paired = () => Object.entries(this.allowed()).flatMap(([join, until]) => (until === 0 ? [join] : []));

  private async asked<T>(room: string, ask: (things: DurableObjectStub<Things>) => Promise<T>): Promise<T | 502> {
    this.things ??= this.env.THINGS_OF.getByName(room);
    try {
      return await ask(this.things);
    } catch {
      this.things = undefined;
      return 502;
    }
  }

  /** A phone's yes to a thing goes through here, because only the room knows its phones. */
  async follow(join: string, asked: Follow): Promise<number> {
    const room = this.ctx.storage.kv.get<string>("things");
    if (!this.paired().includes(join)) return 403;
    return room ? this.asked(room, (things) => things.follow(join, asked)) : 404;
  }

  private async senders(host: WebSocket, id: number, list: Sender[]) {
    const { room } = host.deserializeAttachment() as { room: string };
    if (list.length && taken(this.env)) this.ctx.storage.kv.put("things", room);
    const failed = await this.asked(room, (things) => things.senders(room, list, this.paired()));
    if (!list.length && !failed) this.ctx.storage.kv.delete("things");
    tell(host, { t: "senders", id, status: failed ?? (taken(this.env) || !list.length ? 200 : 503) });
  }

  private async test(host: WebSocket, id: number, thing: string) {
    const { room } = host.deserializeAttachment() as { room: string };
    const answer = taken(this.env) ? await this.asked(room, (things) => things.sendTest(thing)) : 503;
    tell(host, { t: "tested", id, ...(typeof answer === "number" ? { status: answer, phones: 0 } : answer) });
  }

  private host() {
    return this.ctx.getWebSockets("host").find((socket) => socket.readyState === WebSocket.OPEN);
  }

  private control(host: WebSocket, text: string) {
    let said: { t?: unknown; allow?: unknown; conn?: unknown; id?: unknown; things?: unknown; thing?: unknown };
    try {
      said = JSON.parse(text) ?? {};
    } catch {
      return end(host, 1008, "bad control");
    }
    if (said.t === "phones" && Array.isArray(said.allow) && said.allow.length <= PHONES) {
      const allowed: Record<string, number> = {};
      for (const entry of said.allow as { join?: unknown; ttl?: unknown; find?: unknown; key?: unknown }[]) {
        if (typeof entry?.join !== "string" || !HASH.test(entry.join)) return end(host, 1008, "bad control");
        const { ttl, find, key } = entry;
        allowed[entry.join] = typeof ttl === "number" ? Date.now() + Math.min(Math.max(ttl, 0), 600) * 1000 : 0;
        if (allowed[entry.join] && typeof find === "string" && HASH.test(find) && typeof key === "string" && KEY.test(key)) {
          const { room } = host.deserializeAttachment() as { room: string };
          this.ctx.waitUntil(this.env.CODE.getByName(find).keep({ room, key }, allowed[entry.join]));
        }
      }
      this.ctx.storage.kv.put("phones", allowed);
      for (const socket of this.ctx.getWebSockets("phone")) {
        if (!((socket.deserializeAttachment() as Phone).join in allowed)) end(socket, 4003, "removed");
      }
      // Only a room with things has any phones to take off there.
      const things = this.ctx.storage.kv.get<string>("things");
      if (things) this.ctx.waitUntil(this.asked(things, (stub) => stub.phones(this.paired())));
      tell(host, { t: "phones", push: reaches(this.env), printAlerts: true, ...(this.env.FCM_KEY && { android: true }), ...(taken(this.env) && { things: true }) });
    } else if (said.t === "senders" && typeof said.id === "number") {
      const list = senders(said.things);
      if (!list) return end(host, 1008, "bad control");
      this.ctx.waitUntil(this.senders(host, said.id, list));
    } else if (said.t === "test" && typeof said.id === "number" && typeof said.thing === "string") {
      this.ctx.waitUntil(this.test(host, said.id, said.thing));
    } else if (said.t === "drop" && typeof said.conn === "number") {
      for (const socket of this.ctx.getWebSockets(`conn:${said.conn}`)) end(socket, 4002, "dropped");
    } else if (said.t === "push" && typeof said.id === "number") {
      const asked = alert(said);
      if (!asked) return end(host, 1008, "bad control");
      this.ctx.waitUntil(this.push(host, said.id, asked));
    }
  }

  /** Never awaited by what calls it, so frames keep their order while Apple answers. */
  private async push(host: WebSocket, id: number, asked: Alert) {
    let status = 429;
    if (this.used.pushes < ROOM_PUSHES) {
      this.used.pushes++;
      this.ctx.storage.kv.put("used", this.used);
      status = await this.env.PUSH.getByName("apns").send(asked).catch(() => 502);
    }
    tell(host, { t: "pushed", id, status });
  }

  private gone(socket: WebSocket) {
    const who = socket.deserializeAttachment() as Who;
    if (who.role === "phone") tell(this.host(), { t: "close", conn: who.conn });
    else if (!this.host()) for (const phone of this.ctx.getWebSockets("phone")) tell(phone, { t: "host", up: false });
  }

  /** Counts a frame, and says whether the room is still under its daily limits. */
  private meter(size: number) {
    const day = Math.floor(Date.now() / DAY);
    if (this.used.day !== day) this.used = { day, bytes: 0, frames: 0, pushes: 0 };
    if (size) {
      this.used.bytes += size;
      this.used.frames++;
      if (++this.unsaved >= 200) {
        this.unsaved = 0;
        this.ctx.storage.kv.put("used", this.used);
      }
    }
    return this.used.bytes < DAY_BYTES && this.used.frames < DAY_FRAMES;
  }
}

/** One pairing code: the computer showing it, until it runs out. Nothing else is kept. */
export class Code extends DurableObject<Env> {
  async keep(computer: { room: string; key: string }, until: number) {
    this.ctx.storage.kv.put("computer", { ...computer, until });
    await this.ctx.storage.setAlarm(until);
  }

  find() {
    const kept = this.ctx.storage.kv.get<{ room: string; key: string; until: number }>("computer");
    return kept && kept.until > Date.now() ? { room: kept.room, key: kept.key } : null;
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}

// A socket that is closing throws on send. Its peer is already on the way out, so the
// frame is dropped the same as when nobody is there.
function pass(socket: WebSocket | undefined, data: ArrayBuffer | Uint8Array | string) {
  try {
    socket?.send(data);
  } catch {}
}

const tell = (socket: WebSocket | undefined, said: object) => pass(socket, JSON.stringify(said));

function end(socket: WebSocket, code: number, reason: string) {
  try {
    socket.close(code, reason);
  } catch {}
}

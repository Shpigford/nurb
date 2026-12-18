// The meeting point between a person's computer and their phones. PROTOCOL.md is the
// contract. Everything in a binary frame is encrypted end to end, so this code routes
// bytes, counts them, and keeps none.
import { DurableObject } from "cloudflare:workers";
import { DAY_BYTES, DAY_FRAMES, ROOM_PUSHES } from "./limits";
import { alert, Push, reaches, type Alert, type PushEnv } from "./push";

export { Push };

export interface Env extends PushEnv {
  ROOM: DurableObjectNamespace<Room>;
  CODE: DurableObjectNamespace<Code>;
  PUSH: DurableObjectNamespace<Push>;
  CONNECTS: RateLimit;
  RELAY: string;
}

type Phone = { role: "phone"; conn: number; join: string };
/** Someone looking at one part through an invitation. Its room holds nothing else. */
type Guest = Omit<Phone, "role"> & { role: "guest" };
type Who = { role: "host"; room: string } | Phone | Guest;

/** A browser can name only a subprotocol when it opens a socket, so a guest's token travels there. */
const GUEST = /^nurb\.guest\.1, ?([0-9a-f]{64})\.([A-Za-z0-9_-]{43})$/;
/** The largest Noise message. The computer's frames carry four more bytes, the connection number. */
const FRAME = 65535;
/** Five paired phones and the one being paired. */
const PHONES = 6;
/** The most people one invitation may let in at once, and the longest it may last. */
const GUESTS = 8;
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
    if (env.RELAY !== "on") return refuse(503, 3600);
    const path = new URL(request.url).pathname;
    const ip = request.headers.get("CF-Connecting-IP") ?? "";
    // A device that cannot scan the squares finds the computer by the six letters under them.
    if (path === "/v1/code") {
      const find = request.headers.get("X-Nurb-Code") ?? "";
      if (!HASH.test(find)) return refuse(400);
      if (!(await env.CONNECTS.limit({ key: ip })).success) return refuse(429, 60);
      const found = await env.CODE.getByName(find).find();
      return found ? Response.json(found) : refuse(404);
    }
    if (path !== "/v1/host" && path !== "/v1/phone" && path !== "/v1/guest") return refuse(404);
    if (request.headers.get("Upgrade") !== "websocket") return refuse(426);
    if (path === "/v1/guest") {
      const [, room, join] = request.headers.get("Sec-WebSocket-Protocol")?.match(GUEST) ?? [];
      if (!join) return refuse(401);
      if (!(await env.CONNECTS.limit({ key: ip })).success) return refuse(429, 60);
      const headers = { Upgrade: "websocket", "X-Role": "guest", "X-Hash": await sha256(join), "X-Room": room };
      return env.ROOM.getByName(room).fetch("https://room/", { headers });
    }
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

  async fetch(request: Request) {
    const hash = request.headers.get("X-Hash")!;
    if (request.headers.get("X-Role") === "guest") return this.guest(hash);
    if (!this.meter(0)) return refuse(429, 3600);

    if (request.headers.get("X-Role") === "host") {
      const [client, server] = Object.values(new WebSocketPair());
      for (const old of this.ctx.getWebSockets("host")) end(old, 4001, "replaced");
      this.ctx.acceptWebSocket(server, ["host"]);
      server.serializeAttachment({ role: "host", room: request.headers.get("X-Room")! } satisfies Who);
      for (const socket of this.others()) {
        if (socket.readyState !== WebSocket.OPEN) continue;
        const { conn, join } = socket.deserializeAttachment() as Phone | Guest;
        tell(server, { t: "open", conn, join });
        tell(socket, { t: "host", up: true });
      }
      await this.ctx.storage.setAlarm(Math.min(this.invitation()?.until ?? Infinity, Date.now() + IDLE));
      return new Response(null, { status: 101, webSocket: client });
    }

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

  /** A browser is told nothing about a refused socket, so a guest is let in and then told why not. */
  private guest(join: string) {
    const [client, server] = Object.values(new WebSocketPair());
    const answer = new Response(null, { status: 101, webSocket: client, headers: { "Sec-WebSocket-Protocol": "nurb.guest.1" } });
    const invitation = this.invitation();
    const here = this.ctx.getWebSockets("guest").filter((socket) => socket.readyState === WebSocket.OPEN).length;
    const conn = crypto.getRandomValues(new Uint32Array(1))[0];
    this.ctx.acceptWebSocket(server, ["guest", `conn:${conn}`]);
    server.serializeAttachment({ role: "guest", conn, join } satisfies Who);
    if (!invitation || invitation.join !== join || invitation.until <= Date.now()) end(server, 4003, "ended");
    else if (here >= invitation.most) end(server, 4005, "full");
    else if (!this.meter(0)) end(server, 4008, "daily limit");
    else {
      const host = this.host();
      tell(host, { t: "open", conn, join });
      tell(server, { t: "host", up: !!host });
    }
    return answer;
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
    const invitation = this.invitation();
    if (invitation && invitation.until > Date.now()) return this.ctx.storage.setAlarm(invitation.until);
    if (invitation) this.uninvite();
    if (this.host()) await this.ctx.storage.setAlarm(Date.now() + IDLE);
    else await this.ctx.storage.deleteAll();
  }

  /** Join hash to the moment it stops working, or 0 for a paired phone. */
  private allowed() {
    return this.ctx.storage.kv.get<Record<string, number>>("phones") ?? {};
  }

  /** The one part-viewing invitation this room is for, if it is for one. */
  private invitation() {
    return this.ctx.storage.kv.get<{ join: string; until: number; most: number }>("guests");
  }

  /** Nobody comes in any more, and whoever is here leaves now. */
  private uninvite() {
    this.ctx.storage.kv.delete("guests");
    for (const socket of this.ctx.getWebSockets("guest")) end(socket, 4003, "ended");
  }

  private others() {
    return [...this.ctx.getWebSockets("phone"), ...this.ctx.getWebSockets("guest")];
  }

  private host() {
    return this.ctx.getWebSockets("host").find((socket) => socket.readyState === WebSocket.OPEN);
  }

  private control(host: WebSocket, text: string) {
    let said: { t?: unknown; allow?: unknown; conn?: unknown; id?: unknown; join?: unknown; ttl?: unknown; most?: unknown };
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
      tell(host, { t: "phones", push: reaches(this.env), printAlerts: true });
    } else if (said.t === "guests") {
      const { join, ttl, most } = said;
      if (join === null) {
        this.uninvite();
        // Cleans up the room once the computer has left it.
        this.ctx.waitUntil(this.ctx.storage.setAlarm(Date.now() + 60_000));
        return tell(host, { t: "guests", on: false });
      }
      if (typeof join !== "string" || !HASH.test(join) || typeof ttl !== "number" || typeof most !== "number") {
        return end(host, 1008, "bad control");
      }
      const until = Date.now() + Math.min(Math.max(ttl, 0) * 1000, DAY);
      this.ctx.storage.kv.put("guests", { join, until, most: Math.min(Math.max(most, 1), GUESTS) });
      this.ctx.waitUntil(this.ctx.storage.setAlarm(until));
      tell(host, { t: "guests", on: true });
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
    if (who.role !== "host") tell(this.host(), { t: "close", conn: who.conn });
    else if (!this.host()) for (const other of this.others()) tell(other, { t: "host", up: false });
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

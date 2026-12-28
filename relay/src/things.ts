// Things people made with nurb that tell a phone something, also when their computer is
// off. A board says a number and never a word: the phone has the sentences. There is one
// of these for each room, apart from it, because a room is deleted when its computer
// stays away and a freezer has to be watched all the same.
import { DurableObject } from "cloudflare:workers";
import { ROOM_THING_PUSHES, THING_EVERY, THING_IDLE, THING_QUIET, THING_SAYS, THING_WORDS, THINGS } from "./limits";
import type { Push, ThingAlert } from "./push";

export interface ThingEnv {
  THINGS_OF: DurableObjectNamespace<Things>;
  THING_TRIES: RateLimit;
  PUSH: DurableObjectNamespace<Push>;
  RELAY: string;
  /** The switch for all of this. Anything but "on" takes nothing new and sends nothing. */
  THINGS: string;
}

export const taken = (env: Pick<ThingEnv, "RELAY" | "THINGS">) => env.RELAY === "on" && env.THINGS === "on";

/** What the computer says about one thing it made. */
export interface Sender {
  thing: string;
  /** The hash of the key on the board. */
  key: string;
  /** Names one list of sentences, so a number is never read off another one. */
  list: string;
  says: number;
  most: number;
}

/** A phone's yes to one thing. */
export interface Follow {
  thing: string;
  list: string;
  token: string;
  env: ThingAlert["env"];
  /** The hash of the key that takes this yes back, which only the phone has. */
  stop: string;
}

interface Thing extends Sender {
  since: number;
  /** When it last said anything, or 0 before the first time. */
  heard: number;
  /** When its phones hear that it is silent. */
  due: number;
  /** They have. */
  quiet: boolean;
  day: number;
  sent: number;
  /** How often its phones heard of its silence, which sentences can't use up. */
  silences: number;
  said: Record<number, number>;
}

interface Waiting {
  id: number;
  thing: string;
  /** The sentences it was said from, which may have changed since. */
  list: string;
  stop: string;
  kind: ThingAlert["kind"];
  say?: number;
  until: number;
  next: number;
  tries: number;
}

interface All {
  things: Thing[];
  follows: (Omit<Follow, "list"> & { join: string })[];
  waiting: Waiting[];
  day: number;
  pushes: number;
  last: number;
}

const HEX64 = /^[0-9a-f]{64}$/;
const HEX32 = /^[0-9a-f]{32}$/;
const KEY = /^[A-Za-z0-9_-]{43}$/;
const TOKEN = /^[0-9a-f]{64,200}$/;
const HOUR = 36e5;
const DAY = 864e5;
const PHONES = 6;
/** Two words closer together than this are one, so a board in a hurry costs no writing. */
const SOON = 5 * 60_000;
const today = () => Math.floor(Date.now() / DAY);
const whole = (value: unknown, most: number) => (Number.isInteger(value) && (value as number) >= 1 && (value as number) <= most ? (value as number) : null);
const hash = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const no = (status: number, wait?: number) => new Response(null, { status, headers: wait ? { "Retry-After": String(wait) } : {} });

/** The things in a control message, or null when it is not a list this would keep. */
export function senders(said: unknown): Sender[] | null {
  if (!Array.isArray(said) || said.length > THINGS) return null;
  const list: Sender[] = [];
  for (const one of said as Record<string, unknown>[]) {
    const says = whole(one?.says, THING_SAYS);
    const most = whole(one?.most ?? THING_WORDS, THING_WORDS);
    if (!says || !most) return null;
    if (![one.thing, one.list].every((id) => typeof id === "string" && HEX32.test(id)) || typeof one.key !== "string" || !HEX64.test(one.key)) return null;
    list.push({ thing: one.thing as string, key: one.key, list: one.list as string, says, most });
  }
  // One key is one thing, or a word from a board could mean either.
  return new Set(list.map((one) => one.thing)).size === list.length && new Set(list.map((one) => one.key)).size === list.length ? list : null;
}

/** `/v1/thing`, where a board speaks, and `/v1/follow`, where a phone says yes and no. */
export async function thing(
  request: Request,
  env: ThingEnv,
  path: string,
  follow: (room: string, join: string, asked: Follow) => Promise<number>,
): Promise<Response> {
  // Counted before anything is read or looked up, and apart from the tries of the phones
  // and computers behind the same address.
  if (!(await env.THING_TRIES.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" })).success) return no(429, 60);
  const room = request.headers.get("X-Nurb-Room") ?? "";
  if (!HEX64.test(room)) return no(400);
  const key = request.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
  if (!KEY.test(key)) return no(401);
  const mine = env.THINGS_OF.getByName(room);

  // Taking a yes back works with the switch off too.
  if (path === "/v1/follow" && request.method === "DELETE") {
    await mine.unfollow(await hash(key));
    return no(204);
  }
  if (request.method !== (path === "/v1/follow" ? "PUT" : "POST")) return no(405);
  if (!taken(env)) return no(503, 3600);
  if (Number(request.headers.get("Content-Length") ?? Infinity) > 2_000) return no(413);
  const said = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!said || typeof said !== "object") return no(400);

  if (path === "/v1/thing") {
    const say = said.say === undefined ? 0 : whole(said.say, THING_SAYS);
    if (say === null) return no(400);
    const { status, wait, phones } = await mine.heard(await hash(key), say);
    return status === 200 ? Response.json({ every: THING_EVERY / 1000, phones }) : no(status, wait);
  }
  const { thing, list, token, env: app, stop } = said;
  if (![thing, list].every((id) => typeof id === "string" && HEX32.test(id))) return no(400);
  if (typeof token !== "string" || !TOKEN.test(token) || (app !== "production" && app !== "sandbox")) return no(400);
  if (typeof stop !== "string" || !KEY.test(stop)) return no(400);
  const asked = { thing: thing as string, list: list as string, token, env: app, stop: await hash(stop) } satisfies Follow;
  const status = await follow(room, await hash(key), asked);
  // A room is forgotten when its computer stays away. Its things are not, and a phone can still give them a new token.
  return no(status === 403 && (await mine.renew(asked)) ? 204 : status);
}

export class Things extends DurableObject<ThingEnv> {
  // One record, read when this wakes up. Nothing is written for a room that has no things,
  // so asking about rooms that don't exist leaves nothing behind.
  private all = this.ctx.storage.kv.get<All>("all") ?? { things: [], follows: [], waiting: [], day: 0, pushes: 0, last: 0 };
  private sending = new Set<number>();

  /** The computer's whole list, and the phones it has. What is no longer on either is gone. */
  async senders(list: Sender[], joins: string[]) {
    this.all.things = list.map((one) => {
      const known = this.all.things.find((other) => other.thing === one.thing);
      const fresh = { since: Date.now(), heard: 0, due: 0, quiet: false, day: 0, sent: 0, silences: 0, said: {} };
      return { ...(known ?? fresh), ...one, said: known?.list === one.list ? known.said : {} };
    });
    await this.phones(joins);
  }

  /** The phones the computer still has. */
  async phones(joins: string[]) {
    this.all.follows = this.all.follows.filter((one) => joins.includes(one.join));
    await this.save();
  }

  /** A phone says yes to a thing it has seen the sentences of, or has a new token. */
  async follow(join: string, asked: Follow): Promise<number> {
    const thing = this.all.things.find((one) => one.thing === asked.thing);
    if (!thing) return 404;
    if (thing.list !== asked.list) return 409;
    const { list: _, ...yes } = asked;
    // The key that ends a yes belongs to one. A phone that asks again replaces its own.
    if (this.all.follows.some((one) => one.stop === yes.stop && (one.join !== join || one.thing !== yes.thing))) return 400;
    const others = this.all.follows.filter((one) => one.thing !== yes.thing || one.join !== join);
    if (others.filter((one) => one.thing === yes.thing).length >= PHONES) return 429;
    this.all.follows = [...others, { ...yes, join }];
    await this.save();
    return 204;
  }

  /** A new token for a yes that is already here. The key that ends it proves whose it is. */
  async renew(asked: Follow): Promise<boolean> {
    const mine = this.all.follows.find((one) => one.stop === asked.stop && one.thing === asked.thing);
    if (!mine) return false;
    Object.assign(mine, { token: asked.token, env: asked.env });
    await this.save();
    return true;
  }

  async unfollow(stop: string) {
    if (!this.all.follows.some((one) => one.stop === stop)) return;
    this.all.follows = this.all.follows.filter((one) => one.stop !== stop);
    await this.save();
  }

  /** A board says it is there, or with a number one of its sentences. */
  async heard(key: string, say: number): Promise<{ status: number; wait?: number; phones?: number }> {
    const thing = this.all.things.find((one) => one.key === key);
    if (!thing) return { status: 401 };
    const now = Date.now();
    const back = thing.quiet;
    const news = back || now - thing.heard >= SOON;
    if (news) Object.assign(thing, { heard: now, due: now + THING_QUIET });
    if (back) {
      thing.quiet = false;
      // Whoever has not been told yet that it was silent needs neither message.
      const silent = this.all.waiting.filter((one) => one.thing === thing.thing && one.kind === "thing_quiet");
      this.all.waiting = this.all.waiting.filter((one) => !silent.includes(one));
      this.tell(thing, "thing_back", DAY, undefined, silent.filter((one) => !this.sending.has(one.id)).map((one) => one.stop));
    }
    const answer = say ? this.say(thing, say) : { status: 200, phones: this.following(thing).length };
    if (news || (say && answer.status === 200)) await this.save();
    this.ctx.waitUntil(this.send());
    return answer;
  }

  private say(thing: Thing, say: number) {
    if (say > thing.says) return { status: 400 };
    const now = Date.now();
    const phones = this.following(thing).length;
    if (!phones) return { status: 200, phones };
    const again = (thing.said[say] ?? 0) + HOUR - now;
    if (again > 0) return { status: 429, wait: Math.ceil(again / 1000) };
    this.count(thing);
    const tomorrow = Math.ceil(((today() + 1) * DAY - now) / 1000);
    if (thing.sent >= thing.most || this.all.pushes + phones > ROOM_THING_PUSHES) return { status: 429, wait: tomorrow };
    thing.sent++;
    this.all.pushes += phones;
    thing.said[say] = now;
    // A warning about a warm freezer is no use tomorrow.
    this.tell(thing, "thing_says", HOUR, say);
    return { status: 200, phones };
  }

  private following = (thing: Thing) => this.all.follows.filter((one) => one.thing === thing.thing);

  /** Starts the day's counts again when it is another day. */
  private count(thing: Thing) {
    const day = today();
    if (thing.day !== day) Object.assign(thing, { day, sent: 0, silences: 0 });
    if (this.all.day !== day) Object.assign(this.all, { day, pushes: 0 });
  }

  /** Puts an alert in line for each phone. It is on disk before anybody is asked to take it. */
  private tell(thing: Thing, kind: Waiting["kind"], lasts: number, say?: number, except: string[] = []) {
    const now = Date.now();
    for (const { stop } of this.following(thing)) {
      if (!except.includes(stop)) this.all.waiting.push({ id: ++this.all.last, thing: thing.thing, list: thing.list, stop, kind, say, until: now + lasts, next: now, tries: 0 });
    }
  }

  private async send() {
    const now = Date.now();
    const due = this.all.waiting.filter((one) => one.next <= now && !this.sending.has(one.id));
    if (!due.length) return;
    await Promise.all(
      due.map(async (one) => {
        const to = this.all.follows.find((phone) => phone.stop === one.stop);
        let status = 0;
        if (to && one.until > now && taken(this.env)) {
          this.sending.add(one.id);
          const asked = { token: to.token, env: to.env, kind: one.kind, thing: one.thing, list: one.list, say: one.say, until: one.until };
          status = await this.env.PUSH.getByName("apns").thing(asked).catch(() => 502);
          this.sending.delete(one.id);
          // This phone's address is no use any more, unless it gave a new one meanwhile.
          if (status === 410) this.all.follows = this.all.follows.filter((phone) => phone.stop !== one.stop || phone.token !== to.token);
        }
        // Somebody else's bad moment. It waits longer each time, until it is too late to matter.
        if (status === 403 || status === 429 || (status >= 500 && status !== 501)) one.next = Date.now() + Math.min(60_000 * 2 ** one.tries++, 15 * 60_000);
        else this.all.waiting = this.all.waiting.filter((other) => other !== one);
      }),
    );
    await this.save();
  }

  async alarm() {
    const now = Date.now();
    for (const thing of this.all.things) {
      if (!thing.heard || thing.quiet || now < thing.due) continue;
      this.count(thing);
      // Nobody could be heard while this was off, so that silence is not the thing's. And
      // one that comes and goes all day is told of twice, and again tomorrow.
      if (!taken(this.env) || thing.silences >= 2) {
        thing.due = taken(this.env) ? (today() + 1) * DAY : now + THING_QUIET;
        continue;
      }
      thing.silences++;
      thing.quiet = true;
      this.tell(thing, "thing_quiet", DAY);
    }
    // Nothing for half a year: it is in a drawer, and a phone's address has no business here.
    this.all.things = this.all.things.filter((thing) => now < (thing.heard || thing.since) + THING_IDLE);
    await this.save();
    await this.send();
  }

  /** Writes everything down and makes sure this wakes up for whatever comes next. */
  private async save() {
    const { all } = this;
    all.follows = all.follows.filter((one) => all.things.some((thing) => thing.thing === one.thing));
    all.waiting = all.waiting.filter((one) => all.follows.some((phone) => phone.stop === one.stop));
    if (!all.things.length) {
      await this.ctx.storage.deleteAlarm();
      return this.ctx.storage.deleteAll();
    }
    this.ctx.storage.kv.put("all", all);
    const now = Date.now();
    const times = all.things.map((thing) => {
      const idle = (thing.heard || thing.since) + THING_IDLE;
      return !thing.heard || thing.quiet ? idle : Math.min(thing.due, idle);
    });
    // A minute at least, in case this ends before an alert that is on its way is off the list.
    const next = Math.min(...times, ...all.waiting.map((one) => Math.max(one.next, now + 60_000)));
    // An alarm that comes too early only looks and sets the next one, which costs less than moving it every hour.
    const set = await this.ctx.storage.getAlarm();
    if (set === null || set > next) await this.ctx.storage.setAlarm(next);
  }
}

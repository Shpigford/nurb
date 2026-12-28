// Things people made with nurb that tell a phone something, also when their computer is
// off. A board says a number and never a word: the phone has the sentences. There is one
// of these for each room, apart from it, because a room is deleted when its computer
// stays away and a freezer has to be watched all the same.
import { DurableObject } from "cloudflare:workers";
import type { Room } from "./index";
import { ROOM_QUIET_PUSHES, ROOM_TESTS, ROOM_THING_PUSHES, THING_EVERY, THING_IDLE, THING_LATELY, THING_QUIET, THING_SAYS, THING_WORDS, THINGS } from "./limits";
import { reaches, type Push, type PushEnv, type ThingAlert } from "./push";

export interface ThingEnv extends PushEnv {
  ROOM: DurableObjectNamespace<Room>;
  THINGS_OF: DurableObjectNamespace<Things>;
  THING_TRIES: RateLimit;
  PUSH: DurableObjectNamespace<Push>;
  RELAY: string;
  /** The switch for all of this: "off", or the moment it went on. Off takes nothing new and sends nothing. */
  THINGS: string;
}

type Switches = Pick<ThingEnv, "RELAY" | "THINGS">;
export const taken = (env: Switches) => env.RELAY === "on" && Date.parse(env.THINGS) <= Date.now();
/** Nobody could be heard before it went on, so silence counts from there at the earliest. */
const dueOf = (env: Switches, thing: Thing) => Math.max(thing.due, (Date.parse(env.THINGS) || 0) + THING_QUIET);

/** What the computer says about one thing it made. */
export interface Sender {
  thing: string;
  /** The hash of the key on the board. */
  key: string;
  /** Names the list of sentences a phone is asked about. */
  list: string;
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
  /** When it counts as silent. */
  due: number;
  quiet: boolean;
  day: number;
  sent: number;
  /** How often it fell silent today, which sentences can't use up. */
  silences: number;
  /** When each sentence last went out, by list and number. */
  said: Record<string, number>;
}

interface Yes extends Omit<Follow, "list"> {
  join: string;
  /** What this phone last heard about the thing, or "unsure" when Apple never said whether it did. A phone is told until this is what is true, so no silence gets lost on the way. */
  knows: "there" | "silent" | "unsure";
  next: number;
  tries: number;
}

/** A sentence on its way to one phone. */
interface Waiting {
  id: number;
  thing: string;
  join: string;
  list: string;
  say: number;
  at: number;
  until: number;
  next: number;
  tries: number;
}

interface All {
  things: Thing[];
  follows: Yes[];
  waiting: Waiting[];
  day: number;
  pushes: number;
  silences: number;
  tests: number;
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
    const most = whole(one?.most ?? THING_WORDS, THING_WORDS);
    if (!one || !most) return null;
    if (![one.thing, one.list].every((id) => typeof id === "string" && HEX32.test(id)) || typeof one.key !== "string" || !HEX64.test(one.key)) return null;
    list.push({ thing: one.thing as string, key: one.key, list: one.list as string, most });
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
    // The board names the list its number is from. After a change the computer, the board
    // and the phone get the new one at different moments.
    if (say === null || (say && !(typeof said.list === "string" && HEX32.test(said.list)))) return no(400);
    const { status, wait, phones } = await mine.heard(await hash(key), say, String(said.list));
    return status === 200 ? Response.json({ every: THING_EVERY / 1000, phones }) : no(status, wait);
  }
  const { thing, list, token, env: app, stop } = said;
  if (![thing, list].every((id) => typeof id === "string" && HEX32.test(id))) return no(400);
  if (typeof token !== "string" || !TOKEN.test(token) || (app !== "production" && app !== "sandbox")) return no(400);
  if (typeof stop !== "string" || !KEY.test(stop)) return no(400);
  if (!reaches(env).includes(app)) return no(501);
  const asked = { thing: thing as string, list: list as string, token, env: app, stop: await hash(stop) } satisfies Follow;
  const status = await follow(room, await hash(key), asked);
  // A room is forgotten when its computer stays away. Its things are not, and a phone can still give them a new token.
  return no((status === 403 || status === 404) && (await mine.renew(asked)) ? 204 : status);
}

/** Longer each time, up to an hour. */
const pause = (tries: number) => Date.now() + Math.min(60_000 * 2 ** tries, HOUR);
const tomorrow = () => (today() + 1) * DAY;

export class Things extends DurableObject<ThingEnv> {
  // One record, read when this wakes up. Nothing is written for a room that has no things,
  // so asking about rooms that don't exist leaves nothing behind.
  private all = this.ctx.storage.kv.get<All>("all") ?? { things: [], follows: [], waiting: [], day: 0, pushes: 0, silences: 0, tests: 0, last: 0 };
  /** What is with Apple now. One word about silence at a time, so two never pass each other. */
  private sending = new Set<Yes | Waiting>();

  /** The computer's whole list, and the phones it has. What is no longer on either is gone. While this is off, things only go. */
  async senders(room: string, list: Sender[], joins: string[]) {
    if (list.length && this.ctx.storage.kv.get("room") === undefined && taken(this.env)) this.ctx.storage.kv.put("room", room);
    this.all.things = list.flatMap((one) => {
      const known = this.all.things.find((other) => other.thing === one.thing);
      if (known) return [Object.assign(known, one)];
      return taken(this.env) ? [{ since: Date.now(), heard: 0, due: 0, quiet: false, day: 0, sent: 0, silences: 0, said: {}, ...one }] : [];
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
    const mine = this.all.follows.find((one) => one.thing === yes.thing && one.join === join);
    // The key that ends a yes belongs to one.
    if (this.all.follows.some((one) => one !== mine && one.stop === yes.stop)) return 400;
    if (mine) Object.assign(mine, yes, { next: 0, tries: 0 });
    else if (this.following(thing).length >= PHONES) return 429;
    // A phone that says yes to a thing that is silent already hears so at once.
    else this.all.follows.push({ ...yes, join, knows: "there", next: 0, tries: 0 });
    await this.save();
    this.ctx.waitUntil(this.send());
    return 204;
  }

  /** A new token for a yes that is already here. The key that ends it proves whose it is. */
  async renew(asked: Follow): Promise<boolean> {
    const mine = this.all.follows.find((one) => one.stop === asked.stop && one.thing === asked.thing);
    if (!mine) return false;
    Object.assign(mine, { token: asked.token, env: asked.env, next: 0, tries: 0 });
    await this.save();
    this.ctx.waitUntil(this.send());
    return true;
  }

  async unfollow(stop: string) {
    if (!this.all.follows.some((one) => one.stop === stop)) return;
    this.all.follows = this.all.follows.filter((one) => one.stop !== stop);
    await this.save();
  }

  /** A board says it is there, or with a number one of its sentences. */
  async heard(key: string, say: number, list: string): Promise<{ status: number; wait?: number; phones?: number }> {
    const thing = this.all.things.find((one) => one.key === key);
    if (!thing) return { status: 401 };
    const now = Date.now();
    const news = thing.quiet || now - thing.heard >= SOON;
    if (news) Object.assign(thing, { heard: now, due: now + THING_QUIET, quiet: false });
    const answer = say ? this.say(thing, say, list) : { status: 200, phones: this.following(thing).length };
    if (news || (say && answer.status === 200)) {
      await this.save();
      this.ctx.waitUntil(this.send());
    }
    return answer;
  }

  private say(thing: Thing, say: number, list: string) {
    const now = Date.now();
    const to = this.following(thing);
    if (!to.length) return { status: 200, phones: 0 };
    thing.said = Object.fromEntries(Object.entries(thing.said).filter(([, at]) => at + HOUR > now));
    const again = (thing.said[`${list}-${say}`] ?? 0) + HOUR - now;
    if (again > 0) return { status: 429, wait: Math.ceil(again / 1000) };
    this.count(thing);
    if (thing.sent >= thing.most || this.all.pushes + to.length > ROOM_THING_PUSHES) return { status: 429, wait: Math.ceil((tomorrow() - now) / 1000) };
    thing.sent++;
    this.all.pushes += to.length;
    thing.said[`${list}-${say}`] = now;
    // On disk before Apple is asked. A warning about a warm freezer is no use tomorrow.
    for (const { join } of to) this.all.waiting.push({ id: ++this.all.last, thing: thing.thing, join, list, say, at: now, until: now + HOUR, next: 0, tries: 0 });
    return { status: 200, phones: to.length };
  }

  /** The computer asks for a test, which comes off no other count. Apple's answer is the answer, and it is not tried again. */
  async sendTest(id: string): Promise<{ status: number; phones: number }> {
    const thing = this.all.things.find((one) => one.thing === id);
    if (!thing) return { status: 404, phones: 0 };
    const now = Date.now();
    if (now - thing.heard > THING_LATELY) return { status: 409, phones: 0 };
    this.count();
    if (this.all.tests >= ROOM_TESTS) return { status: 429, phones: 0 };
    this.all.tests++;
    const to = this.following(thing);
    const answers = await Promise.all(to.map((one) => this.ask({ ...one }, one, { kind: "thing_test", at: now, until: now + THING_LATELY })));
    await this.save();
    const phones = answers.filter((status) => status === 200).length;
    return { status: phones || !to.length ? 200 : 502, phones };
  }

  private following = (thing: Thing) => this.all.follows.filter((one) => one.thing === thing.thing);

  /** What is true of a thing now, when that isn't what this phone knows. */
  private untold(one: Yes) {
    const truth = this.all.things.find((thing) => thing.thing === one.thing)?.quiet ? "silent" : "there";
    return one.knows === truth ? null : truth;
  }

  /** Starts the day's counts again when it is another day. */
  private count(thing?: Thing) {
    const day = today();
    if (thing && thing.day !== day) Object.assign(thing, { day, sent: 0, silences: 0 });
    if (this.all.day !== day) Object.assign(this.all, { day, pushes: 0, silences: 0, tests: 0 });
  }

  /** Tells the phones whatever is due. Each answer is written down, and what didn't get through is tried again. */
  private async send() {
    const now = Date.now();
    const due = (one: Yes | Waiting) => one.next <= now && !this.sending.has(one);
    if (![...this.all.follows.filter(this.untold, this), ...this.all.waiting].some(due) || !taken(this.env)) return;
    await this.removed();
    const all = [...this.all.follows.filter((one) => due(one) && this.untold(one)).map((one) => this.silence(one)), ...this.all.waiting.filter(due).map((one) => this.sentence(one))];
    await Promise.all(all);
    await this.save();
    // What became true while Apple was answering.
    if (this.all.follows.some((one) => this.untold(one) && one.next <= now && !this.sending.has(one))) await this.send();
  }

  /** The room says at once when a phone is taken off. This is for the time that word got lost. */
  private async removed() {
    const room = this.ctx.storage.kv.get<string>("room");
    const joins = room && (await this.env.ROOM.getByName(room).phones().catch(() => null));
    if (joins) this.all.follows = this.all.follows.filter((one) => joins.includes(one.join));
  }

  private async silence(one: Yes) {
    const truth = this.untold(one);
    this.count();
    if (!truth || this.sending.has(one)) return;
    if (this.all.silences >= ROOM_QUIET_PUSHES) return void (one.next = tomorrow());
    this.all.silences++;
    const at = this.all.things.find((thing) => thing.thing === one.thing)!.heard;
    const status = await this.ask(one, one, { kind: truth === "silent" ? "thing_quiet" : "thing_back", at, until: Date.now() + DAY });
    one.knows = status === 200 ? truth : "unsure";
    if (status === 200) Object.assign(one, { next: 0, tries: 0 });
    else if (status) one.next = pause(one.tries++);
  }

  private async sentence(one: Waiting) {
    const to = this.all.follows.find((phone) => phone.join === one.join && phone.thing === one.thing);
    if (this.sending.has(one)) return;
    let status = 200;
    if (to && one.until > Date.now()) status = await this.ask(one, to, { kind: "thing_says", list: one.list, say: one.say, at: one.at, until: one.until });
    if (status === 403 || status === 429 || status >= 500) one.next = pause(one.tries++);
    else if (status) this.all.waiting = this.all.waiting.filter((other) => other !== one);
  }

  /** Apple's answer for one phone, or 0 when it already has a new token and should be asked with that. */
  private async ask(what: Yes | Waiting, to: Yes, said: Omit<ThingAlert, "token" | "env" | "thing">): Promise<number> {
    const { token, env, thing } = to;
    this.sending.add(what);
    const status = await this.env.PUSH.getByName("apns").thing({ ...said, token, env, thing }).catch(() => 502);
    this.sending.delete(what);
    if (status !== 410) return status;
    if (to.token !== token) return 0;
    this.all.follows = this.all.follows.filter((one) => one !== to);
    return status;
  }

  async alarm() {
    const now = Date.now();
    const on = taken(this.env);
    for (const thing of this.all.things) {
      if (!thing.heard || thing.quiet || now < dueOf(this.env, thing)) continue;
      this.count(thing);
      // One that comes and goes all day is told of twice, and again tomorrow.
      if (!on || thing.silences >= 2) {
        thing.due = on ? tomorrow() : now + THING_QUIET;
        continue;
      }
      thing.silences++;
      thing.quiet = true;
    }
    // Nothing for half a year: it is in a drawer, and a phone's address has no business here.
    this.all.things = this.all.things.filter((thing) => now < (thing.heard || thing.since) + THING_IDLE);
    this.all.waiting = this.all.waiting.filter((one) => one.until > now);
    await this.removed();
    await this.save();
    await this.send();
  }

  /** Writes everything down and makes sure this wakes up for whatever comes next. */
  private async save() {
    const { all } = this;
    all.follows = all.follows.filter((one) => all.things.some((thing) => thing.thing === one.thing));
    all.waiting = all.waiting.filter((one) => all.follows.some((phone) => phone.join === one.join && phone.thing === one.thing));
    if (!all.things.length) {
      await this.ctx.storage.deleteAlarm();
      return this.ctx.storage.deleteAll();
    }
    this.ctx.storage.kv.put("all", all);
    const now = Date.now();
    const times = all.things.map((thing) => {
      const idle = (thing.heard || thing.since) + THING_IDLE;
      return !thing.heard || thing.quiet ? idle : Math.min(dueOf(this.env, thing), idle);
    });
    // A minute at least, in case this ends before an alert that is on its way is off the list.
    const soon = now + (taken(this.env) ? 60_000 : HOUR);
    const alerts = [...all.waiting, ...all.follows.filter((one) => this.untold(one))].map((one) => Math.max(one.next, soon));
    const next = Math.min(...times, ...alerts);
    // An alarm that comes too early only looks and sets the next one, which costs less than moving it every hour.
    const set = await this.ctx.storage.getAlarm();
    if (set === null || set > next) await this.ctx.storage.setAlarm(next);
  }
}

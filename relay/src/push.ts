// The alert that says a part is ready. Apple takes a new signature only every 20 minutes
// for a whole team, so one object signs for every room. It keeps that signature and a
// count for the day, and no phone's token.
import { DurableObject } from "cloudflare:workers";
import { DAY_PUSHES, DAY_QUIET_PUSHES, DAY_TESTS, DAY_THING_PUSHES, THING_QUIET } from "./limits";

export interface PushEnv {
  /** The app's bundle id, which Apple calls the topic. */
  APNS_TOPIC: string;
  APNS_TEAM?: string;
  /** For the App Store and TestFlight. */
  APNS_KEY?: string;
  APNS_KEY_ID?: string;
  /** For builds run from Xcode. Apple's keys are for one or the other. */
  APNS_SANDBOX_KEY?: string;
  APNS_SANDBOX_KEY_ID?: string;
  /** Stands in for Apple on a computer with no keys. Never set where this is deployed. */
  APNS_URL?: string;
}

// Every word a person reads. The computer only says which, so nothing about a part is in
// the relay's hands or in Apple's.
const WORDS = {
  print_finished: ["Your print finished", "Open nurb to see your printers."],
  print_stopped: ["Your print stopped", "Check your printer before trying again."],
  ready: ["Your part is ready", "Open nurb to look at it."],
  question: ["Your part needs an answer from you", "Open nurb to answer, and it goes on."],
  reply: ["There is a reply for you", "Open nurb to read it."],
  failed: ["Your part is not finished", "Something stopped it. Open nurb to see what."],
};

export interface Alert {
  token: string;
  env: "production" | "sandbox";
  kind: keyof typeof WORDS;
  ref: string;
}

/** What a phone gets if it can't put its own sentence there. True, and nothing about the thing. */
const HOURS = THING_QUIET / 36e5;
const THING_WORDS = {
  thing_says: ["Something you made has news", "Open nurb to see what."],
  thing_quiet: ["Something you made is silent", `It hasn't been heard from for ${HOURS} hours or more.`],
  thing_back: ["Something you made is back", "It can be heard from again."],
  thing_test: ["A test from something you made", "It can reach this phone."],
};

export interface ThingAlert {
  token: string;
  env: Alert["env"];
  kind: keyof typeof THING_WORDS;
  thing: string;
  list?: string;
  say?: number;
  /** When it happened: what was said, or for silence the last time anything was. */
  at: number;
  /** When it is too late to be of use. */
  until: number;
}

/** The alert in a control message, or null when it is not one this would send. */
export function alert(said: Record<string, unknown>): Alert | null {
  const { token, env, kind, ref } = said;
  if (typeof token !== "string" || !/^[0-9a-f]{64,200}$/.test(token)) return null;
  if (typeof ref !== "string" || !/^[0-9a-f]{32}$/.test(ref)) return null;
  if ((env !== "production" && env !== "sandbox") || typeof kind !== "string" || !Object.hasOwn(WORDS, kind)) return null;
  return { token, env, kind: kind as Alert["kind"], ref };
}

const keyOf = (env: PushEnv, which: Alert["env"]) =>
  which === "production" ? ([env.APNS_KEY, env.APNS_KEY_ID] as const) : ([env.APNS_SANDBOX_KEY, env.APNS_SANDBOX_KEY_ID] as const);

/** The kinds of app this relay can alert, so a phone offers only what will come. */
export const reaches = (env: PushEnv) =>
  (["production", "sandbox"] as const).filter((which) => env.APNS_TEAM && keyOf(env, which).every(Boolean));

const SIGNED_FOR = 45 * 60_000;
const DAY = 864e5;

const b64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const json = (value: object) => b64(new TextEncoder().encode(JSON.stringify(value)));

export class Push extends DurableObject<PushEnv> {
  /** Shared by everyone who asks while it is being made. */
  private signing = new Map<string, Promise<string>>();

  /** Apple's answer, where 410 means that token is no use any more. */
  async send({ token, env, kind, ref }: Alert): Promise<number> {
    const [title, body] = WORDS[kind];
    // A later word about the same part takes the place of the one before it.
    return this.deliver("sent", DAY_PUSHES, token, env, ref, Date.now() + DAY, {
      aps: { alert: { title, body }, sound: "default" },
      ref,
      kind: kind.startsWith("print_") ? kind : undefined,
    });
  }

  /** The same for something somebody made. The phone finds its own sentence by the numbers, which Apple allows it to when `mutable-content` is there. */
  async thing({ token, env, kind, thing, list, say, at, until }: ThingAlert): Promise<number> {
    const [title, body] = THING_WORDS[kind];
    const counts = { thing_says: ["things", DAY_THING_PUSHES], thing_test: ["tests", DAY_TESTS] } as const;
    const [count, most] = kind === "thing_says" || kind === "thing_test" ? counts[kind] : (["quiet", DAY_QUIET_PUSHES] as const);
    return this.deliver(count, most, token, env, `${thing}-${kind === "thing_test" ? "test" : (say ?? 0)}`, until, {
      aps: { alert: { title, body }, sound: "default", "mutable-content": 1 },
      kind,
      thing,
      list,
      say,
      at: Math.floor(at / 1000),
    });
  }

  private async deliver(counted: string, most: number, token: string, env: Alert["env"], id: string, until: number, said: object): Promise<number> {
    if (!reaches(this.env).includes(env)) return 501;
    const day = Math.floor(Date.now() / DAY);
    const sent = this.ctx.storage.kv.get<{ day: number; count: number }>(counted);
    const count = sent?.day === day ? sent.count : 0;
    if (count >= most) return 429;
    this.ctx.storage.kv.put(counted, { day, count: count + 1 });

    let status = await this.ask(token, env, id, until, said);
    // Apple had a bad moment, or the signature ran out. One more try, with a new one.
    if (status === 403 || status >= 500) status = await this.ask(token, env, id, until, said);
    return status;
  }

  private async ask(token: string, env: Alert["env"], id: string, until: number, payload: object): Promise<number> {
    const host = this.env.APNS_URL ?? `https://api.${env === "sandbox" ? "sandbox." : ""}push.apple.com`;
    try {
      const answer = await fetch(`${host}/3/device/${token}`, {
        method: "POST",
        headers: {
          authorization: `bearer ${await this.signature(env)}`,
          "apns-topic": this.env.APNS_TOPIC,
          "apns-push-type": "alert",
          "apns-priority": "10",
          "apns-expiration": String(Math.floor(until / 1000)),
          "apns-collapse-id": id,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
      const said = await answer.text();
      if (answer.ok) return 200;
      const reason = said.match(/"reason":"(\w+)"/)?.[1] ?? "";
      console.error("apns", env, answer.status, reason);
      if (answer.status === 403) this.ctx.storage.kv.delete(env);
      return ["BadDeviceToken", "DeviceTokenNotForTopic", "Unregistered"].includes(reason) ? 410 : answer.status;
    } catch (error) {
      console.error("apns", env, error instanceof Error ? error.name : "failed");
      return 502;
    }
  }

  private signature(env: Alert["env"]) {
    const kept = this.ctx.storage.kv.get<{ jwt: string; at: number }>(env);
    if (kept && Date.now() - kept.at < SIGNED_FOR) return Promise.resolve(kept.jwt);
    const already = this.signing.get(env);
    if (already) return already;
    const made = this.sign(env).finally(() => this.signing.delete(env));
    this.signing.set(env, made);
    return made;
  }

  private async sign(env: Alert["env"]) {
    const [pem, kid] = keyOf(this.env, env);
    const der = Uint8Array.from(atob(pem!.replace(/-----[^-]+-----|\\n|\s/g, "")), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const at = Date.now();
    const said = `${json({ alg: "ES256", kid })}.${json({ iss: this.env.APNS_TEAM, iat: Math.floor(at / 1000) })}`;
    const signed = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(said));
    const jwt = `${said}.${b64(new Uint8Array(signed))}`;
    this.ctx.storage.kv.put(env, { jwt, at });
    return jwt;
  }
}

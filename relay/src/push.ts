// The alert that says a part is ready. Apple takes a new signature only every 20 minutes
// for a whole team, so one object signs for every room. It keeps that signature, the pass
// Google gives for an hour, and a count for the day, and no phone's token.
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
  /** Google's key file for Android, whole. A secret, and without it nothing says a word about Android. */
  FCM_KEY?: string;
  /** Stands in for Google in the same way. */
  FCM_URL?: string;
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

/** Apple's two servers, and Google's for Android. */
export type App = "production" | "sandbox" | "android";

export interface Alert {
  token: string;
  env: App;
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
  env: App;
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
  if (!addressed(token, env)) return null;
  if (typeof ref !== "string" || !/^[0-9a-f]{32}$/.test(ref)) return null;
  if (typeof kind !== "string" || !Object.hasOwn(WORDS, kind)) return null;
  return { token: token as string, env: env as App, kind: kind as Alert["kind"], ref };
}

/** Whether this is an address Apple or Google could have given an app. Google's id of an installed app has 22 characters. */
export function addressed(token: unknown, env: unknown) {
  if (typeof token !== "string") return false;
  return env === "android" ? /^[A-Za-z0-9_:-]{16,1024}$/.test(token) : (env === "production" || env === "sandbox") && /^[0-9a-f]{64,200}$/.test(token);
}

const keyOf = (env: PushEnv, which: App) =>
  which === "production" ? ([env.APNS_KEY, env.APNS_KEY_ID] as const) : ([env.APNS_SANDBOX_KEY, env.APNS_SANDBOX_KEY_ID] as const);

/** The kinds of Apple's apps this relay can alert, so a phone offers only what will come. */
export const reaches = (env: PushEnv) =>
  (["production", "sandbox"] as const).filter((which) => env.APNS_TEAM && keyOf(env, which).every(Boolean));

export const reachable = (env: PushEnv, app: App) => (app === "android" ? !!env.FCM_KEY : reaches(env).includes(app));

const SIGNED_FOR = 45 * 60_000;
const DAY = 864e5;

const b64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const opened = (pem: string) => Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\\n|\s/g, "")), (c) => c.charCodeAt(0));
const json = (value: object) => b64(new TextEncoder().encode(JSON.stringify(value)));

export class Push extends DurableObject<PushEnv> {
  /** Shared by everyone who asks while it is being made. */
  private signing = new Map<string, Promise<string>>();

  /** Apple's answer, where 410 means that token is no use any more. */
  async send({ token, env, kind, ref }: Alert): Promise<number> {
    const [title, body] = WORDS[kind];
    // A later word about the same part takes the place of the one before it.
    const apple = { aps: { alert: { title, body }, sound: "default" }, ref, kind: kind.startsWith("print_") ? kind : undefined };
    return this.deliver("sent", DAY_PUSHES, token, env, ref, Date.now() + DAY, env === "android" ? { kind, ref } : apple);
  }

  /** The same for something somebody made. The phone finds its own sentence by the numbers, which Apple allows it to when `mutable-content` is there. */
  async thing({ token, env, kind, thing, list, say, at, until }: ThingAlert): Promise<number> {
    const [title, body] = THING_WORDS[kind];
    const counts = { thing_says: ["things", DAY_THING_PUSHES], thing_test: ["tests", DAY_TESTS] } as const;
    const [count, most] = kind === "thing_says" || kind === "thing_test" ? counts[kind] : (["quiet", DAY_QUIET_PUSHES] as const);
    const said = { kind, thing, list, say, at: Math.floor(at / 1000) };
    const apple = { aps: { alert: { title, body }, sound: "default", "mutable-content": 1 }, ...said };
    return this.deliver(count, most, token, env, `${thing}-${kind === "thing_test" ? "test" : (say ?? 0)}`, until, env === "android" ? said : apple);
  }

  private async deliver(counted: string, most: number, token: string, env: App, id: string, until: number, said: object): Promise<number> {
    if (!reachable(this.env, env)) return 501;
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

  private async ask(token: string, env: App, id: string, until: number, payload: object): Promise<number> {
    if (env === "android") return this.askGoogle(token, until, payload);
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

  /** Android's app writes its own words, so all it gets is data. Answers in Apple's numbers. */
  private async askGoogle(fid: string, until: number, payload: object): Promise<number> {
    try {
      const { project_id: project } = JSON.parse(this.env.FCM_KEY!) as { project_id: string };
      const data = Object.fromEntries(Object.entries(payload).flatMap(([name, value]) => (value === undefined ? [] : [[name, String(value)]])));
      const answer = await fetch(`${this.env.FCM_URL ?? "https://fcm.googleapis.com"}/v1/projects/${project}/messages:send`, {
        method: "POST",
        headers: { authorization: `Bearer ${await this.pass()}`, "content-type": "application/json" },
        body: JSON.stringify({ message: { fid, data, android: { priority: "HIGH", ttl: `${Math.max(0, Math.floor((until - Date.now()) / 1000))}s` } } }),
        signal: AbortSignal.timeout(10_000),
      });
      const said = await answer.text();
      if (answer.ok) return 200;
      const reason = said.match(/"errorCode":\s*"(\w+)"/)?.[1] ?? "";
      console.error("fcm", answer.status, reason);
      if (answer.status === 401) {
        this.ctx.storage.kv.delete("google");
        return 403;
      }
      return ["UNREGISTERED", "SENDER_ID_MISMATCH"].includes(reason) ? 410 : answer.status;
    } catch (error) {
      console.error("fcm", error instanceof Error ? error.name : "failed");
      return 502;
    }
  }

  /** Google's pass for an hour, for this key and for sending messages alone. */
  private pass() {
    const kept = this.ctx.storage.kv.get<{ pass: string; until: number }>("google");
    if (kept && kept.until > Date.now()) return Promise.resolve(kept.pass);
    return this.once("google", async () => {
      const { client_email: iss, private_key: pem, private_key_id: kid } = JSON.parse(this.env.FCM_KEY!) as Record<string, string>;
      const aud = "https://oauth2.googleapis.com/token";
      const key = await crypto.subtle.importKey("pkcs8", opened(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
      const iat = Math.floor(Date.now() / 1000);
      const said = `${json({ alg: "RS256", typ: "JWT", kid })}.${json({ iss, scope: "https://www.googleapis.com/auth/firebase.messaging", aud, iat, exp: iat + 3600 })}`;
      const signed = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(said));
      const answer = await fetch(this.env.FCM_URL ? `${this.env.FCM_URL}/token` : aud, {
        method: "POST",
        body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${said}.${b64(new Uint8Array(signed))}` }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!answer.ok) throw new Error("no pass");
      const { access_token: pass, expires_in: lasts } = (await answer.json()) as { access_token: string; expires_in: number };
      this.ctx.storage.kv.put("google", { pass, until: Date.now() + (lasts - 300) * 1000 });
      return pass;
    });
  }

  private once(name: string, make: () => Promise<string>) {
    const already = this.signing.get(name);
    if (already) return already;
    const made = make().finally(() => this.signing.delete(name));
    this.signing.set(name, made);
    return made;
  }

  private signature(env: App) {
    const kept = this.ctx.storage.kv.get<{ jwt: string; at: number }>(env);
    if (kept && Date.now() - kept.at < SIGNED_FOR) return Promise.resolve(kept.jwt);
    return this.once(env, () => this.sign(env));
  }

  private async sign(env: App) {
    const [pem, kid] = keyOf(this.env, env);
    const key = await crypto.subtle.importKey("pkcs8", opened(pem!), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const at = Date.now();
    const said = `${json({ alg: "ES256", kid })}.${json({ iss: this.env.APNS_TEAM, iat: Math.floor(at / 1000) })}`;
    const signed = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(said));
    const jwt = `${said}.${b64(new Uint8Array(signed))}`;
    this.ctx.storage.kv.put(env, { jwt, at });
    return jwt;
  }
}

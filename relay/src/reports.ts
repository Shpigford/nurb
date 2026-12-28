// Reports about something the AI said, which somebody chose to send. This is the one
// thing here that isn't encrypted for the computer, because a person at nurb has to read
// it. A report is the reply and the reason, the day it came, and nothing about who sent
// it. Each is gone after 30 days.
import { DurableObject } from "cloudflare:workers";
import { DAY_REPORTS, LIST_REPORTS, REPORT_DAYS } from "./limits";

export interface ReportEnv {
  REPORTS: DurableObjectNamespace<Reports>;
  REPORT_TRIES: RateLimit;
  /** What reads the reports. A secret, and without it none are taken, because nobody could read them. */
  REPORTS_KEY?: string;
}

const DAY = 864e5;
const REPLY = 20_000;
const REASON = 2_000;
const today = () => Math.floor(Date.now() / DAY);
const no = (status: number, wait?: number) => new Response(null, { status, headers: wait ? { "Retry-After": String(wait) } : {} });

export async function report(request: Request, env: ReportEnv): Promise<Response> {
  if (!env.REPORTS_KEY) return no(503, 3600);
  const all = env.REPORTS.getByName("all");
  if (request.method === "GET" || request.method === "DELETE") {
    const digest = (text: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    const [sent, key] = await Promise.all([digest(request.headers.get("Authorization") ?? ""), digest(`Bearer ${env.REPORTS_KEY}`)]);
    if (!crypto.subtle.timingSafeEqual(sent, key)) return no(401);
    if (request.method === "DELETE") return no((await all.remove(Number(new URL(request.url).searchParams.get("id")))) ? 204 : 404);
    return Response.json(await all.list(), { headers: { "Cache-Control": "no-store" } });
  }
  if (request.method !== "POST") return no(405);
  // The address is only counted for a minute, and never kept with a report.
  if (!(await env.REPORT_TRIES.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" })).success) return no(429, 60);
  if (Number(request.headers.get("Content-Length") ?? Infinity) > 100_000) return no(413);
  const said = (await request.json().catch(() => null)) as { reply?: unknown; reason?: unknown } | null;
  if (typeof said?.reply !== "string" || !said.reply.trim() || typeof said.reason !== "string") return no(400);
  return no((await all.keep(said.reply.slice(0, REPLY), said.reason.slice(0, REASON))) ? 204 : 429, 3600);
}

export class Reports extends DurableObject<ReportEnv> {
  private sql = this.ctx.storage.sql;

  constructor(ctx: DurableObjectState, env: ReportEnv) {
    super(ctx, env);
    this.sql.exec("CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, day INTEGER NOT NULL, reply TEXT NOT NULL, reason TEXT NOT NULL)");
  }

  /** False when today has had its share, so a flood can't fill the storage. */
  async keep(reply: string, reason: string): Promise<boolean> {
    this.forget();
    const day = today();
    const { count } = this.sql.exec<{ count: number }>("SELECT COUNT(*) AS count FROM reports WHERE day = ?", day).one();
    if (count >= DAY_REPORTS) return false;
    this.sql.exec("INSERT INTO reports (day, reply, reason) VALUES (?, ?, ?)", day, reply, reason);
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + DAY);
    return true;
  }

  list() {
    this.forget();
    return this.sql
      .exec<{ id: number; day: number; reply: string; reason: string }>("SELECT id, day, reply, reason FROM reports ORDER BY id DESC LIMIT ?", LIST_REPORTS)
      .toArray()
      .map(({ id, day, ...said }) => ({ id, day: new Date(day * DAY).toISOString().slice(0, 10), ...said }));
  }

  /** False when there is no such report. */
  remove(id: number): boolean {
    return this.sql.exec("DELETE FROM reports WHERE id = ?", id).rowsWritten > 0;
  }

  private forget() {
    this.sql.exec("DELETE FROM reports WHERE day <= ?", today() - REPORT_DAYS);
  }

  /** Every day while there is anything, so an old report goes even when no new one comes. */
  async alarm() {
    this.forget();
    const { count } = this.sql.exec<{ count: number }>("SELECT COUNT(*) AS count FROM reports").one();
    if (count) await this.ctx.storage.setAlarm(Date.now() + DAY);
  }
}

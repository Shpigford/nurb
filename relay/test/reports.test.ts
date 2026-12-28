import { env, exports } from "cloudflare:workers";
import { runDurableObjectAlarm } from "cloudflare:test";
import { afterEach, expect, it, vi } from "vitest";
import type { Env } from "../src/index";
import { DAY_REPORTS, LIST_REPORTS, REPORT_DAYS } from "../src/limits";

const relay = (exports as unknown as { default: Fetcher }).default;
const reports = (env as unknown as Env).REPORTS.getByName("all");
const URL = "https://relay.nurb.app/v1/report";
let address = 0;
const send = (body: unknown, from = `10.1.0.${address++}`) =>
  relay.fetch(URL, { method: "POST", body: JSON.stringify(body), headers: { "CF-Connecting-IP": from, "Content-Length": String(JSON.stringify(body).length) } });
const read = (key: string) => relay.fetch(URL, { headers: { Authorization: `Bearer ${key}` } });
const all = async () => (await (await read("a key for this run")).json()) as { id: number; day: string; reply: string; reason: string }[];

afterEach(() => vi.useRealTimers());

it("keeps the reply, the reason and the day, and nothing else that was sent", async () => {
  expect((await send({ reply: "Something rude", reason: "It insulted me", name: "Sam", project: "Hook" })).status).toBe(204);
  const [first] = await all();
  expect(first).toEqual({ id: expect.any(Number), day: new Date().toISOString().slice(0, 10), reply: "Something rude", reason: "It insulted me" });
});

it("shows reports only to who has the key", async () => {
  expect((await read("guess")).status).toBe(401);
  expect((await relay.fetch(URL)).status).toBe(401);
});

it("deletes one report, only for who has the key", async () => {
  await send({ reply: "keep me", reason: "" });
  await send({ reply: "a test", reason: "" });
  const [last] = await all();
  const drop = (key: string, id: unknown) => relay.fetch(`${URL}?id=${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${key}` } });
  expect((await drop("guess", last.id)).status).toBe(401);
  expect((await drop("a key for this run", "")).status).toBe(404);
  expect((await all()).map((r) => r.reply)).toContain("a test");
  expect((await drop("a key for this run", last.id)).status).toBe(204);
  expect((await all()).map((r) => r.reply)).not.toContain("a test");
  expect((await all()).map((r) => r.reply)).toContain("keep me");
});

it("refuses what is not a report, and somebody who sends too many", async () => {
  expect((await send({ reply: "", reason: "" })).status).toBe(400);
  expect((await send({ reason: "no reply" })).status).toBe(400);
  expect((await relay.fetch(URL, { method: "PUT" })).status).toBe(405);
  const statuses = [];
  for (let i = 0; i < 7; i++) statuses.push((await send({ reply: "x", reason: "" }, "10.2.0.1")).status);
  expect(statuses.at(-1)).toBe(429);
});

it("deletes a report after 30 days, also when no new one comes", async () => {
  await send({ reply: "old", reason: "" });
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + (REPORT_DAYS + 1) * 864e5 });
  expect(await runDurableObjectAlarm(reports)).toBe(true);
  expect(await all()).toEqual([]);
});

it("stops at the day's limit", async () => {
  for (let i = 0; i < DAY_REPORTS; i++) await reports.keep("x", "");
  expect(await reports.keep("one more", "")).toBe(false);
  expect((await all()).length).toBeLessThanOrEqual(LIST_REPORTS);
});

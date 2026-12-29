import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { absolute, type PagePlan } from "@nurb/workbench/api";

/** Other people's projects. The engine asks nurb.app for them, and what somebody looks for or owns stays on this computer. */
export type Maker = { name: string; shown: string };
export type OtherProject = { id: string; title: string; by: Maker; tools: string[]; made_with: string; /** The name of its picture, for `otherPicture`. */ picture: string | null; photo: boolean };
export type OtherDetails = {
  id: string;
  version: number;
  title: string;
  about: string;
  by: Maker;
  /** The maker's own page, for the browser. */
  page: string | null;
  tools: string[];
  pieces: { name: string; count: number; material?: string }[];
  buy: { name: string; count: number; note?: string }[];
  /** Null for a project without one, and for one from a newer nurb. */
  plan: PagePlan | null;
  /** The fingerprints of its picture, and of the plan's by their path. */
  picture: string | null;
  photo: boolean;
  pictures: Record<string, string>;
  /** Which of the tools it takes are here. */
  have: string[];
};
/** What nurb says when it can't. */
export type Why = { code: string; says: string };

const ask = <T,>(kind: "find" | "found" | "take", about: object) => invoke<T>("people_now", { kind, about });
export const findOthers = (about: { words?: string; mine?: boolean; next?: string | null }) => ask<{ projects: OtherProject[]; next: string | null }>("find", about);
export const lookAtOther = (id: string) => ask<OtherDetails>("found", { id });
/** The project behind a link from a page, for Find to show with who made it. Null for a link from before there were projects: only the
 *  site's own "unknown" says that it is one. */
export async function projectBehind(link: string): Promise<OtherProject | null> {
  const id = /^nurb:\/\/open\/([A-Za-z0-9]{10})\/?$/.exec(link)?.[1];
  if (!id) return null;
  try {
    const { title, by, tools, picture, photo, ...one } = await lookAtOther(id);
    return { id: one.id, title, by, tools, made_with: "", picture, photo };
  } catch (e) {
    if ((e as Why)?.code === "unknown") return null;
    throw e;
  }
}
/** Says how a build of it went, in nurb's modal. */
export const sayHowItWent = (id: string) => invoke<void>("people_ask", { kind: "made", about: { id } });

const FOLLOWS = "nurb-follows";
const read = (): Record<string, true> => { try { return JSON.parse(localStorage.getItem(FOLLOWS) ?? "{}"); } catch { return {}; } };
/** nurb.app doesn't say whom somebody follows, so this computer remembers what was pressed here, for each account. */
export const follows = (me: string, name: string) => read()[`${me}>${name}`] === true;
export function rememberFollow(me: string, name: string, on: boolean) {
  const all = read();
  if (on) all[`${me}>${name}`] = true;
  else delete all[`${me}>${name}`];
  try { localStorage.setItem(FOLLOWS, JSON.stringify(all)); } catch { /* The button only forgets it. */ }
}
/** Follows whoever made this project. Somebody without a profile creates one first, and `onFollowed` says when it is so. */
export const follow = (id: string, on: boolean) => invoke<void>("people_follow", { id, on });
export const onFollowed = (heard: (now: { name: string; on: boolean }) => void) => listen<{ name: string; on: boolean }>("followed", (event) => heard(event.payload));

/** A copy in the library, which is the person's own. */
export const takeOther = (id: string, version: number) => ask<{ project_id: string; part: string }>("take", { id, version });
export const otherPicture = (id: string, name: string) => absolute(`/api/others/${id}/${name}`);
export const whyNot = (error: unknown) => (error as Why)?.says ?? "That didn’t work. Try again.";

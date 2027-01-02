import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { absolute, type PagePlan } from "@nurb/workbench/api";
import { wishOf } from "./joinWords.ts";

/** Other people's projects. The engine asks nurb.app for them, and what somebody looks for or owns stays on this computer. */
export type Maker = { name: string; shown: string; /** The name of their photo, for `otherPicture` with the project's id. */ picture: string | null };
export type OtherProject = { id: string; title: string; by: Maker; tools: string[]; made_with: string; /** The name of its picture, for `otherPicture`. */ picture: string | null; photo: boolean; /** They want to make a part for this system, and have pressed that on its page. */ make?: true; /** What its owner would like somebody to make, as they wrote it. */ wish?: string; /** Parts that fit one another, by everybody. */ system?: true; /** Who had the idea of that system, when it is somebody else's. */ invented?: string | null; /** Of a project with many designs: what they are called, and the pictures of the first six. */ names?: string[]; pictures?: string[] };
/** Under a project's name: whose it is. Whoever had the idea comes before whoever started the page. */
export const whose = (one: { by: Maker; invented?: string | null }) => (one.invented ? `Invented by ${one.invented}` : `By ${one.by.shown}`);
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
  /** Only when it is a system: its parts, each on a page of its own. */
  system?: { /** "set" has many designs that don't fit one another, and is no system. */ whole: string; fits: Record<string, number>; invented?: { by: string; link?: string; label?: string } };
  parts?: { id: string; title: string; say: string | null; /** For `otherPicture` with the system's id. */ picture: string | null }[];
};
/** What nurb says when it can't. */
export type Why = { code: string; says: string };

const ask = <T,>(kind: "find" | "found" | "take", about: object) => invoke<T>("people_now", { kind, about });
export const findOthers = (about: { words?: string; mine?: boolean; next?: string | null }) => ask<{ projects: OtherProject[]; next: string | null }>("find", about);
/** How much of a project that is being opened is here, in bytes. Null when none is. */
export const howFar = (id: string) => invoke<{ got: number; all: number; /** Of a system, how many of its parts. */ parts?: number; of?: number } | null>("people_now", { kind: "coming", about: { id } });
export const lookAtOther = (id: string) => ask<OtherDetails>("found", { id });
/** The project behind a link from a page, for Find to show with who made it. Null for a link from before there were projects: only the
 *  site's own "unknown" says that it is one. */
export async function projectBehind(link: string): Promise<OtherProject | null> {
  const [, how, id, wish] = /^nurb:\/\/(open|make)\/([A-Za-z0-9]{10})\/?(?:\?for=([^&#]*))?$/.exec(link) ?? [];
  if (!id) return null;
  try {
    const { title, by, tools, picture, photo, ...one } = await lookAtOther(id);
    return { id: one.id, title, by, tools, made_with: "", picture, photo, ...(how === "make" && one.system ? { make: true, wish: wishOf(wish) } : {}) };
  } catch (e) {
    if ((e as Why)?.code === "unknown") return null;
    throw e;
  }
}
/** Says how a build of it went, in nurb's modal. */
export const sayHowItWent = (id: string) => invoke<void>("people_ask", { kind: "made", about: { id } });

/** Follows whoever made this project. Somebody without a profile creates one first, and `onFollowed` says when it is so. */
export const follow = (id: string, on: boolean) => invoke<void>("people_follow", { id, on });
export const onFollowed = (heard: (now: { name: string; on: boolean }) => void) => listen<{ name: string; on: boolean }>("followed", (event) => heard(event.payload));

/** A copy in the library, which is the person's own. Of a system "all" has every part, "make" only what a part of one's own for it needs, and "base" the same for a system of one's own that stands on it. */
export const takeOther = (id: string, version: number, how?: "all" | "make" | "base") => ask<{ project_id: string; part: string; /** What couldn't be had, by its title. */ left?: string[] }>("take", { id, version, how });
/** What stands in the chat's box then, for the person to finish. */
export const HOLDER = "A holder for my ";
export const otherPicture = (id: string, name: string) => absolute(`/api/others/${id}/${name}`);
export const whyNot = (error: unknown) => (error as Why)?.says ?? "That didn’t work. Try again.";

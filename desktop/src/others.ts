import { invoke } from "@tauri-apps/api/core";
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
/** A copy in the library, which is the person's own. */
export const takeOther = (id: string, version: number) => ask<{ project_id: string; part: string }>("take", { id, version });
export const otherPicture = (id: string, name: string) => absolute(`/api/others/${id}/${name}`);
export const whyNot = (error: unknown) => (error as Why)?.says ?? "That didn’t work. Try again.";

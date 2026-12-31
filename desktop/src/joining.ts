import { invoke } from "@tauri-apps/api/core";
import type { Maker, OtherProject } from "./others";

/** A public system, as somebody could join it. Which one fits their words is worked out in the engine, and the site never hears them. */
export type PublicSystem = {
  id: string;
  title: string;
  about: string;
  by: Maker;
  whole: "wall" | "drawer" | "desk" | "stack";
  license: string;
  facts: { name: string; say: string }[];
  /** By everybody, and by how many people. */
  parts: number;
  people: number;
  /** In the last seven days. */
  new: number;
  /** For `otherPicture` with its id. */
  picture: string | null;
};
export type MadePart = { id: string; title: string; say: string | null; by: Maker; picture: string | null };
/** What nurb asks before a message goes to the agent, once for each thing. */
export type Question =
  | { kind: "grid"; system: PublicSystem; /** How they said it, "42 mm squares". Null when they said its name. */ because: string | null }
  | { kind: "made"; /** The system's. */ title: string; parts: MadePart[] };

const now = <T,>(kind: "systems" | "joining" | "joined", about: object) => invoke<T>("people_now", { kind, about });
export const publicSystems = (about: { words?: string; few?: boolean } = {}) => now<{ systems: PublicSystem[]; all: number }>("systems", about);
export const askFirst = (project: string, text: string) => now<Question | null>("joining", { project, text });
/** nurb never asks that again in this project: `no` are systems it isn't, `seen` parts they looked at. `begins` says that it's a system of their own. */
export const answered = (project: string, said: { no?: string[]; seen?: string[]; begins?: true }) => now<void>("joined", { project, ...said });

export const many = (n: number, one: string) => `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;
export const partsBy = ({ parts, people }: Pick<PublicSystem, "parts" | "people">) => `${many(parts, "part")} by ${people === 1 ? "one person" : `${people.toLocaleString("en-US")} people`}`;
/** For Find, which shows a system like any project. */
export const asProject = ({ id, title, by, picture }: PublicSystem): OtherProject => ({ id, title, by, tools: [], made_with: "", picture, photo: false });

/** What people call the thing they have, for the question and its two answers. */
const HAVE = { desk: "grid", drawer: "grid", wall: null, stack: null } as const;
export function gridWords({ system, because }: Extract<Question, { kind: "grid" }>) {
  const what = HAVE[system.whole];
  return {
    asks: `${because ? `${because.charAt(0).toUpperCase()}${because.slice(1)} sounds like ${system.title}.` : `There’s a ${system.title} that other people make parts for.`} Is this ${what ? `your ${what}` : "the one you have"}?`,
    yes: what ? `Yes, that’s my ${what}` : "Yes, that’s it",
    no: "No, another one",
  };
}
export const madeWords = ({ parts }: Extract<Question, { kind: "made" }>) =>
  parts.length === 1 ? "Somebody has made one already. Is it right for you?" : `${parts.length === 2 ? "Two" : "Three"} are there already. Is one of them right for you?`;

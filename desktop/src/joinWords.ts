import type { PublicSystem, Question } from "./joining.ts";

export const many = (n: number, one: string) => `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;
export const partsBy = ({ parts, people }: Pick<PublicSystem, "parts" | "people">) => `${many(parts, "part")} by ${people === 1 ? "one person" : `${people.toLocaleString("en-US")} people`}`;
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

/** A stranger wrote it, so it is one line of plain text, and only the person sends it. */
export function wishOf(encoded: string | undefined): string | undefined {
  try {
    return [...decodeURIComponent((encoded ?? "").replace(/\+/g, " ")).replace(/[\p{C}\p{Z}\s]+/gu, " ").trim()].slice(0, 60).join("") || undefined;
  } catch {
    return undefined;
  }
}

/** A chat by its project and its id. A part on its own and the library have one without an id. */
export const chatOf = (project: string, chat: string | null | undefined) => `${project}/${chat ?? ""}`;

/** Two messages of one chat that go as one, in the order they were written. */
export function together<T extends { text: string; files: string[] }>(first: T, then: T): T {
  return { ...first, text: [first.text, then.text].filter(Boolean).join("\n"), files: [...new Set([...first.files, ...then.files])] };
}

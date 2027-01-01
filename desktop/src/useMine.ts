import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Publication } from "@nurb/workbench/publishing";
import { markOf, type Build, type Made, type Mark, type OwnProject } from "@nurb/workbench/mine";
import { onFollowed } from "./others";
import { ownPhoto } from "./ownPhoto";
import type { Person, Waiting } from "./people";

const ask = <T,>(kind: "mine" | "me" | "page" | "builds" | "made", about: object = {}) => invoke<T>("people_now", { kind, about });
export const readPage = () => ask<{ about: string; words: Waiting; projects: OwnProject[] }>("page");
/** No to a version that waits. */
export const callOff = ({ part, project }: OwnProject) => invoke<void>("people_now", { kind: "call-off", about: { part, project: project.id, version: project.waiting!.version } });
export const readBuilds = (next?: string) => ask<{ builds: Build[]; next: string | null }>("builds", { next });

export const readMade = () => ask<{ builds: Made[] }>("made").then(({ builds }) => builds);

/** How each design in the library stands on nurb.app, by its id, and the name of the person's own picture, for `otherPicture`.
 *  `ready` once the engine answers, and `at` is something that changes when a design may stand somewhere else. */
export function useMine(person: Person | null, ready: boolean, at: unknown): { marks: Record<string, Mark>; face: string | null; faceWaits: Waiting; /** The names of those they follow, and null until nurb.app has said it. */ follows: string[] | null; look: () => void } {
  const who = person?.email ? person.name : null;
  const [mine, setMine] = useState<Record<string, Publication>>({});
  const [face, setFace] = useState<string | null>(null);
  const [faceWaits, setFaceWaits] = useState<Waiting>(null);
  const [follows, setFollows] = useState<string[] | null>(null);
  const look = useCallback(() => {
    if (!who || !ready) return;
    // Without an answer the marks stay what they were.
    ask<Record<string, Publication>>("mine").then(setMine, () => {});
    ask<{ picture: string | null; waiting: Waiting; follows: string[] }>("me").then(({ picture, waiting, follows }) => { setFace(picture); setFaceWaits(waiting); setFollows(follows); }, () => {});
  }, [who, ready]);
  useEffect(() => {
    if (!who) {
      setMine({});
      setFace(null);
      setFaceWaits(null);
    }
  }, [who]);
  useEffect(() => setFollows(null), [who]);
  // The site has taken the press, so the button says so before the whole list is here again.
  useEffect(() => {
    const off = onFollowed(({ name, on }) => {
      setFollows((had) => had && [...had.filter((one) => one !== name), ...(on ? [name] : [])]);
      look();
    });
    return () => void off.then((stop) => stop());
  }, [look]);
  useEffect(() => {
    look();
    window.addEventListener("focus", look);
    return () => window.removeEventListener("focus", look);
  }, [look, at]);
  const marks = useMemo(() => Object.fromEntries(Object.entries(mine).flatMap(([part, one]) => { const mark = markOf(one); return mark ? [[part, mark]] : []; })), [mine]);
  const waits = Object.values(mine).some((one) => one.project?.waiting?.state === "checking") || faceWaits?.state === "checking";
  useEffect(() => {
    if (!waits) return;
    const timer = setInterval(look, 5_000);
    return () => clearInterval(timer);
  }, [waits, look]);
  // One that is still being checked is theirs to see at once.
  const own = who && (faceWaits?.state === "checking" || faceWaits?.state === "held") ? ownPhoto(who) : null;
  return { marks, face: own ?? face, faceWaits, follows, look };
}

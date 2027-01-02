import { useEffect, useRef, useState, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import JoinQuestion, { JoinStage } from "./JoinQuestion";
import { answered, askFirst, publicSystems, type MadePart, type Question } from "./joining";
import { chatOf, together } from "./joinWords.ts";
import { takeOther, whyNot } from "./others";
import { LIBRARY, type TurnMessage } from "./turns";

/** Only a question, so a slow connection never holds a message up for longer. */
const PATIENCE_MS = 4_000;

interface Held { project: string; /** The part that is open beside the chat. */ part: string | null; message: TurnMessage; /** Null while nurb still looks whether there is one. */ question: Question | null; busy: boolean; error: string | null }
export interface HeldView { message: TurnMessage; card: ReactNode }

/**
 * What nurb asks before a message goes to the agent: "Is this your grid?" and "Somebody made one already". The message waits here
 * meanwhile, by its chat, and goes on as it was with every answer but one: a part that somebody else made already.
 */
export function useJoining({ on, onJoined, onLook }: {
  /** Systems are open, here and on the site. */
  on: boolean;
  /** The project with their system is in the library. Opens it, and lets go of the one that was only begun. */
  onJoined: (project: string, begun: string) => Promise<void>;
  onLook: (part: MadePart) => Promise<void>;
}) {
  const held = useRef(new Map<string, Held>());
  // What goes back into the box of the chat it was typed in, once that chat is there.
  const returned = useRef(new Map<string, TurnMessage>());
  const [, draw] = useState(0);
  const put = (key: string, one: Held | null) => {
    if (one) held.current.set(key, one);
    else held.current.delete(key);
    draw((n) => n + 1);
  };
  // The chat of a part that was only begun is gone once somebody looks elsewhere, so its words wait for any chat of the project.
  const begun = (project: string) => chatOf(project, "begun");
  const back = (project: string, message: TurnMessage) => {
    const key = message.newPart ? begun(project) : chatOf(project, message.chatId);
    const waits = returned.current.get(key);
    returned.current.set(key, waits ? together(message, waits) : message);
    draw((n) => n + 1);
  };
  // Here before somebody asks for anything, so the first message doesn't wait for it.
  useEffect(() => { if (on) void publicSystems({ few: true }).catch(() => {}); }, [on]);

  // It only keeps nurb from asking the same again, so the message never depends on it.
  const isNo = ({ project, question }: Held) => (question ? answered(project, question.kind === "grid" ? { no: [question.system.id] } : { seen: question.parts.map((one) => one.id) }).catch(() => {}) : Promise.resolve());

  /** What goes to the agent now, or null when nurb asks something first, and then it goes from here. With `asks` false only what waits already
   *  counts. `saw` says that the question was there when they sent this. */
  const hold = async (project: string, part: string | null, message: TurnMessage, saw = false, asks = true): Promise<TurnMessage | null> => {
    const key = chatOf(project, message.chatId);
    const waits = held.current.get(key);
    if (waits) {
      const whole = together(waits.message, message);
      // Without the question in front of them, or while nurb works on their answer, this only goes along.
      if (waits.busy || !waits.question || !saw) return put(key, { ...waits, message: whole }), null;
      // Something else instead is a no.
      put(key, null);
      void isNo(waits);
      return whole;
    }
    if (!on || !asks || !message.text.trim()) return message;
    put(key, { project, part, message, question: null, busy: false, error: null });
    const question = await Promise.race([askFirst(project, message.text).catch(() => null), new Promise<null>((done) => setTimeout(() => done(null), PATIENCE_MS))]);
    const now = held.current.get(key)!;
    put(key, question ? { ...now, question } : null);
    return question ? null : now.message;
  };
  /** From here to the agent, or back where it was typed. */
  const go = async (project: string, message: TurnMessage) => {
    try {
      await invoke("turn_send", { projectId: project, message });
    } catch {
      back(project, message);
    }
  };
  const doing = (key: string, work: (one: Held) => Promise<void>) => {
    const one = held.current.get(key);
    if (!one?.question || one.busy) return;
    put(key, { ...one, busy: true, error: null });
    work(one).catch((e) => {
      const now = held.current.get(key);
      if (now) put(key, { ...now, busy: false, error: typeof e === "string" ? e : whyNot(e) });
    });
  };
  /** With what was typed since. */
  const letGo = (key: string) => {
    const { message } = held.current.get(key)!;
    put(key, null);
    return message;
  };
  const no = (key: string) => doing(key, async (one) => {
    await isNo(one);
    await go(one.project, letGo(key));
  });
  const yes = (key: string) => doing(key, async ({ project, question }) => {
    if (question?.kind !== "grid") return;
    const { project_id } = await takeOther(question.system.id, 0, "make");
    await onJoined(project_id, project);
    const next = await hold(project_id, null, { ...letGo(key), chatId: project_id, newPart: false, onStage: null, wholeProject: true });
    // Which can be a part that somebody made for it already.
    if (next) await go(project_id, next);
  });
  const open = (key: string, part: MadePart) => doing(key, async (one) => {
    await onLook(part);
    void isNo(one);
    back(one.project, letGo(key));
  });
  const at = (project: string | null, chat: string | null | undefined) => {
    const key = project && chatOf(project, chat);
    const one = key ? held.current.get(key) : undefined;
    return key && one ? { key, one } : null;
  };
  return {
    hold,
    view: (project: string | null, chat: string | null | undefined): HeldView | null => {
      const here = at(project, chat);
      if (!here) return null;
      const { key, one } = here;
      return { message: one.message, card: one.question ? <JoinQuestion question={one.question} busy={one.busy} error={one.error} onYes={() => yes(key)} onNo={() => no(key)} /> : null };
    },
    /** In place of what is on the stage, while they look at where they asked. */
    stage: (project: string | null, chat: string | null | undefined, part: string | null) => {
      const here = at(project, chat);
      return here?.one.question && project !== LIBRARY && here.one.part === part ? <JoinStage question={here.one.question} busy={here.one.busy} onOpen={(made) => open(here.key, made)} onNo={() => no(here.key)} /> : null;
    },
    back: (project: string, chat: string | null | undefined) => returned.current.get(begun(project)) ?? returned.current.get(chatOf(project, chat)) ?? null,
    onBack: (project: string, chat: string | null | undefined) => {
      if (!returned.current.delete(begun(project))) returned.current.delete(chatOf(project, chat));
      draw((n) => n + 1);
    },
  };
}

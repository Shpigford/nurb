import { useEffect, useRef, useState, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import JoinQuestion, { JoinStage } from "./JoinQuestion";
import { answered, askFirst, publicSystems, type MadePart, type Question } from "./joining";
import { takeOther, whyNot } from "./others";
import { LIBRARY, type TurnMessage } from "./turns";

/** Only a question, so a slow connection never holds a message up for longer. */
const PATIENCE_MS = 4_000;

export interface Held { project: string; /** The part that is open beside the chat. */ part: string | null; message: TurnMessage; question: Question }
export interface HeldView { message: TurnMessage; card: ReactNode; /** They wrote something else instead. */ onElse: (message: TurnMessage) => void }

/**
 * What nurb asks before a message goes to the agent: "Is this your grid?" and "Somebody made one already". The message waits here
 * meanwhile, and goes on as it was with every answer but one: a part that somebody else made already.
 */
export function useJoining({ on, onJoined, onLook, onBack }: {
  /** Systems are open, here and on the site. */
  on: boolean;
  /** The project with their system is in the library. Opens it, and lets go of the one that was only begun. */
  onJoined: (project: string, begun: string) => Promise<void>;
  onLook: (part: MadePart) => Promise<void>;
  /** The words go back into the chat's box. */
  onBack: (project: string, text: string) => void;
}) {
  const [held, setHeld] = useState<Held | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Here before somebody asks for anything, so the first message doesn't wait for it.
  useEffect(() => { if (on) void publicSystems({ few: true }).catch(() => {}); }, [on]);
  const last = useRef(held);
  last.current = held;

  /** True when nurb asks something first, and then the message goes from here. */
  const hold = async (project: string, part: string | null, message: TurnMessage) => {
    if (!on || !message.text.trim()) return false;
    const question = await Promise.race([askFirst(project, message.text).catch(() => null), new Promise<null>((done) => setTimeout(() => done(null), PATIENCE_MS))]);
    if (!question) return false;
    // One that waited in another chat goes back to where it was typed.
    if (last.current && last.current.project !== project) onBack(last.current.project, last.current.message.text);
    setError(null);
    setHeld({ project, part, message, question });
    return true;
  };
  const go = async (project: string, message: TurnMessage) => {
    setHeld(null);
    try {
      await invoke("turn_send", { projectId: project, message });
    } catch (e) {
      onBack(project, message.text);
      throw e;
    }
  };
  const doing = (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    work().catch((e) => setError(typeof e === "string" ? e : whyNot(e))).finally(() => setBusy(false));
  };
  const no = (message?: TurnMessage) => {
    if (!held) return;
    const { project, question } = held;
    doing(async () => {
      await answered(project, question.kind === "grid" ? { no: [question.system.id] } : { seen: question.parts.map((one) => one.id) });
      await go(project, message ?? held.message);
    });
  };
  const yes = () => {
    if (held?.question.kind !== "grid") return;
    const { project, message, question } = held;
    doing(async () => {
      const { project_id } = await takeOther(question.system.id, 0, "make");
      setHeld(null);
      await onJoined(project_id, project);
      const next = { ...message, chatId: null, newPart: false, onStage: null, wholeProject: true };
      // Which can be a part that somebody made for it already.
      if (!(await hold(project_id, null, next))) await go(project_id, next);
    });
  };
  const open = (part: MadePart) => {
    if (held?.question.kind !== "made") return;
    const { project, message, question } = held;
    doing(async () => {
      await onLook(part);
      await answered(project, { seen: question.parts.map((one) => one.id) });
      setHeld(null);
      onBack(project, message.text);
    });
  };
  const view = (project: string): HeldView | null =>
    held?.project === project ? {
      message: held.message,
      card: <JoinQuestion question={held.question} busy={busy} error={error} onYes={yes} onNo={() => no()} />,
      onElse: (message) => no({ ...held.message, text: `${held.message.text}\n${message.text}`, files: [...held.message.files, ...message.files] }),
    } : null;
  return {
    hold,
    view,
    /** In place of what is on the stage, while they look at where they asked. */
    stage: (project: string | null, part: string | null) => (held && held.project === project && held.project !== LIBRARY && held.part === part ? <JoinStage question={held.question} busy={busy} onOpen={open} onNo={() => no()} /> : null),
  };
}

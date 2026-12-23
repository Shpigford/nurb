// A conversation as a screen sees it. The turn itself runs in src-tauri/src/turns.rs,
// so this only folds what the runner reports; closing it ends nothing.

import { useEffect, useRef, useState } from "react";
import { Channel, invoke } from "@tauri-apps/api/core";
import { applyChatEvent, type ChatEvent, type Item, type PermissionOption } from "./chatItems.ts";

/** The library's own conversation, which belongs to no part. */
export const LIBRARY = "library";

// These mirror src-tauri/src/turns.rs.
export type TurnMessage = {
  id: string;
  text: string;
  files: string[];
  agent: string;
  newPart?: boolean;
  chatId?: string | null;
  wholeProject?: boolean;
  onStage?: string | null;
  /** The phone that sent it. Absent for this window's own. */
  from?: string;
};

export type TurnStatus = {
  chatId?: string | null;
  agent: string | null;
  session: string | null;
  scanning: boolean;
  phase: "idle" | "restoring" | "starting" | "running" | "stopping";
  since: number;
  current: TurnMessage | null;
  queue: TurnMessage[];
  paused: boolean;
  permissions: { id: number; title: string; options: PermissionOption[] }[];
  trouble: string | null;
  retry: boolean;
};

type Entry = { at: number; row?: string; event: ChatEvent };

export type TurnUpdate =
  | { type: "snapshot"; status: TurnStatus; entries: Entry[] }
  | { type: "status"; status: TurnStatus }
  | { type: "event"; entry: Entry }
  | { type: "part_started"; name: string; chat_id: string | null };

/** `message` is the one being answered, or the one that was. */
export type TurnActivity = { projectId: string; chatId: string | null; message?: string | null; agent: string; busy: boolean; completed: boolean; stopped: boolean };

/**
 * `heard` is when the agent last said anything, so a long silence shows its length. `kept`
 * are the transcript rows of the words a snapshot came with, which may be an earlier turn's.
 */
export type Turn = { status: TurnStatus; items: Item[]; heard: number; kept?: string[] };

const fold = (items: Item[], entry: Entry) => applyChatEvent(items, entry.event, entry.at, entry.row);

export function applyUpdate(turn: Turn | null, update: TurnUpdate): Turn | null {
  switch (update.type) {
    case "snapshot":
      return {
        status: update.status,
        items: update.entries.reduce(fold, []),
        heard: update.entries.reduce((at, entry) => Math.max(at, entry.at), 0),
        kept: update.entries.flatMap((entry) => entry.row ?? []),
      };
    case "status":
      return turn && { ...turn, status: update.status };
    case "event":
      return turn && { ...turn, items: fold(turn.items, update.entry), heard: update.entry.at };
    default:
      return turn;
  }
}

export const isWorking = (phase: TurnStatus["phase"]) => phase !== "idle" && phase !== "restoring";

/** Who is at work in a project, which every sign of it is drawn from. */
export type Working = { agent: string; chatId: string | null; message: string | null; stopping: boolean };

/** The runner's own word once this window has it. Until then, on the way into a project, what it told the whole app. */
export function workingIn(turn: Turn | null, activity: TurnActivity | undefined): Working | null {
  if (!turn) return activity ? { agent: activity.agent, chatId: activity.chatId, message: activity.message ?? null, stopping: false } : null;
  const { phase, agent, chatId, current } = turn.status;
  if (!isWorking(phase)) return null;
  return { agent: agent ?? current?.agent ?? "", chatId: chatId ?? null, message: current?.id ?? null, stopping: phase === "stopping" };
}

/** The turn with its messages in the conversations they belong to now (see turnChat). */
export function settledIn(turn: Turn, home: (chatId: string | null, message: string | null) => string | null): Turn {
  const { status } = turn;
  const moved = (message: TurnMessage) => ({ ...message, chatId: home(message.chatId ?? null, message.id) });
  return {
    ...turn,
    status: {
      ...status,
      chatId: home(status.chatId ?? null, status.current?.id ?? null),
      current: status.current && moved(status.current),
      queue: status.queue.map(moved),
    },
  };
}

/**
 * What the library's running turn looks like in the chat of the part it is making. The
 * finished words come as copies in that chat, so only words with no copy yet are shown.
 */
export function librarySide(turn: Turn, messages: { from_library?: string }[]): Item[] {
  const shown = new Set([...(turn.kept ?? []), ...messages.map((message) => message.from_library)]);
  return turn.items.filter((item) => (item.kind === "agent" ? !item.row || !shown.has(item.row) : item.kind !== "note"));
}

/** The project's conversation, live for as long as the caller is mounted. */
export function useTurn(projectId: string | null, onPartStarted?: (name: string, chatId: string | null) => void): Turn | null {
  const [held, setHeld] = useState<{ projectId: string; turn: Turn | null } | null>(null);
  const started = useRef(onPartStarted);
  started.current = onPartStarted;
  useEffect(() => {
    if (!projectId) return setHeld(null);
    let gone = false;
    const onUpdate = new Channel<TurnUpdate>();
    onUpdate.onmessage = (update) => {
      if (gone) return;
      if (update.type === "part_started") started.current?.(update.name, update.chat_id);
      else setHeld((now) => ({ projectId, turn: applyUpdate(now?.projectId === projectId ? now.turn : null, update) }));
    };
    const watching = invoke<number>("turn_watch", { projectId, onUpdate });
    return () => {
      gone = true;
      watching.then((watcher) => invoke("turn_unwatch", { projectId, watcher })).catch(() => {});
    };
  }, [projectId]);
  // Another project's turn is not this one's, not even for the moment before its own arrives.
  return held?.projectId === projectId ? held.turn : null;
}

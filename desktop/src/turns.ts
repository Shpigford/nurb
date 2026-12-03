// A conversation as a screen sees it. The turn itself runs in src-tauri/src/turns.rs,
// so this only folds what the runner reports; closing it ends nothing.

import { useEffect, useRef, useState } from "react";
import { Channel, invoke } from "@tauri-apps/api/core";
import { applyChatEvent, type ChatEvent, type Item, type PermissionOption } from "./chatItems.ts";

// These mirror src-tauri/src/turns.rs.
export type TurnMessage = {
  id: string;
  text: string;
  files: string[];
  agent: string;
  newPart?: boolean;
  wholeProject?: boolean;
  onStage?: string | null;
  /** The phone that sent it. Absent for this window's own. */
  from?: string;
};

export type TurnStatus = {
  agent: string | null;
  session: string | null;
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
  | { type: "part_started"; name: string };

export type TurnActivity = { projectId: string; agent: string; busy: boolean; completed: boolean };

/** `heard` is when the agent last said anything, so a long silence shows its length. */
export type Turn = { status: TurnStatus; items: Item[]; heard: number };

const fold = (items: Item[], entry: Entry) => applyChatEvent(items, entry.event, entry.at, entry.row);

export function applyUpdate(turn: Turn | null, update: TurnUpdate): Turn | null {
  switch (update.type) {
    case "snapshot":
      return {
        status: update.status,
        items: update.entries.reduce(fold, []),
        heard: update.entries.reduce((at, entry) => Math.max(at, entry.at), 0),
      };
    case "status":
      return turn && { ...turn, status: update.status };
    case "event":
      return turn && { ...turn, items: fold(turn.items, update.entry), heard: update.entry.at };
    default:
      return turn;
  }
}

/** The project's conversation, live for as long as the caller is mounted. */
export function useTurn(projectId: string, onPartStarted?: (name: string) => void): Turn | null {
  const [turn, setTurn] = useState<Turn | null>(null);
  const started = useRef(onPartStarted);
  started.current = onPartStarted;
  useEffect(() => {
    let gone = false;
    const onUpdate = new Channel<TurnUpdate>();
    onUpdate.onmessage = (update) => {
      if (gone) return;
      if (update.type === "part_started") started.current?.(update.name);
      else setTurn((now) => applyUpdate(now, update));
    };
    const watching = invoke<number>("turn_watch", { projectId, onUpdate });
    return () => {
      gone = true;
      watching.then((watcher) => invoke("turn_unwatch", { projectId, watcher })).catch(() => {});
    };
  }, [projectId]);
  return turn;
}

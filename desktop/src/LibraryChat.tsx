import { useEffect, useRef, useState, type ComponentProps } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Message } from "@nurb/ui";
import { ApiError, fetchLibraryMessages, type LibraryPart } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";
import Chat from "./Chat";
import { createLatestRequestGate } from "./latestRequest";

export const LIBRARY = "library";

type Props = Pick<ComponentProps<typeof Chat>, "hidden" | "defaultAgent" | "agents" | "onAgent" | "onSignIn" | "onClose"> & {
  parts: LibraryPart[];
  busy: boolean;
  onLibraryPart: (id: string, name: string) => void;
};

export default function LibraryChat({ parts, busy, onLibraryPart, ...props }: Props) {
  const [chat, setChat] = useState<[string, string]>();
  const [created, setCreated] = useState<string>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [failure, setFailure] = useState(false);
  const latest = useRef(createLatestRequestGate());

  const reload = async () => {
    const current = latest.current.begin();
    try {
      const rows = await fetchLibraryMessages();
      const setup = chat ?? await invoke<[string, string]>("library_chat");
      if (!current()) return;
      setMessages(rows);
      setChat(setup);
      setFailure(false);
    } catch (error) {
      // A paired computer running an earlier engine has no library conversation.
      if (current()) setFailure(!(error instanceof ApiError && error.status === 404));
    }
  };
  useEffect(() => { void reload(); }, []);
  useLive((event) => {
    if (event.kind === "library_project" && event.id === chat?.[1] && !props.hidden) {
      setCreated(event.project_id);
    }
    if (!event.project_id || event.project_id === LIBRARY) void reload();
  });

  // A question can separate creation from the first write. Wait for the card
  // and the reply, without taking someone away from a part they opened meanwhile.
  useEffect(() => {
    if (!created) return;
    if (props.hidden) {
      setCreated(undefined);
      return;
    }
    if (busy) return;
    const part = parts.find((row) => row.project_id === created && !row.archived);
    if (part) {
      setCreated(undefined);
      onLibraryPart(created, part.name);
    }
  }, [created, props.hidden, busy, parts, onLibraryPart]);

  return (
    <>
      {failure && (
        <p role="alert" className="text-chat text-center text-on-stage-muted">
          Couldn’t load library chat. <button type="button" className="underline" onClick={reload}>Try again</button>
        </p>
      )}
      {chat && (
        <Chat {...props} library projectId={LIBRARY} chatId={null} path={chat[0]} subject="your library" wholeProject={false} messages={messages} />
      )}
    </>
  );
}

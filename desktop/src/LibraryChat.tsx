import { useEffect, useRef, useState, type ComponentProps } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Message } from "@nurb/ui";
import { ApiError, fetchLibraryMessages } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";
import Chat from "./Chat";
import { createLatestRequestGate } from "./latestRequest";
import { LIBRARY, useTurn } from "./turns";

export { LIBRARY };

type Props = Pick<ComponentProps<typeof Chat>, "hidden" | "defaultAgent" | "agents" | "onAgent" | "onSignIn" | "onPrinters" | "onClose" | "ideas" | "onSend" | "onFiles" | "onStart" | "seed" | "onSeed" | "held" | "onHold" | "back" | "onBack"> & {
  /** The agent here started a part, and is about to make it. */
  onLibraryPart: (projectId: string) => void;
};

export default function LibraryChat({ onLibraryPart, ...props }: Props) {
  const [chat, setChat] = useState<[string, string]>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [failure, setFailure] = useState(false);
  const runner = useTurn(LIBRARY);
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
    // Only this window's own library chat opens what it started.
    if (event.kind === "library_project" && event.id === chat?.[1]) onLibraryPart(event.project_id);
    if (!event.project_id || event.project_id === LIBRARY) void reload();
  });

  return (
    <>
      {failure && (
        <p role="alert" className="text-chat text-center text-on-stage-muted">
          Couldn’t load library chat. <button type="button" className="underline" onClick={reload}>Try again</button>
        </p>
      )}
      {chat && (
        <Chat {...props} library runner={runner} projectId={LIBRARY} chatId={null} path={chat[0]} subject="your library" wholeProject={false} messages={messages} />
      )}
    </>
  );
}

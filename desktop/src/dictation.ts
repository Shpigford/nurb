import { useEffect, useRef, useState, type RefObject } from "react";
import { Channel, invoke } from "@tauri-apps/api/core";

// "speech": Apple's on-device transcriber streams into the box (macOS 26 and later).
// "system": the OS's own dictation types into the focused box (older Macs, Windows).
export type DictationKind = "speech" | "system" | "none";
// "preparing" is the first use only, while macOS downloads the speech model.
export type DictationState = "off" | "starting" | "preparing" | "listening";
type Heard = { kind: "heard" | "said" | "preparing" | "listening" | "failed" | "ended"; text: string };

let kind: Promise<DictationKind> | null = null;
const dictationKind = () =>
  (kind ??= invoke<DictationKind>("dictation_kind").catch(() => "none" as const));

const joinWords = (a: string, b: string) => {
  a = a.trim();
  b = b.trim();
  return a && b ? `${a} ${b}` : a || b;
};

// The words land where the cursor was, with a space either side when they touch other text.
export function dictated(before: string, said: string, heard: string, after: string): string {
  const words = joinWords(said, heard);
  if (!words) return before + after;
  const lead = before && !/\s$/.test(before) ? " " : "";
  const tail = after && !/^\s/.test(after) ? " " : "";
  return before + lead + words + tail + after;
}

export function useDictation(box: RefObject<HTMLTextAreaElement | null>, changed: () => void, failed: (message: string) => void) {
  const [available, setAvailable] = useState<DictationKind>("none");
  const [state, setState] = useState<DictationState>("off");
  const channel = useRef<Channel<Heard> | null>(null);

  useEffect(() => {
    void dictationKind().then(setAvailable);
    return () => {
      if (channel.current) stop();
    };
  }, []);

  // The last words still land, then "ended" turns the button off.
  const stop = () => void invoke("dictation_stop").catch(() => {});

  // Stops and ignores whatever is still on its way, for a box that was just sent.
  const drop = () => {
    if (!channel.current) return;
    channel.current = null;
    setState("off");
    stop();
  };

  const start = () => {
    const input = box.current;
    if (!input) return;
    input.focus();
    if (available === "system") {
      void invoke("system_dictation").catch(() => {});
      return;
    }
    const before = input.value.slice(0, input.selectionStart);
    const after = input.value.slice(input.selectionEnd);
    let said = "";
    const listener = new Channel<Heard>();
    listener.onmessage = ({ kind, text }) => {
      if (channel.current !== listener) return;
      if (kind === "preparing") setState("preparing");
      else if (kind === "listening") setState("listening");
      else if (kind === "failed") failed(text);
      else if (kind === "ended") {
        channel.current = null;
        setState("off");
      } else {
        if (kind === "said") said = joinWords(said, text);
        input.value = dictated(before, said, kind === "heard" ? text : "", after);
        changed();
      }
    };
    channel.current = listener;
    setState("starting");
    void invoke("dictation_start", { channel: listener }).catch((e) => {
      channel.current = null;
      setState("off");
      failed(String(e));
    });
  };

  const toggle = () => (channel.current ? stop() : start());
  return { available, state, toggle, drop };
}

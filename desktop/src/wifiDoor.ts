import { useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { WifiDoor } from "@nurb/workbench/wifi";
import { onPhones, readPhones, type PhonesState } from "./phones";

/** Opens the app's own window, and is done once it is gone again. */
async function open(kind: string, project: string, board: string) {
  let closed = () => {};
  const gone = new Promise<void>((done) => (closed = done));
  const stop = await listen("private-closed", () => closed());
  try {
    await invoke("wifi_window", { kind, project, board });
    await gone;
  } finally {
    stop();
  }
}

/** For the part page: the window where somebody types their Wi-Fi, and the phones it can ask. `connected` leads back once the phone somebody went to connect is there. Null with another computer's engine, because the board is at that one. */
export function useWifiDoor(own: boolean, connectPhone: () => void, connected: () => void): WifiDoor | null {
  const [state, setState] = useState<PhonesState | null>(null);
  useEffect(() => {
    if (!own) return;
    let live = true;
    const heard = (now: PhonesState | null) => live && setState(now);
    void readPhones().then(heard, () => {});
    const stop = onPhones(heard);
    return () => {
      live = false;
      void stop.then((off) => off());
    };
  }, [own]);
  const phones = state?.phones.filter((phone) => !phone.computer).length ?? 0;
  const waiting = useRef(false);
  useEffect(() => {
    if (!phones || !waiting.current) return;
    waiting.current = false;
    // Long enough to read that it is connected.
    const back = setTimeout(connected, 1500);
    return () => clearTimeout(back);
  }, [phones]);
  return useMemo(
    () =>
      own && {
        phones,
        things: state?.things ?? [],
        ask: (project: string, board: string) => invoke("wifi_messages", { project, board }),
        open,
        connectPhone: () => {
          waiting.current = true;
          connectPhone();
        },
      } || null,
    // Without `connectPhone`: it always opens the same place, and is a new function each time.
    [own, state],
  );
}

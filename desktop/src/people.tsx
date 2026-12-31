import { useEffect, useRef, useState, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { Reason } from "@nurb/workbench/publishing";
import { forgetPhoto, keepPhoto } from "./ownPhoto";
import { leave } from "./profileWas";

/** Who is signed in at nurb.app on this computer. The session itself stays in the shell. `offers` is whether the site takes something new
 *  from this app, and null until it said so. */
export type Person = ({ email: string; name: string | null; shown: string; address: string | null; page: string | null } | { email: null }) & { offers: boolean | null; /** Whether it takes a whole system. */ systems?: boolean };

/** Null while there are no accounts, and then nothing of it is shown. */
export const readPerson = () => invoke<Person | null>("people_state");
/** Opens nurb's modal, where everything is typed. `create` for somebody who has no profile yet. */
export const signIn = (create = false) => invoke<void>("people_sign_in", { create });
export const signOut = (everywhere: boolean) => invoke<void>("people_sign_out", { everywhere }).then(() => { leave(); forgetPhoto(); });

/** Something new about oneself that others don't see yet, or never will when it was refused. */
export type Waiting = { state: "checking" | "held" | "refused"; reason: Reason | null } | null;
export const say = (news: { shown?: string; about?: string }) => invoke<{ about: string; words_waiting: Waiting }>("people_say", news);

/** Picking a photo of oneself. `picked` is the new one while others still see the old one, and `input` goes anywhere on the page. */
export function usePhoto(who: string, face: string | null, onChange: () => void): { picked: string | null; waiting: Waiting; busy: boolean; error: string; pick: () => void; drop: () => void; input: ReactNode } {
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<Waiting>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // The site has taken it, or somebody else is here.
  useEffect(() => { setPicked(null); setWaiting(null); }, [who, face]);
  const send = async (photo: File | null) => {
    setBusy(true);
    setError("");
    try {
      const bytes = photo ? new Uint8Array(await photo.arrayBuffer()) : new Uint8Array();
      const said = await invoke<{ picture_waiting: Waiting }>("people_picture", bytes);
      if (photo) await keepPhoto(who, photo);
      else forgetPhoto();
      setPicked(photo && URL.createObjectURL(photo));
      setWaiting(said.picture_waiting);
      onChange();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };
  return {
    picked, waiting, busy, error,
    pick: () => input.current?.click(),
    drop: () => void send(null),
    input: <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" hidden aria-label="A photo for your profile" onChange={(event) => { const photo = event.target.files?.[0]; event.target.value = ""; if (photo) void send(photo); }} />,
  };
}
export const onPerson = (heard: (person: Person | null) => void) => listen<Person | null>("people", (event) => heard(event.payload));

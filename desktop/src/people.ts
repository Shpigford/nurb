import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

/** Who is signed in at nurb.app on this computer. The session itself stays in the shell. `offers` is whether the site takes something new
 *  from this app, and null until it said so. */
export type Person = ({ email: string; name: string | null; shown: string; address: string | null; page: string | null } | { email: null }) & { offers: boolean | null };

/** Null while there are no accounts, and then nothing of it is shown. */
export const readPerson = () => invoke<Person | null>("people_state");
/** Opens nurb's modal, where everything is typed. */
export const signIn = () => invoke<void>("people_sign_in");
export const signOut = (everywhere: boolean) => invoke<void>("people_sign_out", { everywhere });
export const onPerson = (heard: (person: Person | null) => void) => listen<Person | null>("people", (event) => heard(event.payload));

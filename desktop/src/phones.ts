import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

/** A phone or tablet this computer lets see its parts. Times are milliseconds. */
export type Phone = { id: string; name: string; pairedAt: number; lastSeen: number; connected: boolean; computer: boolean };

/** Another computer whose nurb this one uses. */
export type EngineState = { name: string; link: "connecting" | "online" | "waiting" | "removed" | "old" | "unavailable" };

/** Null while this computer uses its own engine. */
export const readEngine = () => invoke<EngineState | null>("engine_state");
/** Pairs with the computer showing this code. The app then opens again, using it. */
export const pairEngine = (code: string) => invoke<void>("engine_pair", { code });
/** Goes back to this computer's own engine. The app opens again. */
export const stopEngine = () => invoke<void>("engine_forget");
export const onEngine = (heard: (state: EngineState) => void) => listen<EngineState>("engine", (event) => heard(event.payload));

export type PhonesState = {
  computer: string;
  link: "off" | "connecting" | "online" | "waiting" | "replaced";
  phones: Phone[];
  /** The code on screen. `rows` are the QR squares; `ready` once a phone could use it. */
  code: { code: string; rows: string[]; expiresAt: number; ready: boolean } | null;
  /** The phone that just used the code. */
  joined: string | null;
  /** What somebody made that sends messages, and the phones whose person said yes or no to it. */
  things?: { id: string; project: string; board: string; name: string; ready: boolean; yes: string[]; no: string[] }[];
};

/** Null until the shell has read its list of phones, so the page shows nothing about them. */
export const readPhones = () => invoke<PhonesState | null>("phones_state");
export const offerCode = () => invoke<void>("phones_offer");
export const withdrawCode = () => invoke<void>("phones_withdraw");
export const removePhone = (id: string) => invoke<void>("phones_remove", { id });
/** Null where this computer can't open nurb at login. */
export const readLoginItem = () => invoke<boolean | null>("login_item");
export const setLoginItem = (on: boolean) => invoke<void>("set_login_item", { on });
export const onPhones = (heard: (state: PhonesState) => void) => listen<PhonesState>("phones", (event) => heard(event.payload));

/** "4:32" for the time a code has left, and never below zero. */
export function timeLeft(expiresAt: number, now: number): string {
  const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** The dark squares as one path, a run of squares at a time, in units of one square. */
export function squaresPath(rows: string[]): string {
  return rows
    .flatMap((row, y) => [...row.matchAll(/1+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`))
    .join("");
}

import { invoke } from "@tauri-apps/api/core";
import type { OnHandDoor } from "@nurb/workbench/onHand";

/** Signs in at the other app, in the person's own browser. The key stays in the app's keychain. */
export const connect = () => invoke<boolean>("on_hand_connect");
/** Forgets the key and everything nurb found there. */
export const disconnect = () => invoke<void>("on_hand_disconnect");

export const door: OnHandDoor = { connect };

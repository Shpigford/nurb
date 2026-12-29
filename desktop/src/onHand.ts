import { invoke } from "@tauri-apps/api/core";
import type { ListOf, OnHandDoor } from "@nurb/workbench/onHand";

/** Signs in at the other app, in the person's own browser. The key stays in the app's keychain. */
export const connect = () => invoke<boolean>("on_hand_connect");
/** Forgets the key and everything nurb found there. */
export const disconnect = () => invoke<void>("on_hand_disconnect");
/** Sends nurb's own list over, where it waits for a yes. */
export const bring = () => invoke<void>("on_hand_bring");

export const door: OnHandDoor = {
  connect,
  keep: (about: ListOf) => invoke("on_hand_keep", { about }),
  takeOff: (about: ListOf) => invoke("on_hand_take_off", { about }),
  undo: (about: ListOf) => invoke("on_hand_undo", { about }),
};

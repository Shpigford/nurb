import { useSyncExternalStore } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { steer, step, type Cap, type Step } from "@nurb/ui";

// A 3D mouse is read by the shell (spacemouse.rs) and moves the view (steer). What a person
// can choose about it is kept here, and Settings shows it once one has been plugged in.
export const SPEEDS = [
  { value: 0.5, label: "Slow" },
  { value: 1, label: "Normal" },
  { value: 2, label: "Fast" },
];

type SpaceMouse = { seen: boolean; speed: number; reverse: boolean };

const KEY = "nurb-spacemouse";
const listeners = new Set<() => void>();
let mouse = read();

function read(): SpaceMouse {
  let kept: Partial<SpaceMouse> | null = null;
  try {
    kept = JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    // Storage that is locked or unreadable falls back to the defaults.
  }
  return {
    seen: kept?.seen === true,
    speed: SPEEDS.some(({ value }) => value === kept?.speed) ? kept!.speed! : 1,
    reverse: kept?.reverse === true,
  };
}

export function setSpaceMouse(change: Partial<SpaceMouse>) {
  mouse = { ...mouse, ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(mouse));
  } catch {
    // Still applies for this session.
  }
  for (const listener of listeners) listener();
}

export function startSpaceMouse() {
  const speed = () => (mouse.reverse ? -mouse.speed : mouse.speed);
  void listen<Cap>("spacemouse", ({ payload }) => steer(payload, speed()));
  // From the maker's own software on a Mac, which works out the move itself.
  void listen<Step>("spacemouse-step", ({ payload }) => step(payload, speed()));
  const seen = () => { if (!mouse.seen) setSpaceMouse({ seen: true }); };
  void listen("spacemouse-seen", seen);
  // One found before the page was listening.
  invoke<boolean>("spacemouse_seen").then((was) => { if (was) seen(); }, () => {});
}

export function useSpaceMouse(): SpaceMouse {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, () => mouse);
}

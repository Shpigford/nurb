import { useSyncExternalStore } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { steer, step, type Cap, type Step } from "@nurb/ui";

// A 3D mouse is read by the shell (spacemouse.rs) and moves the view (steer). How it feels is
// kept here. Whether it is on is the shell's, which then does not look for one at all. Settings
// shows all of it once one has been plugged in.
export const SPEEDS = [
  { value: 0.5, label: "Slow" },
  { value: 1, label: "Normal" },
  { value: 2, label: "Fast" },
];

type Kept = { seen: boolean; speed: number; reverse: boolean };
type SpaceMouse = Kept & { on: boolean };

const KEY = "nurb-spacemouse";
const listeners = new Set<() => void>();
let mouse: SpaceMouse = { ...read(), on: true };

function read(): Kept {
  let kept: Partial<Kept> | null = null;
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

function change(to: Partial<SpaceMouse>) {
  mouse = { ...mouse, ...to };
  for (const listener of listeners) listener();
}

export function setSpaceMouse(to: Partial<Kept>) {
  change(to);
  try {
    const { seen, speed, reverse } = mouse;
    localStorage.setItem(KEY, JSON.stringify({ seen, speed, reverse }));
  } catch {
    // Still applies for this session.
  }
}

export function turnSpaceMouse(on: boolean) {
  change({ on });
  invoke("set_spacemouse", { on }).catch(() => change({ on: !on }));
}

export function startSpaceMouse() {
  const speed = () => (mouse.reverse ? -mouse.speed : mouse.speed);
  void listen<Cap>("spacemouse", ({ payload }) => steer(payload, speed()));
  // From the maker's own software on a Mac, which works out the move itself.
  void listen<Step>("spacemouse-step", ({ payload }) => step(payload, speed()));
  const seen = () => { if (!mouse.seen) setSpaceMouse({ seen: true }); };
  void listen("spacemouse-seen", seen);
  invoke<{ seen: boolean; on: boolean }>("spacemouse").then((now) => {
    change({ on: now.on });
    if (now.seen) seen();
  }, () => {});
}

export function useSpaceMouse(): SpaceMouse {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, () => mouse);
}

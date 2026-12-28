import { useSyncExternalStore } from "react";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { currentMonitor, getCurrentWindow } from "@tauri-apps/api/window";
import { invoke } from "@tauri-apps/api/core";
import { LogicalSize } from "@tauri-apps/api/dpi";

// The whole window scales, chat, library and parameter panel alike. The 3D view
// keeps its framing, because the canvas fills its box at any zoom, and the
// lettering on a part is geometry, so neither changes. The webview forgets its
// zoom on every launch, so the choice is stored here and applied at startup.
export const TEXT_SIZES = [1, 1.15, 1.3] as const;

const KEY = "nurb-text-size";
const listeners = new Set<() => void>();

export function readTextSize(): number {
  let stored = NaN;
  try {
    stored = Number(localStorage.getItem(KEY));
  } catch {
    // A locked-down webview throws on access; fall back to the default.
  }
  return (TEXT_SIZES as readonly number[]).includes(stored) ? stored : 1;
}

// The layout is drawn for at least the window's minimum in tauri.conf.json, so
// that minimum grows with the zoom, or a small window at 130% would squeeze the
// 3D view behind its own toolbar. Never past the screen, though.
const MIN_WIDTH = 1200;
const MIN_HEIGHT = 640;

async function apply() {
  const size = readTextSize();
  await getCurrentWebview().setZoom(size);
  await invoke("private_zoom", { zoom: size });
  const monitor = await currentMonitor();
  const screen = monitor?.size.toLogical(monitor.scaleFactor);
  await getCurrentWindow().setMinSize(
    new LogicalSize(Math.min(MIN_WIDTH * size, screen?.width ?? Infinity), Math.min(MIN_HEIGHT * size, screen?.height ?? Infinity)),
  );
}

export function setTextSize(size: number) {
  try {
    if (size === 1) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, String(size));
  } catch {
    // Still applies for this session.
  }
  apply().catch(() => {});
  for (const listener of listeners) listener();
}

// One step bigger or smaller, for the keyboard. Stops at either end.
export function stepTextSize(direction: 1 | -1) {
  const at = TEXT_SIZES.indexOf(readTextSize() as (typeof TEXT_SIZES)[number]);
  const next = TEXT_SIZES[Math.min(TEXT_SIZES.length - 1, Math.max(0, at + direction))];
  if (next !== TEXT_SIZES[at]) setTextSize(next);
}

export function startTextSize() {
  if (readTextSize() !== 1) apply().catch(() => {});
}

export function useTextSize(): number {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, readTextSize);
}

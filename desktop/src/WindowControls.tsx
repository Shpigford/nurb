import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import clsx from "clsx";
import { HeaderDivider } from "@nurb/ui";
import { desktopPlatform, isMac, roomForWindowButtons } from "./platform";

export const drawsWindowControls = desktopPlatform === "windows";

// Segoe Fluent Icons on Windows 11, Segoe MDL2 Assets on Windows 10: the glyphs every
// Windows app draws its caption buttons with.
const GLYPH = { minimize: "", maximize: "", restore: "", close: "" };

/** The room the traffic lights take at the left end of the header. The first one stands over the icons of the bar below. In full screen macOS puts them away, and the room goes too. */
export function TrafficLights() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!isMac) return;
    const win = getCurrentWindow();
    const check = () => void win.isFullscreen().then(setFull).catch(() => {});
    check();
    const off = win.onResized(check);
    return () => {
      off.then((fn) => fn()).catch(() => {});
    };
  }, []);
  if (!roomForWindowButtons(desktopPlatform, full)) return null;
  return (
    <>
      <div className="h-full w-[84px] shrink-0" data-tauri-drag-region />
      <HeaderDivider />
    </>
  );
}

/**
 * Minimize, maximize and close at the right end of the header, the way Windows 11
 * apps with their own title bar draw them. Windows only: macOS keeps its traffic lights.
 * `corner` pins them to the window's top right, for screens with no header.
 */
export default function WindowControls({ corner = false }: { corner?: boolean }) {
  const [maximized, setMaximized] = useState(false);
  const snap = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!drawsWindowControls) return;
    const win = getCurrentWindow();
    const check = () => void win.isMaximized().then(setMaximized).catch(() => {});
    check();
    const off = win.onResized(check);
    return () => {
      off.then((fn) => fn()).catch(() => {});
    };
  }, []);

  if (!drawsWindowControls) return null;
  const win = getCurrentWindow();
  const stopSnap = () => {
    if (snap.current) clearTimeout(snap.current);
    snap.current = null;
  };
  const button = "grid h-full w-[46px] place-items-center text-ink transition-colors duration-100";
  const glyph = "font-['Segoe_Fluent_Icons','Segoe_MDL2_Assets'] text-[10px] leading-none";

  return (
    <div
      className={clsx("chrome flex shrink-0 items-stretch", corner ? "fixed top-0 right-0 z-50 h-8" : "h-full")}
      // Buttons, not a place to drag the window from.
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {corner ? null : <HeaderDivider />}
      <button type="button" aria-label="Minimize" title="Minimize" className={clsx(button, "hover:bg-raised")} onClick={() => void win.minimize()}>
        <span className={glyph}>{GLYPH.minimize}</span>
      </button>
      <button
        type="button"
        aria-label={maximized ? "Restore" : "Maximize"}
        title={maximized ? "Restore" : "Maximize"}
        className={clsx(button, "hover:bg-raised")}
        onClick={() => {
          stopSnap();
          void win.toggleMaximize();
        }}
        // Windows 11 opens its snap layouts on a rest over maximize. A window that
        // draws its own buttons gets them by asking for Win+Z, as decorum does.
        onMouseEnter={() => {
          stopSnap();
          snap.current = setTimeout(() => void invoke("show_snap_layouts").catch(() => {}), 620);
        }}
        onMouseLeave={stopSnap}
      >
        <span className={glyph}>{maximized ? GLYPH.restore : GLYPH.maximize}</span>
      </button>
      <button
        type="button"
        aria-label="Close"
        title="Close"
        className={clsx(button, "hover:bg-[#c42b1c] hover:text-white active:bg-[#c42b1cE6]")}
        onClick={() => void win.close()}
      >
        <span className={glyph}>{GLYPH.close}</span>
      </button>
    </div>
  );
}

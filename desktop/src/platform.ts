// What the page does differently on Linux. Read from the user agent, which
// WebKitGTK and WKWebView both fill in before the shell answers anything.

export const isLinux = typeof navigator !== "undefined" && /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);

/** "this Mac" or "this computer". */
export const thisComputer = isLinux ? "this computer" : "this Mac";

/** The OS for the about box and bug reports. Linux already reports its distribution's name. */
export function osLabel(version: string): string {
  return isLinux ? version : `macOS ${version}`;
}

/** A shortcut hint: `⌘N` on a Mac, `Ctrl+N` on Linux. */
export function shortcut(key: string): string {
  return isLinux ? `Ctrl+${key}` : `⌘${key}`;
}

/** macOS paints the window's buttons into the page's header; Linux has a title bar. */
export const trafficLightSpace = !isLinux;

/** The menu bar's shortcuts, which the page binds itself on Linux, where there is no menu bar. */
export function menuAction(event: Pick<KeyboardEvent, "ctrlKey" | "metaKey" | "altKey" | "shiftKey" | "key">): string | null {
  if (!event.ctrlKey || event.metaKey || event.altKey) return null;
  // Shift turns [ and ] into { and }.
  if (event.shiftKey) {
    if (event.key === "{" || event.key === "[") return "previous-tab";
    if (event.key === "}" || event.key === "]") return "next-tab";
    return null;
  }
  switch (event.key.toLowerCase()) {
    case "n":
      return "new-part";
    case "o":
      return "import-folder";
    case "f":
      return "find";
    case ",":
      return "settings";
    case "[":
      return "library";
    case "w":
      return "close-tab";
    default:
      return null;
  }
}

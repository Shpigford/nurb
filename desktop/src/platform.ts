export type DesktopPlatform = "macos" | "windows" | "linux" | "unknown";

export function identifyPlatform(value: string): DesktopPlatform {
  if (/mac/i.test(value)) return "macos";
  if (/win/i.test(value)) return "windows";
  if (/linux/i.test(value)) return "linux";
  return "unknown";
}

export const desktopPlatform = identifyPlatform(typeof navigator === "undefined" ? "" : navigator.platform);
export const isMac = desktopPlatform === "macos";
/** macOS lays its three window buttons over the left end of the header, and puts them away in full screen. */
export const roomForWindowButtons = (platform: DesktopPlatform, fullScreen: boolean) => platform === "macos" && !fullScreen;
/** Where release.sh publishes an update feed entry. On Linux only the AppImage
 * uses it; platform_info says which one is running. */
export const updates = isMac || desktopPlatform === "windows" || desktopPlatform === "linux";

export function shortcut(key: string, platform: DesktopPlatform = desktopPlatform): string {
  return `${platform === "macos" ? "⌘" : "Ctrl+"}${key}`;
}

export function osLabel(platform: DesktopPlatform = desktopPlatform): string {
  return ({ macos: "macOS", windows: "Windows", linux: "Linux", unknown: "System" })[platform];
}

export function systemVersion(version: string, platform: DesktopPlatform = desktopPlatform): string {
  return /windows|macos|linux/i.test(version) ? version : `${osLabel(platform)} ${version}`;
}

export function credentialStore(platform: DesktopPlatform = desktopPlatform): string {
  return platform === "windows" ? "Windows Credential Manager" : platform === "macos" ? "your Mac's Keychain" : platform === "linux" ? "your keyring, or a private file" : "your system credential store";
}

export type PlatformCapabilities = {
  os: string;
  agentSandbox: "seatbelt" | "none";
  workerSandbox: "seatbelt" | "none";
  selfUpdates: boolean;
  /** This is an AppImage on a Linux whose video plugins are too new for it. */
  videosNeedDeb?: boolean;
  /** The build to update to when it isn't this kind: the Intel nurb on a Mac with an Apple chip. */
  updateTarget?: string | null;
};

/** Display the containing directory for either platform's installed application. */
export function applicationFolder(path: string): string {
  if (/\/flatpak run [^ /]+$/.test(path)) return "Flatpak";
  const parts = path.split(/[\\/]/).filter(Boolean);
  const app = parts.findIndex((part) => part.endsWith(".app"));
  const at = app > 0 ? app - 1 : parts.length - 2;
  return at >= 0 ? parts[at] : path;
}

type Keys = { code: string; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; metaKey: boolean };

// The shortcuts the macOS menu bar carries. Windows and Linux draw no menu, so the window's
// keydown answers the same keys. By physical key, so Ctrl+Shift+[ is the same key
// on any layout.
const SHORTCUTS: Record<string, string> = {
  KeyN: "new-part",
  KeyO: "import-folder",
  KeyW: "close-tab",
  "Shift+KeyW": "close-window",
  KeyF: "find",
  Comma: "settings",
  BracketLeft: "library",
  "Shift+BracketLeft": "previous-tab",
  "Shift+BracketRight": "next-tab",
  Equal: "text-bigger",
  "Shift+Equal": "text-bigger",
  Minus: "text-smaller",
  Digit0: "text-reset",
};

export function shortcutAction(e: Keys): string | null {
  if (!e.ctrlKey || e.altKey || e.metaKey) return null;
  return SHORTCUTS[`${e.shiftKey ? "Shift+" : ""}${e.code}`] ?? null;
}

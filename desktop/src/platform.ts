export type DesktopPlatform = "macos" | "windows" | "linux" | "unknown";

export function identifyPlatform(value: string): DesktopPlatform {
  if (/mac/i.test(value)) return "macos";
  if (/win/i.test(value)) return "windows";
  if (/linux/i.test(value)) return "linux";
  return "unknown";
}

export const desktopPlatform = identifyPlatform(typeof navigator === "undefined" ? "" : navigator.platform);
export const isMac = desktopPlatform === "macos";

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
  return platform === "windows" ? "Windows Credential Manager" : platform === "macos" ? "your Mac's Keychain" : "your system credential store";
}

export type PlatformCapabilities = {
  os: string;
  agentSandbox: "seatbelt" | "provider-permissions";
  workerSandbox: "seatbelt" | "none";
};

/** Display the containing directory for either platform's installed application. */
export function applicationFolder(path: string): string {
  const parts = path.split(/[\\/]/).filter(Boolean);
  const app = parts.findIndex((part) => part.endsWith(".app"));
  const at = app > 0 ? app - 1 : parts.length - 2;
  return at >= 0 ? parts[at] : path;
}

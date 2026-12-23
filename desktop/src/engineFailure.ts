import type { DesktopPlatform } from "./platform";

/** What the shell says when the engine or its setup fails. `file` is set when one of nurb's own files is the reason. */
export type EngineFailure = { message: string; file: "missing" | "denied" | null };

export function engineFailure(thrown: unknown): EngineFailure {
  if (thrown && typeof thrown === "object" && "message" in thrown) {
    const { message, file } = thrown as Partial<EngineFailure>;
    return { message: String(message), file: file ?? null };
  }
  return { message: String(thrown), file: null };
}

/** nurb cannot know what took the file, so an antivirus program is only ever a "may". */
export function engineFileWords(file: "missing" | "denied", platform: DesktopPlatform): { title: string; why: string; next: string; help: string | null } {
  const missing = file === "missing";
  const safe = "Your designs are safe. They're kept in a different folder.";
  if (platform !== "windows") {
    return {
      title: missing ? "Part of nurb is missing" : "Part of nurb won't open",
      why: `${missing ? "Something removed a file nurb needs from this computer." : "Something on this computer is blocking a file nurb needs."} ${safe}`,
      next: "Choose Try again. If the file still can't be used, nurb downloads a new copy, which can take a few minutes.",
      help: null,
    };
  }
  return {
    title: missing ? "Part of nurb is missing" : "Windows won't open part of nurb",
    why: `An antivirus program may ${missing ? "have removed" : "be blocking"} a file nurb needs. ${safe}`,
    next: `Look in your antivirus program's history for a file from nurb, such as python.exe, and ${missing ? "restore" : "allow"} it. Then choose Try again. If the file still can't be used, nurb downloads a new copy.`,
    help: "https://nurb.app/windows#antivirus",
  };
}

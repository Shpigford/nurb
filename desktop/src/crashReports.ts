import * as Sentry from "@sentry/browser";
import { invoke } from "@tauri-apps/api/core";

// The shell owns the DSN and the switch, so the page and the Rust side report
// under one setting. A build without a DSN (every debug and source build) sends
// nothing.
type CrashReports = { dsn: string | null; enabled: boolean; release: string };

let enabled = false;

// Paths under a home folder carry the account name, on Windows with one backslash, or two in JSON. A name can have
// spaces there, so it goes up to the next slash, and without one up to the quote.
export function scrub(text: string): string {
  return text
    .replace(/[A-Za-z]:(?:\\+|\/)Users(?:\\+|\/)[^\\/"'\n]+/gi, "~")
    .replace(/\/(?:Users|home)\/[^/"'\s\\]+/g, "~");
}

// Breadcrumbs and Console record clicks, console lines and request URLs, which name a
// person's parts and projects. BrowserSession says the app was opened, which is not a
// crash, and does so past `beforeSend`, with reports turned off too. CultureContext adds
// the time zone and language, which no bug has needed.
const LEFT_OUT = new Set(["Breadcrumbs", "Console", "BrowserSession", "CultureContext"]);

export async function startCrashReports(): Promise<void> {
  const said = await invoke<CrashReports>("crash_reports").catch(() => null);
  if (!said?.dsn) return;
  enabled = said.enabled;
  Sentry.init({
    dsn: said.dsn,
    release: said.release,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    // Counts of what was not sent, which would be sent with reports turned off.
    sendClientReports: false,
    integrations: (defaults) => defaults.filter((integration) => !LEFT_OUT.has(integration.name)),
    // A request to an engine that is restarting fails like this, and the shell
    // already reports the engine dying.
    // The last one is a word to a window that is closing: tauri says it only once its event loop has ended.
    ignoreErrors: [/Load failed/, /Failed to fetch/, /NetworkError/, /failed to send message to the webview/],
    beforeSend: (event) => (enabled ? JSON.parse(scrub(JSON.stringify(event))) : null),
  });
}

export async function readCrashReports(): Promise<boolean> {
  const said = await invoke<CrashReports>("crash_reports");
  return said.enabled;
}

export async function setCrashReports(on: boolean): Promise<void> {
  await invoke("set_crash_reports", { enabled: on });
  enabled = on;
}

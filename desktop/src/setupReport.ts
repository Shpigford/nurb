const REPORT_URL = "https://github.com/Shpigford/nurb/issues/new";
const TRUNCATED = "\n\n[error truncated]";

export const REPORT_URL_MAX_LENGTH = 6_000;

/** The report is a public page, so the name of the person goes out of every path. `home` finds it where the folder isn't in Users or home. */
export function withoutName(text: string, home = ""): string {
  const name = home.split(/[\\/]+/).filter(Boolean).pop()?.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const usual = text.replace(/([\\/](?:Users|home)[\\/]+)[^\\/":\r\n]+/gi, "$1you");
  return name ? usual.replace(new RegExp(`([\\\\/])${name}(?=$|[^\\p{L}\\p{N}_-])`, "giu"), "$1you") : usual;
}

export function setupReportUrl(version: string, said: string, home = ""): string {
  const error = withoutName(said, home);
  const params = new URLSearchParams({
    template: "bug_report.yml",
    surface: "Desktop app",
    version,
    "what-happened": "First-launch setup failed with the error below.",
    steps: "1. Open the app",
    output: error,
  });
  const build = () => `${REPORT_URL}?${params}`;
  if (build().length <= REPORT_URL_MAX_LENGTH) return build();

  // GitHub rejects oversized issue URLs. Find the longest Unicode-safe prefix
  // that still leaves room for every field after URL encoding.
  const characters = Array.from(error);
  let low = 0;
  let high = characters.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    params.set("output", characters.slice(0, middle).join("") + TRUNCATED);
    if (build().length <= REPORT_URL_MAX_LENGTH) low = middle;
    else high = middle - 1;
  }
  params.set("output", characters.slice(0, low).join("") + TRUNCATED);
  return build();
}

export function setupErrorMessage(error: string): string {
  if (error.includes("(os error 4551)")) {
    return "Windows Application Control blocked a file nurb needs (4551), so if your organization manages this PC, ask your IT team to review the block.";
  }
  // The report keeps the addresses and causes after this. Nobody at home can do anything with them.
  if (isOffline(error)) return "Could not reach the internet. Check your connection. nurb goes on by itself when it is back.";
  if (isFull(error)) return "This computer is full, so the setup couldn’t finish. Make some room, then try again.";
  return error;
}

/** And this way when there was no room left. */
const isFull = (error: string) => error.startsWith("This computer is full");

/** provision.rs starts its message this way when a download found no internet. */
export const isOffline = (error: string) => error.startsWith("Could not reach the internet");

const STOPPED = "Something on this computer stopped the setup";

/** What the screen says after setup stopped, and its one button. An update that is ready wins, because it may be the fix. */
export function setupNext(error: string, { update, repeated }: { update?: { failed: boolean }; repeated: boolean }): { button: "update" | "report" | "again"; sentence: string } {
  if (update) {
    return { button: "update", sentence: update.failed ? "The update didn’t finish, so try it once more." : `${STOPPED}, and a newer nurb is ready that may get past it.` };
  }
  // Without internet nobody can send anything, and there is nothing to report.
  if (repeated && !isOffline(error) && !isFull(error)) return { button: "report", sentence: "The setup stopped at the same place again, so send us the report and we’ll look for the reason." };
  const known = setupErrorMessage(error);
  return { button: "again", sentence: known === error ? `${STOPPED}, so try it once more.` : known };
}

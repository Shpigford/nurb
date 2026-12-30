// The extension is spelled out because this module is imported by name from the
// `node --test` suite, which resolves only explicit extensions.
import { pathName } from "./paths.ts";

/** Import each folder nurb 0.x listed. One folder that refuses does not stop the rest. */
export async function importV1Folders(
  folders: string[],
  importOne: (path: string) => Promise<unknown>,
  report: (text: string) => void,
): Promise<number> {
  let imported = 0;
  for (const path of folders) {
    try {
      await importOne(path);
      imported += 1;
    } catch (e) {
      // The folder's own name, with either separator, so a Windows folder is not
      // reported as its whole path.
      report(`${pathName(path)} (${e instanceof Error ? e.message : String(e)})`);
    }
  }
  return imported;
}

export function broughtOver(count: number): string {
  return `Brought over ${count} ${count === 1 ? "project" : "projects"} from nurb 0.x`;
}

export function notBroughtOver(refused: string[]): string {
  const count = refused.length;
  return `${count} ${count === 1 ? "project" : "projects"} from nurb 0.x didn't come over: ${refused.join("; ")}. Choose Folder under Import to try again.`;
}

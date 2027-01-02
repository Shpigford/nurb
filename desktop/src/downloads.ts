import { join } from "@tauri-apps/api/path";
import { invoke } from "@tauri-apps/api/core";
import { exists, writeFile } from "@tauri-apps/plugin-fs";
import { revealItemInDir } from "@tauri-apps/plugin-opener";

/** Keep the nth copy without replacing an earlier download: `bracket 2.3mf`. */
export function numbered(name: string, n: number): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? `${name.slice(0, dot)} ${n}${name.slice(dot)}` : `${name} ${n}`;
}

// A download lands in the system Downloads directory, never over an earlier one.
export async function writeDownload(name: string, blob: Blob): Promise<string> {
  const dir = await invoke<string>("downloads_folder");
  let path = await join(dir, name);
  for (let n = 2; await exists(path); n++) path = await join(dir, numbered(name, n));
  await writeFile(path, new Uint8Array(await blob.arrayBuffer()));
  return path;
}

// Show the download in the system file manager.
export async function saveToDownloads(name: string, blob: Blob): Promise<string> {
  const path = await writeDownload(name, blob);
  await revealItemInDir(path).catch(() => {});
  return "Downloads";
}

// The native command resolves the supported slicer from the local engine and
// confines the exported file to Downloads. The page supplies no executable path.
export async function openInSlicer(name: string, blob: Blob, app: string): Promise<void> {
  await invoke("open_in_slicer", { path: await writeDownload(name, blob), slicer: app });
}

export const showFolder = (path: string) => void revealItemInDir(path).catch(() => {});

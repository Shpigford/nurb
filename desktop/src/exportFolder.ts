import { join } from "@tauri-apps/api/path";
import { openFileDialog } from "./dialogs";
import { exists, mkdir, writeFile } from "@tauri-apps/plugin-fs";
import { revealItemInDir } from "@tauri-apps/plugin-opener";

// One fresh directory for the entire batch. A picked directory can contain earlier exports.
export async function chooseExportFolder(project: string) {
  const parent = await openFileDialog({ title: "Export to folder", directory: true, recursive: true });
  if (!parent) return null;
  let folder = await join(parent, project);
  for (let n = 2; await exists(folder); n++) folder = await join(parent, project + " " + n);
  const created = new Set<string>();
  return {
    async write(name: string, blob: Blob, printer?: string) {
      const dir = printer ? await join(folder, printer) : folder;
      if (!created.has(dir)) {
        await mkdir(dir, { recursive: true });
        created.add(dir);
      }
      await writeFile(await join(dir, name), new Uint8Array(await blob.arrayBuffer()), { createNew: true });
    },
    async finish() {
      await revealItemInDir(folder).catch(() => {});
      return "Saved to " + folder;
    },
  };
}

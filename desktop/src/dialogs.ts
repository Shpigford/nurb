import { invoke } from "@tauri-apps/api/core";
import { open as pluginOpen, type OpenDialogOptions } from "@tauri-apps/plugin-dialog";
import { isMac } from "./platform";

export function openFileDialog<T extends OpenDialogOptions>(
  options?: T,
): Promise<T["multiple"] extends true ? string[] | null : string | null>;
export function openFileDialog(
  options: OpenDialogOptions = {},
): Promise<string | string[] | null> {
  if (!isMac) {
    return pluginOpen(options);
  }
  const extensions = (options.filters ?? []).flatMap((filter) => filter.extensions);
  return invoke<string | string[] | null>("open_macos_panel", {
    options: {
      title: options.title,
      extensions,
      multiple: Boolean(options.multiple),
      directory: Boolean(options.directory),
      recursive: Boolean(options.recursive),
      defaultPath: options.defaultPath,
    },
  });
}

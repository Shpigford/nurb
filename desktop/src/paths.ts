/**
 * The last segment of a path, on either machine.
 *
 * Paths reach the page from the Rust side built with the operating system's own
 * separator, so on Windows a folder is `C:\Users\...\projects\<id>` with no forward
 * slash at all, and splitting on "/" alone returns the whole path. A Windows path can
 * also hold a forward slash when it comes from a slicer's settings or a pasted value,
 * so both separators count.
 */
export function pathName(path: string): string {
  const parts = path.split(/[\\/]/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : path;
}

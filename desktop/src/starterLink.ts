// "Open in nurb" beside a starter on nurb.app arrives as nurb://starter/<name>. Any web page can
// send one, so the name is all that is read, and the dialog holds it against the engine's own list.

export const isStarterLink = (link: string) => /^nurb:\/\/starter(?![a-z0-9_-])/i.test(link);

/** The name in the link, or null for anything but a plain one. */
export function starterNamed(link: string): string | null {
  return /^nurb:\/\/starter\/([a-z][a-z0-9_]{0,63})\/?$/.exec(link)?.[1] ?? null;
}

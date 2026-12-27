/** Part id to when the build it was last seen with was finished. A newer nurb that looks at an old build again keeps that time, so it is no news. */
export type Seen = Map<string, string>;
type Built = { id: string; project_id: string; build?: { id: string; finished_at?: string | null } | null };

export const seenNow = (parts: Built[]): Seen => new Map(parts.map((part) => [part.id, part.build?.finished_at ?? ""]));

/**
 * The parts whose build came to an end since `before`, of the project somebody has open and no other: nurb works on
 * several projects at once, and a note about one of them says nothing to somebody who is busy with another.
 */
export const finished = <P extends Built>(parts: P[], before: Seen, open: string | null): P[] =>
  parts.filter((part) => {
    const last = before.get(part.id);
    return part.project_id === open && !!part.build?.finished_at && last !== undefined && last !== part.build.finished_at;
  });

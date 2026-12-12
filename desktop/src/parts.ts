import type { LibraryPart, ProjectSummary } from "@nurb/workbench/api";

// The part is the unit and the project is a folder. A project the person never
// named is invisible: it holds one part, and the library shows the part alone.

/** rail_bracket is Rail bracket wherever a part is spoken of: on a card, in the activity pod. */
export function titleCase(name: string): string {
  const spoken = name.replace(/_/g, " ");
  return spoken.charAt(0).toUpperCase() + spoken.slice(1);
}

/** The rail's Projects section: the folders, alphabetized by name. */
export function folders(projects: ProjectSummary[]): ProjectSummary[] {
  return projects
    .filter((project) => project.folder)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base", numeric: true }));
}

/**
 * The folder a typed name already belongs to, ignoring case and stray spaces, so a
 * second "Desk organizer" opens the first instead of making a twin beside it.
 */
export function folderNamed(projects: ProjectSummary[], name: string): ProjectSummary | undefined {
  const wanted = name.trim();
  return projects.find(
    (project) => project.folder && project.name.trim().localeCompare(wanted, undefined, { sensitivity: "base" }) === 0,
  );
}

/** Parts that are not archived. */
export function activeParts<T extends { archived?: boolean }>(parts: T[]): T[] {
  return parts.filter((part) => !part.archived);
}

/** Parts that are archived. */
export function archivedParts<T extends { archived?: boolean }>(parts: T[]): T[] {
  return parts.filter((part) => Boolean(part.archived));
}

/**
 * One folder's cards, from the list the library already holds. Reading the project
 * instead would wait out a running build, and the shelf would look empty meanwhile.
 */
export function partsIn<T extends { project_id: string }>(parts: T[], projectId: string | null): T[] {
  return parts.filter((part) => part.project_id === projectId);
}

export type MoveTarget = { id: string; name: string; parts: number };

/** Where a part can go: every folder except the one already holding it. */
export function moveTargets(
  projects: ProjectSummary[],
  part: { project_id: string } | null,
): MoveTarget[] {
  return folders(projects)
    .filter((project) => project.id !== part?.project_id)
    .map((project) => ({ id: project.id, name: project.name, parts: project.parts }));
}

export type LibrarySort = "built" | "name";

type Sortable = {
  name: string;
  title?: string | null;
  source?: string | null;
  build?: { finished_at: string | null } | null;
};
const cardName = (part: Sortable) => part.title ?? titleCase(part.name);
const builtAt = (part: Sortable) => part.build?.finished_at ?? "";

/** Described and not written yet: the engine makes the row on the first prompt. */
export const isDraft = (part: { source?: string | null }) => part.source === null;

/** Search reads the name on the card as well as the slug, so "reward chart" finds reward_chart. */
export function matchesSearch(part: Sortable, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return [part.name, cardName(part)].some((name) => name.toLowerCase().includes(needle));
}

/**
 * Drafts first, since a part just started is the one being looked for; then the
 * newest build first and never-built last, or by the name on the card.
 */
export function sortParts<T extends Sortable>(parts: T[], sort: LibrarySort): T[] {
  return [...parts].sort((a, b) =>
    isDraft(a) !== isDraft(b)
      ? Number(isDraft(b)) - Number(isDraft(a))
      : sort === "built" && builtAt(a) !== builtAt(b)
        ? builtAt(b).localeCompare(builtAt(a))
        : cardName(a).localeCompare(cardName(b)),
  );
}

/** A card in the library's grid: a part, or a project standing for its parts. */
export type LibraryCard = Sortable &
  ({ kind: "part"; part: LibraryPart } | { kind: "project"; summary: ProjectSummary; held: LibraryPart[] });

/**
 * The grid's cards. Given the projects to group, each is one card in place of its
 * parts, the way an assembly's card stands for its pieces, and sorts by its newest
 * build so the one being worked on comes first. Without them every part is a card.
 */
export function libraryCards(
  found: LibraryPart[],
  projects: ProjectSummary[] | null,
  allParts: LibraryPart[],
  sort: LibrarySort,
): LibraryCard[] {
  const cards: LibraryCard[] = (projects ? found.filter((p) => !p.folder) : found).map((part) => ({
    kind: "part",
    part,
    name: part.name,
    title: part.title,
    source: part.source,
    build: part.build,
  }));
  if (!projects?.length) return sortParts(cards, sort);
  const byProject = new Map<string, LibraryPart[]>();
  for (const part of allParts) {
    if (part.archived || part.assembly || !part.folder) continue;
    const group = byProject.get(part.project_id);
    if (group) group.push(part);
    else byProject.set(part.project_id, [part]);
  }
  for (const summary of projects) {
    const held = sortParts(byProject.get(summary.id) ?? [], "built");
    const newest = held.reduce((latest, part) => builtAt(part) > latest ? builtAt(part) : latest, "") || null;
    cards.push({ kind: "project", summary, held, name: summary.name, title: summary.name, source: "", build: { finished_at: newest } });
  }
  return sortParts(cards, sort);
}

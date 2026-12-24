import type { HardwareItem } from "@nurb/ui";
import catalog from "../../engine/src/nurb/hardware.json" with { type: "json" };

export { catalog };

export const hardwareTypes = {
  screw: "Screws",
  insert: "Heat-set inserts",
  nut: "Nuts",
  washer: "Washers",
  magnet: "Magnets",
  bearing: "Bearings",
  pin: "Dowel pins & rods",
  oring: "O-rings",
  bumper: "Rubber bumpers",
  zip_tie: "Zip ties",
  ...Object.fromEntries(Object.entries(catalog.parts).map(([key, [title]]) => [key, title])),
};

// A magnet is saved as 6x3 and a zip tie as 3.6, so what they are sold in is said once, at the end.
const IN_MM = new Set(["magnet", "bumper", "zip_tie", "pin"]);

/** The sizes of one kind, for its row. */
export function sizesLine(kind: string, sizes: string[]) {
  const mm = IN_MM.has(kind);
  return sizes.map((size) => (mm ? size.replace(/x/gi, " × ") : size)).join(" · ") + (mm && sizes.length ? " mm" : "");
}

const normalize = (s: string) => s.toLowerCase().replace(/×/g, "x").replace(/[\s-]/g, "");
const bySize = new Intl.Collator("en", { numeric: true });

export function groupHardware(items: HardwareItem[], query: string) {
  const terms = query.split(/\s+/).map(normalize).filter(Boolean);
  const groups = Object.entries(hardwareTypes).flatMap(([kind, title]) => {
    const rows = items.filter((item) => {
      if (item.kind !== kind) return false;
      const text = normalize(`${title} ${item.name} ${item.size}`);
      return terms.every((term) => text.includes(term));
    });
    if (!rows.length) return [];
    rows.sort((a, b) => bySize.compare(a.name, b.name));
    const sizes = [...new Set(rows.map((row) => row.size))];
    return [{ kind, title, rows, sizes }];
  });
  return { groups, searching: terms.length > 0 };
}

// Prefer a confirmed sign-in. Some CLIs can run even when their status check fails.
export function photoAgent<T extends { id: string; loggedIn: boolean | null }>(agents: T[]) {
  for (const status of [true, null]) {
    const available = agents.filter((agent) => agent.loggedIn === status);
    if (available.length) {
      for (const id of ["codex", "antigravity", "claude"]) {
        const match = available.find((agent) => agent.id === id);
        if (match) return match;
      }
      return available[0];
    }
  }
}

// Keep only one request's images in memory. The engine deduplicates all rows together.
export async function scanPhotos(paths: string[], read: (batch: string[], offset: number) => Promise<unknown[]>) {
  const rows: unknown[] = [];
  const failed: string[] = [];
  const batchSize = 4;
  for (let offset = 0; offset < paths.length; offset += batchSize) {
    const batch = paths.slice(offset, offset + batchSize);
    try {
      rows.push(...await read(batch, offset));
    } catch (error) {
      failed.push(...batch.map((path) => path.split(/[\\/]/).pop()!));
      if (failed.length === paths.length) throw error;
    }
  }
  return { rows, failed };
}

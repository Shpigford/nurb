// The parts open in the window, one tab each. A tab names its part by container
// and name; a part that is its own container, or a new part in a folder that has
// no row yet, has no name to give, so `part` is null there.
export type Tab = { projectId: string; part: string | null };

// `active` is the tab the workspace shows. The library is not a tab, so it is
// null only when nothing is open.
export type Tabs = { open: Tab[]; active: number | null };

export const NO_TABS: Tabs = { open: [], active: null };

const same = (a: Tab, b: Tab) => a.projectId === b.projectId && a.part === b.part;

/** Brings the part's tab forward, opening one after the others when it has none. */
export function openTab(tabs: Tabs, tab: Tab): Tabs {
  const at = tabs.open.findIndex((open) => same(open, tab));
  if (at >= 0) return at === tabs.active ? tabs : { ...tabs, active: at };
  return { open: [...tabs.open, tab], active: tabs.open.length };
}

/**
 * The workspace moved to another part in place (the header's part switcher, a draft
 * getting its name, a part moved into a folder), and the active tab goes with it.
 * When that part already has a tab of its own, that tab is the one kept.
 */
export function settleActive(tabs: Tabs, tab: Tab): Tabs {
  const { open, active } = tabs;
  if (active === null) return openTab(tabs, tab);
  if (same(open[active], tab)) return tabs;
  const at = open.findIndex((other) => same(other, tab));
  if (at < 0) return { open: open.map((other, i) => (i === active ? tab : other)), active };
  return { open: open.filter((_, i) => i !== active), active: at > active ? at - 1 : at };
}

/** Closing the active tab shows the one that slides into its place, else the one before it. */
export function closeTab(tabs: Tabs, index: number): Tabs {
  const open = tabs.open.filter((_, i) => i !== index);
  if (!open.length) return NO_TABS;
  const { active } = tabs;
  if (active === null) return { open, active };
  if (index < active) return { open, active: active - 1 };
  if (index === active) return { open, active: Math.min(index, open.length - 1) };
  return { open, active };
}

/** Wraps around at either end, the way every browser does. */
export function stepTab(tabs: Tabs, by: 1 | -1): Tabs {
  if (!tabs.open.length) return tabs;
  const from = tabs.active ?? (by > 0 ? -1 : 0);
  return { ...tabs, active: (from + by + tabs.open.length) % tabs.open.length };
}

/** Moves a tab to the part's new name. A draft's tab has no name yet, so `was` is null for it. */
export function renameInTabs(tabs: Tabs, projectId: string, was: string | null, name: string): Tabs {
  const at = tabs.open.findIndex((tab) => same(tab, { projectId, part: was }));
  if (at < 0) return tabs;
  const dup = tabs.open.findIndex((tab) => same(tab, { projectId, part: name }));
  if (dup < 0) return { ...tabs, open: tabs.open.map((tab, i) => (i === at ? { projectId, part: name } : tab)) };
  // A tab already open under the new name is the same part now, so one of them goes.
  const closed = closeTab(tabs, at);
  return tabs.active === at ? { ...closed, active: dup > at ? dup - 1 : dup } : closed;
}

/** Closes every tab whose container is gone. */
export function keepProjects(tabs: Tabs, alive: (projectId: string) => boolean): Tabs {
  let next = tabs;
  for (let i = tabs.open.length - 1; i >= 0; i--) {
    if (!alive(tabs.open[i].projectId)) next = closeTab(next, i);
  }
  return next;
}

const KEY = "nurb.tabs";

export function readTabs(): Tabs {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!Array.isArray(saved?.open)) return NO_TABS;
    const open: Tab[] = saved.open.filter(
      (tab: Tab) => typeof tab?.projectId === "string" && (tab.part === null || typeof tab.part === "string"),
    );
    const active = typeof saved.active === "number" && saved.active < open.length ? saved.active : open.length ? 0 : null;
    return { open, active };
  } catch {
    return NO_TABS;
  }
}

export function writeTabs(tabs: Tabs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tabs));
  } catch {
    // A locked storage is not a reason to lose the tabs this run.
  }
}

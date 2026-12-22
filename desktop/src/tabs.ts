// What is open in the window, one tab per project. A part on its own is its project,
// so its tab is the part. A folder keeps its conversations in the same tab,
// and `part` is whichever of its parts is on screen, or null for the folder's
// own overview. A part on its own has no name to give, so `part` is null there.
export type Tab = { projectId: string; part: string | null };

// `active` is the tab the workspace shows. The library is not a tab, so it is
// null only when nothing is open.
export type Tabs = { open: Tab[]; active: number | null };

export const NO_TABS: Tabs = { open: [], active: null };

const same = (a: Tab, b: Tab) => a.projectId === b.projectId;

/** Brings the project's tab forward on this part, opening one after the others when it has none. */
export function openTab(tabs: Tabs, tab: Tab): Tabs {
  const at = tabs.open.findIndex((open) => same(open, tab));
  if (at < 0) return { open: [...tabs.open, tab], active: tabs.open.length };
  if (at === tabs.active && tabs.open[at].part === tab.part) return tabs;
  return { open: tabs.open.map((open, i) => (i === at ? tab : open)), active: at };
}

/** Adds the project's tab after the others and stays where the person is. */
export function addTab(tabs: Tabs, tab: Tab): Tabs {
  return tabs.open.some((open) => same(open, tab)) ? tabs : { open: [...tabs.open, tab], active: tabs.active ?? 0 };
}

/**
 * The workspace moved in place (the folder's strip, the header's part switcher, a
 * draft getting its name, a part moved into a folder), and the active tab goes with
 * it. When that project already has a tab of its own, that tab is the one kept.
 */
export function settleActive(tabs: Tabs, tab: Tab): Tabs {
  const { open, active } = tabs;
  if (active === null) return openTab(tabs, tab);
  if (same(open[active], tab)) {
    return open[active].part === tab.part ? tabs : { open: open.map((other, i) => (i === active ? tab : other)), active };
  }
  const at = open.findIndex((other) => same(other, tab));
  if (at < 0) return { open: open.map((other, i) => (i === active ? tab : other)), active };
  const kept = open.map((other, i) => (i === at ? tab : other)).filter((_, i) => i !== active);
  return { open: kept, active: at > active ? at - 1 : at };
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

export function renameInTabs(tabs: Tabs, projectId: string, was: string | null, name: string): Tabs {
  const at = tabs.open.findIndex((tab) => tab.projectId === projectId && tab.part === was);
  if (at < 0) return tabs;
  return { ...tabs, open: tabs.open.map((tab, i) => (i === at ? { projectId, part: name } : tab)) };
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
    const valid: Tab[] = saved.open.filter(
      (tab: Tab) => typeof tab?.projectId === "string" && (tab.part === null || typeof tab.part === "string"),
    );
    // Tabs saved when a folder's parts each had one fold into the first of them.
    const open = valid.filter((tab, i) => valid.findIndex((other) => same(other, tab)) === i);
    const was = valid[saved.active];
    const at = was ? open.findIndex((tab) => same(tab, was)) : -1;
    const active = at >= 0 ? at : open.length ? 0 : null;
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

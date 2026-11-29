import clsx from "clsx";
import { Icon } from "@nurb/ui";

export type TabView = {
  key: string;
  label: string;
  thumbnail: string | null;
  // A turn is running in this part's conversation.
  busy: boolean;
  // A turn finished while the part was out of sight.
  unseen: boolean;
};

// macOS centres the window's buttons in this height through trafficLightPosition
// in tauri.conf.json, so the two change together.
const TAB_STRIP_HEIGHT = 40;
// Every screen under the strip keeps the stage's 16 of air below it.
export const STAGE_TOP = TAB_STRIP_HEIGHT + 16;

/**
 * The window's title bar: the library, then one tab per open part. macOS paints
 * the window's buttons over its left end, and the bare strip drags the window.
 */
export default function TabStrip({
  tabs,
  active,
  libraryActive,
  onLibrary,
  onSelect,
  onClose,
  onNewPart,
}: {
  tabs: TabView[];
  active: number | null;
  libraryActive: boolean;
  onLibrary: () => void;
  onSelect: (index: number) => void;
  onClose: (index: number) => void;
  onNewPart: () => void;
}) {
  return (
    <div
      data-tauri-drag-region
      role="tablist"
      aria-label="Open parts"
      style={{ height: TAB_STRIP_HEIGHT }}
      className="chrome fixed inset-x-0 top-0 z-40 flex items-center gap-1 border-b border-line bg-raised pr-3 pl-[88px]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={libraryActive}
        title="Library (⌘[)"
        onClick={onLibrary}
        className={clsx(
          "mono-label flex h-[30px] shrink-0 items-center rounded-[6px] border px-3 transition-colors",
          libraryActive
            ? "border-panel-edge bg-ground text-ink shadow-control"
            : "border-transparent text-muted hover:text-ink",
        )}
      >
        Library
      </button>
      {tabs.length ? <div className="mx-1 h-[18px] w-px shrink-0 bg-line" /> : null}
      <div className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none]" data-tauri-drag-region>
        {tabs.map((tab, i) => {
          const selected = !libraryActive && i === active;
          return (
            <div
              key={tab.key}
              className={clsx(
                "group flex h-[30px] w-[188px] min-w-[72px] shrink items-center gap-2 rounded-[6px] border pr-1 pl-2.5 transition-colors",
                selected
                  ? "border-panel-edge bg-ground text-ink shadow-control"
                  : "border-transparent text-ink-soft hover:bg-ground/60",
              )}
            >
              <button
                type="button"
                role="tab"
                aria-selected={selected}
                title={tab.label}
                onClick={() => onSelect(i)}
                onAuxClick={(e) => {
                  if (e.button === 1) onClose(i);
                }}
                className="flex h-full min-w-0 flex-1 items-center gap-2 text-left"
              >
                {tab.thumbnail ? (
                  <img src={tab.thumbnail} alt="" className="size-4 shrink-0 object-contain" />
                ) : (
                  <Icon name="box" className="shrink-0 text-faint" />
                )}
                <span className={clsx("min-w-0 flex-1 truncate text-[13px]", selected ? "font-semibold" : "font-medium")}>
                  {tab.label}
                </span>
              </button>
              {tab.busy || tab.unseen ? (
                <span
                  className={clsx(
                    "size-[7px] shrink-0 rounded-full group-hover:hidden",
                    tab.busy ? "bg-accent motion-safe:animate-pulse" : "bg-pass",
                  )}
                  title={tab.busy ? "Working" : "New reply"}
                  aria-label={tab.busy ? "Working" : "New reply"}
                />
              ) : null}
              <button
                type="button"
                aria-label={`Close ${tab.label}`}
                title="Close tab (⌘W)"
                onClick={() => onClose(i)}
                className={clsx(
                  "size-5 shrink-0 place-items-center rounded-[3px] text-muted hover:bg-raised hover:text-ink",
                  selected && !tab.busy && !tab.unseen ? "grid" : "hidden group-hover:grid",
                )}
              >
                <Icon name="xmark" />
              </button>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        aria-label="New part"
        title="New part (⌘N)"
        onClick={onNewPart}
        className="grid size-[30px] shrink-0 place-items-center rounded-[6px] text-muted transition-colors hover:bg-ground/60 hover:text-ink"
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}

import { shortcut } from "./platform";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { HeaderDivider, Icon, useIsDark } from "@nurb/ui";

export type TabView = {
  key: string;
  label: string;
  // The part exists, so its name can change.
  renamable: boolean;
  // A project's tab, which holds all its parts and shows whichever is on screen.
  folder: boolean;
  // That project is a system.
  system: boolean;
  // The open part, when it is the only one in its project and so nothing else on the page names it.
  only: string | null;
  // The part's last render, or null until it has one.
  thumbnail: string | null;
  // A turn is running in this part's conversation.
  busy: boolean;
  // A turn finished while the part was out of sight.
  unseen: boolean;
};

export type HeaderTabsProps = {
  tabs: TabView[];
  // The tab on screen, or null while no part or project is.
  active: number | null;
  onSelect: (index: number) => void;
  onClose: (index: number) => void;
  onNewPart: () => void;
  onRename: (index: number, name: string) => void;
};

// The accent rule under the tab on screen.
const Rule = () => <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />;

/**
 * What is open, as cells of the floating header: one cell per part on
 * its own or per project, then a new part. Each cell ends in a divider, like every other header cell. Tabs
 * give up their width first, with their names shortened, the one on screen last. Only when every one is at its
 * smallest do they scroll, and a fade marks each side that has more.
 */
export default function HeaderTabs({ tabs, active, onSelect, onClose, onNewPart, onRename }: HeaderTabsProps) {
  const [renaming, setRenaming] = useState<string | null>(null);
  const dark = useIsDark();
  const strip = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });

  // Which ends have tabs out of sight, rechecked on scroll, on resize and as tabs come and go.
  const showActive = useRef(() => {});
  showActive.current = () => {
    if (active !== null) strip.current?.children[active]?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  };
  const measure = () => {
    const el = strip.current;
    if (!el) return;
    const before = el.scrollLeft > 1;
    const after = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setMore((was) => (was.before === before && was.after === after ? was : { before, after }));
  };
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      // Buttons that come to the right of the tabs take their room, and the open one is the last to give it up.
      showActive.current();
      measure();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(measure, [tabs.length]);

  // The tab on screen is never the one scrolled out of sight, until somebody scrolls the tabs themselves.
  const byHand = useRef(false);
  useEffect(() => {
    byHand.current = false;
    showActive.current();
  }, [active, tabs.length]);
  const onHand = () => {
    byHand.current = true;
  };
  const onScroll = () => {
    measure();
    // While a part loads, the buttons beside the tabs go and come back, sometimes within one frame. The
    // tabs lose their place in it, and no size has changed for the observer to see.
    if (!byHand.current) showActive.current();
  };

  const fade = (edge: string) => `transparent, black ${edge}`;
  const mask =
    more.before || more.after
      ? `linear-gradient(to right, ${more.before ? fade("48px") : "black, black"}, ${more.after ? "black calc(100% - 48px), transparent" : "black"})`
      : undefined;

  return (
    <div role="tablist" aria-label="Open parts and projects" className="flex h-full min-w-0 shrink items-stretch">
      <div
        ref={strip}
        onScroll={onScroll}
        onWheel={onHand}
        onTouchMove={onHand}
        style={{ maskImage: mask }}
        className="flex min-w-0 items-stretch overflow-x-auto [scrollbar-width:none]"
      >
        {tabs.map((tab, i) => {
          const selected = i === active;
          // Only a tab that shows something at its end makes room for it.
          const trailing = selected || tab.busy || tab.unseen;
          const close = (
            <button
              type="button"
              aria-label={`Close ${tab.label}`}
              title={`Close tab (${shortcut("W")})`}
              onClick={() => onClose(i)}
              className="chrome grid size-5 shrink-0 place-items-center rounded-[3px] text-muted hover:bg-raised hover:text-ink"
            >
              <Icon name="xmark" />
            </button>
          );
          return (
            // At its smallest, a tab is its picture, and the title says the name. One without a picture keeps some of its name.
            // Scrolled into sight, it stops clear of the fade.
            <div
              key={tab.key}
              className={clsx(
                "group relative flex h-full scroll-mx-12 items-center",
                renaming === tab.key ? "shrink-0" : selected ? "min-w-[132px] shrink" : clsx("shrink-[4]", trailing ? "min-w-[84px]" : tab.thumbnail || tab.folder ? "min-w-[54px]" : "min-w-[72px]"),
              )}
            >
              {renaming === tab.key ? (
                <RenameInput
                  name={tab.label}
                  onDone={(name) => {
                    setRenaming(null);
                    if (name && name !== tab.label) onRename(i, name);
                  }}
                />
              ) : (
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  // The active tab is where the part's name lives, so clicking it renames.
                  // A project's tab goes back to its overview instead.
                  title={selected && tab.renamable ? "Rename this part" : selected && tab.folder ? `Overview of ${tab.label}` : tab.label}
                  onClick={() => (selected && tab.renamable ? setRenaming(tab.key) : onSelect(i))}
                  onAuxClick={(e) => {
                    if (e.button === 1) onClose(i);
                  }}
                  className={clsx(
                    "chrome flex h-full min-w-0 flex-1 items-center justify-center gap-2 pl-3.5 transition-colors",
                    trailing ? "pr-2" : "pr-3",
                    tab.only ? "max-w-[320px]" : "max-w-[240px]",
                    // The whole tab is one hover target, so reaching for the close button keeps the name lit.
                    selected ? "text-ink" : "text-muted group-hover:text-ink",
                  )}
                >
                  {tab.thumbnail ? (
                    // The engine renders a picture for each ground, like the library's cards.
                    <img
                      src={dark ? `${tab.thumbnail}&theme=dark` : tab.thumbnail}
                      alt=""
                      className={clsx("size-5 shrink-0 object-contain", !selected && "opacity-80 group-hover:opacity-100")}
                    />
                  ) : tab.folder ? (
                    <span className={clsx("grid size-5 shrink-0 place-items-center", !selected && "opacity-80 group-hover:opacity-100")}>
                      <Icon name={tab.system ? "system" : "folder"} />
                    </span>
                  ) : null}
                  <Name
                    text={tab.label}
                    className={clsx(
                      "decoration-line underline-offset-4",
                      selected && !tab.only ? "font-medium" : "font-normal",
                      selected && tab.only && "text-muted",
                      selected && tab.renamable && "hover:underline",
                    )}
                  />
                  {tab.only ? (
                    <>
                      <span aria-hidden="true" className="text-label font-normal text-faint">/</span>
                      <Name text={tab.only} className={selected ? "font-medium" : "font-normal"} />
                    </>
                  ) : null}
                </button>
              )}
              {trailing ? (
                <span className="mr-3 grid size-5 shrink-0 place-items-center">
                  {selected ? (
                    close
                  ) : (
                    <>
                      <span
                        aria-label={tab.busy ? "Working" : "New reply"}
                        className={clsx(
                          "col-start-1 row-start-1 size-1.5 rounded-full group-hover:invisible",
                          tab.busy ? "bg-accent motion-safe:animate-pulse" : "bg-ink",
                        )}
                      />
                      <span className="invisible col-start-1 row-start-1 group-hover:visible">{close}</span>
                    </>
                  )}
                </span>
              ) : (
                // A plain tab keeps its width, so its close button covers the end of the name on hover.
                <span className="invisible absolute top-1/2 right-2 -translate-y-1/2 bg-ground shadow-[-10px_0_8px_var(--color-ground)] group-hover:visible">
                  {close}
                </span>
              )}
              {selected ? <Rule /> : null}
              {/* The last tab's divider sits outside the scroll, so the edge stays drawn. */}
              {i < tabs.length - 1 ? <HeaderDivider /> : null}
            </div>
          );
        })}
      </div>
      {tabs.length ? <HeaderDivider /> : null}
      <button
        type="button"
        aria-label="New part"
        title={`New part (${shortcut("N")})`}
        onClick={onNewPart}
        className="chrome grid h-full w-12 shrink-0 place-items-center text-muted transition-colors hover:text-ink"
      >
        <Icon name="plus" />
      </button>
      <HeaderDivider />
    </div>
  );
}

/** A name that shortens with its tab, and is gone rather than cut in the middle of its first letter. The hidden one gives the tab its width. */
function Name({ text, className }: { text: string; className: string }) {
  return (
    <span className={clsx("text-label relative min-w-0 overflow-hidden", className)}>
      <span className="invisible whitespace-nowrap">{text}</span>
      {/* It asks for 25 px, or for all of itself when it is shorter. Without that room it wraps under the first line, where nothing shows. */}
      <span className="absolute inset-0 flex flex-wrap content-start overflow-hidden">
        <span className="h-full w-0" />
        <span className="max-w-max min-w-0 flex-[1_1_25px] truncate">{text}</span>
      </span>
    </span>
  );
}

function RenameInput({ name, onDone }: { name: string; onDone: (name: string | null) => void }) {
  const [draft, setDraft] = useState(name);
  // Escape and the blur that follows it must not both finish.
  const done = useRef(false);
  const finish = (next: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(next);
  };
  return (
    <input
      autoFocus
      aria-label={`Rename ${name}`}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => finish(draft.trim() || null)}
      onKeyDown={(e) => {
        // 229 is a key that an input method takes, like the Enter that picks Japanese characters.
        if (e.keyCode === 229) return;
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") finish(null);
      }}
      className="text-label my-auto mr-9 ml-3 h-7 w-[180px] rounded-[2px] border border-accent bg-ground px-1 text-ink focus:outline-none"
    />
  );
}

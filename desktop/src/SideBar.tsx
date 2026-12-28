import type { ReactNode } from "react";
import clsx from "clsx";
import { Icon, type IconName } from "@nurb/ui";

export type Place = {
  id: string;
  /** Up to about ten letters: it stands on one line, 76 wide. */
  label: string;
  icon: IconName;
  /** Stands in for the icon, 22 high. */
  picture?: ReactNode;
  /** The shortcut, as it is written on this computer. */
  keys?: string;
  /** What needs a look there. Puts a dot on it. */
  problem?: string;
  onGo: () => void;
};

/**
 * The bar on the left: every place in nurb that isn't something open. It stands beside each screen and
 * never goes away, so the way to a place is the same from everywhere. What is open is in the tabs at the top.
 * The app has it once, over all screens, so the keyboard stays on it when the screen behind it changes.
 *
 * A place that has nothing to show yet is left out of the list. Seven places fit in the smallest window.
 */
export default function SideBar({ places, last, at }: {
  places: Place[];
  /** The one at the bottom. */
  last: Place;
  /** Where the person is, or null while an open part or project is on screen. */
  at: string | null;
}) {
  const item = ({ id, label, icon, picture, keys, problem, onGo }: Place) => {
    const said = problem ? `${problem[0].toUpperCase()}${problem.slice(1)}` : label;
    return (
      <button
        key={id}
        type="button"
        aria-current={at === id ? "page" : undefined}
        aria-label={problem ? `${label}, ${problem}` : undefined}
        title={keys ? `${said} (${keys})` : said}
        onClick={onGo}
        className={clsx(
          "flex h-[72px] w-full shrink-0 cursor-default flex-col items-center justify-center gap-[7px] rounded-[8px] text-[13px] leading-[17px] transition-colors",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          at === id ? "bg-raised font-semibold text-ink" : "font-medium text-ink-soft hover:bg-raised/60 hover:text-ink",
        )}
      >
        <span className="relative flex h-[22px] items-center">
          {picture ?? <Icon name={icon} className="size-[22px]!" strokeWidth={1} />}
          {problem ? <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-fail" /> : null}
        </span>
        {label}
      </button>
    );
  };
  return (
    <nav
      aria-label="Places"
      className="panel chrome fixed top-[84px] bottom-4 left-4 z-20 flex w-[86px] flex-col gap-1 p-1"
      data-tauri-drag-region
    >
      {places.map(item)}
      <div className="flex-1" data-tauri-drag-region />
      {item(last)}
    </nav>
  );
}

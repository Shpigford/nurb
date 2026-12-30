import type { ReactNode } from "react";
import clsx from "clsx";
import { Icon, type IconName } from "@nurb/ui";

export type Place = {
  id: string;
  /** Up to about eight letters: it stands on one line, 40 wide. */
  label: string;
  icon: IconName;
  /** Stands in for the icon, 19 high. */
  picture?: ReactNode;
  /** The shortcut, as it is written on this computer. */
  keys?: string;
  /** What needs a look there. Puts a dot on it. */
  problem?: string;
  /** Nobody has been there yet. */
  fresh?: boolean;
  onGo: () => void;
};

/**
 * The bar on the left: every place in nurb that isn't something open. It stands beside each screen and
 * never goes away, so the way to a place is the same from everywhere. What is open is in the tabs at the top.
 * The app has it once, over all screens, so the keyboard stays on it when the screen behind it changes.
 *
 * It is part of the window's frame and no panel: small, straight on the ground, and only the place somebody is in stands out.
 *
 * A place that has nothing to show yet is left out of the list. Eight places fit in the smallest window.
 */
export default function SideBar({ places, last, at }: {
  places: Place[];
  /** The ones at the bottom. */
  last: Place[];
  /** Where the person is, or null while an open part or project is on screen. */
  at: string | null;
}) {
  const item = ({ id, label, icon, picture, keys, problem, fresh, onGo }: Place) => {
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
          "flex w-full shrink-0 cursor-default flex-col items-center gap-0.5 rounded-[8px] text-[10.5px] leading-[13px] whitespace-nowrap transition-colors",
          "focus-visible:outline-2 focus-visible:outline-accent",
          at === id ? "font-semibold text-ink" : "font-medium text-on-stage-muted hover:text-ink",
        )}
      >
        <span className={clsx("relative grid size-8 place-items-center rounded-[8px]", at === id && "bg-ink/8")}>
          {picture ?? <Icon name={icon} className="size-[19px]!" strokeWidth={1.25} />}
          {problem ? <span className="absolute top-1 right-1 size-2 rounded-full bg-fail" /> : null}
          {fresh ? <span className="absolute -top-2 left-[15px] rounded-[3px] bg-ink px-1 text-[9.5px] leading-[15px] font-bold text-ground">New</span> : null}
        </span>
        {label}
      </button>
    );
  };
  return (
    <nav
      aria-label="Places"
      className="chrome fixed top-[84px] bottom-4 left-4 z-20 flex w-10 flex-col gap-3"
      data-tauri-drag-region
    >
      {places.map(item)}
      <div className="flex-1" data-tauri-drag-region />
      {last.map(item)}
    </nav>
  );
}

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
function Today({ places, last, at }: {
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

export const BAR = (() => { try { return localStorage.getItem("nurb-bar") ?? "a"; } catch { return "a"; } })();
/** What the pages leave free: the bar and the gap to the next panel. */
export const ROOM = BAR === "today" ? 102 : BAR === "b" ? 44 : 52;

export default function SideBar(props: { places: Place[]; last: Place; at: string | null }) {
  if (BAR === "today") return <Today {...props} />;
  const { places, last, at } = props;
  const named = BAR !== "b";
  const item = ({ id, label, icon, picture, keys, problem, onGo }: Place) => {
    const said = problem ? `${problem[0].toUpperCase()}${problem.slice(1)}` : label;
    const hint = keys ? `${said} (${keys})` : said;
    return (
      <button
        key={id}
        type="button"
        aria-current={at === id ? "page" : undefined}
        aria-label={problem ? `${label}, ${problem}` : label}
        title={named ? hint : undefined}
        onClick={onGo}
        className={clsx(
          "group relative flex w-full shrink-0 cursor-default flex-col items-center rounded-[8px] transition-colors",
          "focus-visible:outline-2 focus-visible:outline-accent",
          at === id ? "text-ink" : "text-on-stage-muted hover:text-ink",
        )}
      >
        <span className={clsx("relative grid size-8 place-items-center rounded-[8px]", at === id && "bg-ink/8")}>
          {picture ?? <Icon name={icon} className="size-[19px]!" strokeWidth={1.25} />}
          {problem ? <span className="absolute top-1 right-1 size-2 rounded-full bg-fail" /> : null}
        </span>
        {named ? (
          <span className={clsx("mt-0.5 text-[10.5px] leading-[13px] whitespace-nowrap", at === id ? "font-semibold" : "font-medium")}>{label}</span>
        ) : (
          <span aria-hidden className="panel pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 px-2.5 py-1.5 text-[13px] leading-[17px] font-medium whitespace-nowrap text-ink opacity-0 transition-opacity delay-0 duration-75 group-hover:opacity-100 group-hover:delay-100 group-focus-visible:opacity-100">{hint}</span>
        )}
      </button>
    );
  };
  return (
    <nav aria-label="Places" className={clsx("chrome fixed top-[84px] bottom-4 left-4 z-20 flex flex-col", named ? "w-10 gap-3" : "w-8 gap-2")} data-tauri-drag-region>
      {places.map(item)}
      <div className="flex-1" data-tauri-drag-region />
      {item(last)}
    </nav>
  );
}

import { useState } from "react";
import { Icon, useIsDark, type HardwareItem } from "@nurb/ui";
import { groupHardware, sizesLine } from "./hardware";
import { RowAction } from "./SettingRows";

export function HardwareName({ item }: { item: HardwareItem }) {
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 text-[13px] leading-[18px] font-medium text-ink">
      {item.name}
      {item.kind === "insert" && <span className="font-normal text-muted">{item.od} mm wide, {item.hole} mm hole</span>}
    </span>
  );
}

export default function HardwareDrawer({ items, busy, remove, onlyInserts = false }: {
  items: HardwareItem[];
  busy: boolean;
  remove: (name: string) => void;
  /** A few rows of one kind, with nothing to search or open. */
  onlyInserts?: boolean;
}) {
  const dark = useIsDark();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const { groups, searching } = groupHardware(items, query);
  const row = (item: HardwareItem) => (
    <div key={item.name} className="flex min-h-9 items-center gap-3 border-t border-line-soft py-1">
      <HardwareName item={item} />
      <RowAction disabled={busy} onClick={() => remove(item.name)} aria-label={`Remove ${item.name}`}>Remove</RowAction>
    </div>
  );
  if (onlyInserts) return items.length ? <div>{items.map(row)}</div> : <p className="py-2 text-[13px] leading-[18px] text-muted">None yet. nurb uses common sizes.</p>;
  if (!items.length) return <p className="py-2 text-[13px] leading-[18px] text-ink-soft">No hardware saved yet. Add screws, inserts, magnets and the like by hand, or scan photos of their labels.</p>;
  const visible = groups.map(({ kind, title, rows, sizes }) => {
    const open = searching || expanded.includes(kind);
    return (
      <div key={kind} className="group/kind">
        <button type="button" aria-expanded={open} disabled={searching}
          onClick={() => setExpanded(open ? expanded.filter((k) => k !== kind) : [...expanded, kind])}
          className="chrome group flex h-[52px] w-full cursor-default items-center gap-3 border-line-soft text-left group-not-first/kind:border-t focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
          <img src={`/hardware/${kind}${dark ? ".dark" : ""}.png`} className="size-10 shrink-0" alt="" draggable={false} />
          <span className="flex shrink-0 items-baseline gap-3 text-[14px] leading-5 font-medium text-ink">{title}<span className="text-[13px] font-normal text-muted tabular-nums">{rows.length}</span></span>
          <span className="min-w-0 flex-1 truncate text-right text-[13px] leading-[18px] text-ink-soft">{sizesLine(kind, sizes)}</span>
          {!searching && <Icon name={open ? "chevron-down" : "chevron-right"} className="ml-1 shrink-0 text-muted group-hover:text-ink" />}
        </button>
        {open && <div className="ml-[52px] pb-1.5">
          {rows.map(row)}
        </div>}
      </div>
    );
  });
  return (
    <div>
      <label className="mt-1.5 mb-1.5 flex h-8 items-center gap-2 rounded-[4px] border border-line bg-ground px-[11px] text-muted focus-within:border-accent hover:not-focus-within:border-panel-edge">
        <Icon name="search" />
        <input type="search" aria-label="Search hardware" placeholder="Search by type or size" className="w-full bg-transparent text-[13px] leading-[18px] text-ink outline-none placeholder:text-muted"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {visible.length ? <div>{visible}</div> : <p className="py-3 text-[13px] text-muted">No matching hardware.</p>}
    </div>
  );
}

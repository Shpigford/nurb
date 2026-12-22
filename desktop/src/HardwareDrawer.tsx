import { useState } from "react";
import { Icon, useIsDark, type HardwareItem } from "@nurb/ui";
import { groupHardware } from "./hardware";

export function HardwareName({ item }: { item: HardwareItem }) {
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 font-mono text-[11px] leading-4 text-ink">
      {item.name}
      {item.kind === "insert" && <span className="text-muted">{item.od} mm wide · {item.hole} mm hole</span>}
    </span>
  );
}

export default function HardwareDrawer({ items, busy, remove }: {
  items: HardwareItem[];
  busy: boolean;
  remove: (name: string) => void;
}) {
  const dark = useIsDark();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const { groups, searching } = groupHardware(items, query);
  if (!items.length) return <p className="text-[13px] text-muted">No hardware saved yet.</p>;
  const visible = groups.map(({ kind, title, rows, sizes }) => {
    const open = searching || expanded.includes(kind);
    return (
      <div key={kind} className="border-b border-line-soft">
        <button type="button" aria-expanded={open} disabled={searching}
          onClick={() => setExpanded(open ? expanded.filter((k) => k !== kind) : [...expanded, kind])}
          className="chrome flex min-h-[52px] w-full items-center gap-3 rounded px-2 text-left enabled:hover:bg-raised/60">
          <img src={`/hardware/${kind}${dark ? ".dark" : ""}.png`} className="size-12 shrink-0" alt="" />
          <span className="font-display text-[15px] text-ink">{title}</span>
          <span className="rounded bg-raised px-1.5 font-mono text-[11px] text-ink-soft">{rows.length}</span>
          <span className="min-w-0 flex-1 truncate text-right font-mono text-[11px] text-muted">{sizes.join(" · ")}</span>
          {!searching && <span className={open ? "text-muted" : "-rotate-90 text-muted"}><Icon name="chevron-down" /></span>}
        </button>
        {open && <div className="ml-17 divide-y divide-line-soft pb-2">
          {rows.map((item) => (
            <div key={item.name} className="flex min-h-9 items-center gap-3 py-1 pr-2">
              <HardwareName item={item} />
              <button type="button" disabled={busy} onClick={() => remove(item.name)} aria-label={`Remove ${item.name}`}
                className="chrome text-label text-faint hover:text-fail disabled:opacity-50">Remove</button>
            </div>
          ))}
        </div>}
      </div>
    );
  });
  return (
    <div>
      <label className="mb-2 flex h-9 items-center gap-2 rounded border border-line bg-ground px-3 text-muted focus-within:border-accent">
        <Icon name="search" />
        <input type="search" aria-label="Search hardware" placeholder="Search by type or size" className="w-full bg-transparent text-[13px] text-ink outline-none"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {visible.length ? visible : <p className="py-3 text-[13px] text-muted">No matching hardware.</p>}
    </div>
  );
}

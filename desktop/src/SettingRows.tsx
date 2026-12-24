import { useCallback, useEffect, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type SelectHTMLAttributes } from "react";
import clsx from "clsx";
import { Icon, SegmentedControl, type IconName } from "@nurb/ui";
import { field } from "@nurb/workbench/ToolFields";
import ToolPicture from "@nurb/workbench/ToolPicture";

/** A page of Settings: its title, the line under it, and its groups. */
export function SettingPage({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-7 px-7 py-6">
      <div className="flex flex-col gap-[3px]">
        <h2 className="font-display text-[17px] leading-6 text-ink">{title}</h2>
        {note ? <p className="text-[13px] leading-5 text-ink-soft">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function Group({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={clsx("flex flex-col gap-1", className)}>
      <div className="flex h-7 shrink-0 items-center justify-between gap-2">
        <h3 className="text-[14px] leading-5 font-semibold text-ink">{title}</h3>
        {action}
      </div>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

/** What somebody has none of yet, in one quiet box. */
export function Missing({ pictures, title, note, action }: { pictures: string[]; title: string; note: string; action: ReactNode }) {
  return (
    <section aria-label={title} className="flex items-center gap-3.5 rounded-[6px] border border-line px-4 py-[13px]">
      <div className="flex shrink-0 items-center gap-0.5">
        {pictures.map((picture) => <ToolPicture key={picture} tool={picture} size={40} />)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-[14px] leading-5 font-semibold text-ink">{title}</h3>
        <p className="text-[13px] leading-[18px] text-ink-soft">{note}</p>
      </div>
      {action}
    </section>
  );
}

export const line = "border-line-soft not-first:border-t";

const act = "chrome shrink-0 rounded-[2px] text-[13px] leading-[18px] font-medium hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:opacity-50";

/** A word that does something at the end of a row. `wanted` is one nurb is waiting for. */
export function RowAction({ wanted, className, ...rest }: { wanted?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={clsx(act, wanted ? "text-accent-ink hover:decoration-accent-ink" : "text-ink-soft hover:text-ink hover:decoration-panel-edge", className)} {...rest} />;
}

export type Note = { text: string; missing?: boolean } | null;

export function RowIcon({ name, warn }: { name: IconName; warn?: boolean }) {
  return <span className={clsx("grid w-10 shrink-0 place-items-center [&_svg]:size-4", warn ? "text-warn" : "text-muted")}><Icon name={name} /></span>;
}

export function Line({ picture, name, note, children }: { picture: ReactNode; name: string; note?: Note; /** What can be done about it. */ children: ReactNode }) {
  return (
    <div className={clsx("group flex min-h-14 items-center gap-3", line)}>
      {typeof picture === "string" ? <ToolPicture tool={picture} size={40} /> : picture}
      <div className="flex min-w-0 flex-1 flex-col gap-px py-2">
        <span className="text-[14px] leading-5 font-medium break-words text-ink">{name}</span>
        {note ? <span className={clsx("text-[13px] leading-[18px]", note.missing ? "text-muted" : "text-ink-soft")}>{note.text}</span> : null}
      </div>
      <div className="-ml-2.5 flex shrink-0 items-center gap-8">{children}</div>
    </div>
  );
}

export function Labelled({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={clsx("flex flex-col gap-[5px]", className ?? "shrink-0")}>
      <span className="text-[12px] leading-4 text-ink-soft">{label}</span>
      {children}
    </div>
  );
}

export function TextField({ label, className, ...rest }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="contents">
      <Labelled label={label} className={className}>
        <input autoComplete="off" {...rest} className={clsx(field, "w-full")} />
      </Labelled>
    </label>
  );
}

/** The system's own list, behind a field like the others. */
export function Select({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={clsx("relative flex", className)}>
      <select {...rest} className={clsx(field, "w-full appearance-none truncate pr-8")} />
      <Icon name="chevron-down" className="pointer-events-none absolute top-2.5 right-[11px] text-muted" />
    </span>
  );
}

export function SelectField({ label, className, ...rest }: { label: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return <label className="contents"><Labelled label={label} className={className}><Select {...rest} /></Labelled></label>;
}

/** Escape leaves an open row, like Cancel. */
export const leaving = (leave: () => void) => (event: KeyboardEvent) => {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  event.preventDefault();
  event.stopPropagation();
  leave();
};

/** Starts in the field somebody came for, with the buttons under it in sight too. */
export function openAt(form: HTMLElement | null, first?: HTMLElement | null) {
  first?.focus({ preventScroll: true });
  form?.scrollIntoView({ block: "nearest" });
}

/** One row of a page open at a time. The keyboard goes back to the row it opened. */
export function useOpenRow() {
  const [open, setOpen] = useState<string | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const back = useRef<string | null>(null);
  useEffect(() => {
    if (open || !back.current) return;
    const row = page.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(back.current)}"]`);
    back.current = null;
    // A row that is gone leaves the keyboard at the first one.
    (row ?? page.current?.querySelector<HTMLElement>("[data-row]"))?.focus();
  }, [open]);
  /** `as` is the row's new key, when its name changed. */
  const close = useCallback((as?: string) => {
    setOpen((was) => {
      back.current = as ?? was;
      return null;
    });
  }, []);
  return { page, open, setOpen, close };
}

export const said = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** One setting: what it is, what it does, and its control. */
export function Setting({ title, note, children, below }: { title: string; note: ReactNode; children: ReactNode; below?: ReactNode }) {
  return (
    <div className="flex flex-col border-t border-line-soft py-3">
      <div className="flex min-h-[39px] items-center justify-between gap-6">
        <div className="flex min-w-0 flex-col">
          <span className="text-[14px] leading-5 font-medium text-ink">{title}</span>
          <span className="text-[13px] leading-[18px] text-ink-soft">{note}</span>
        </div>
        {children}
      </div>
      {below}
    </div>
  );
}

export function Choices(props: { label: string; options: { value: string; label: string }[]; value: string; onValueChange: (value: string) => void }) {
  return <SegmentedControl fit className="h-8 shrink-0 [&_button]:px-3! [&_[aria-checked=false]]:text-ink-soft [&_[aria-checked=true]>[aria-hidden]]:shadow-(--shadow-control)" {...props} />;
}

export function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={clsx("flex h-[18px] w-8 shrink-0 items-center rounded-full px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", on ? "justify-end bg-accent" : "justify-start bg-line")}
    >
      <span className="size-3.5 shrink-0 rounded-full bg-white" />
    </button>
  );
}

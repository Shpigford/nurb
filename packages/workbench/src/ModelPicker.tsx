import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import clsx from "clsx";
import { Icon, useBeside, type ToolModel } from "@nurb/ui";
import { NOT_LISTED } from "./toolsDraft";

/** A model to pick, by its name or by typing the start of it. "Not listed" is always in sight at the end, unless the page has its own place for that. */
export default function ModelPicker({ label, models, value, onChange, buttonRef, wide = false, disabled, listed = false }: {
  label: string;
  models: Pick<ToolModel, "name" | "label">[];
  /** A model's name, NOT_LISTED, or "" before anybody chose. */
  value: string;
  onChange: (value: string) => void;
  buttonRef?: (button: HTMLButtonElement | null) => void;
  /** Fills its column, and so does its list. */
  wide?: boolean;
  disabled?: boolean;
  /** Only what is on the list can be picked here. */
  listed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const button = useRef<HTMLButtonElement | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", when: 0 });
  const id = useId();
  useBeside(list, button, open, { align: "left", gap: 4 });

  const names = [...models.map((model) => model.label), ...(listed ? [] : ["Not listed"])];
  const chosen = value === NOT_LISTED ? models.length : models.findIndex((model) => model.name === value);
  const show = () => {
    typed.current = { text: "", when: 0 };
    setAt(Math.max(0, chosen));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };
  const pick = (index: number) => {
    onChange(index === models.length ? NOT_LISTED : models[index].name);
    close();
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!list.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-${at}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, at, id]);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = names.length - 1;
    const moves: Record<string, number> = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last, PageDown: Math.min(at + 7, last), PageUp: Math.max(at - 7, 0) };
    if (event.key in moves) setAt(moves[event.key]);
    else if (event.key === "Enter" || (event.key === " " && Date.now() - typed.current.when > 700)) pick(at);
    // Escape is the list's here, and never closes the dialog under it.
    else if (event.key === "Escape") close();
    else if (event.key === "Tab") return close();
    else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = Date.now();
      const text = (now - typed.current.when > 700 ? "" : typed.current.text) + event.key.toLowerCase();
      typed.current = { text, when: now };
      // "p2" finds the xTool P2 too, because people know the model better than its maker.
      const found = names.findIndex((name) => name.toLowerCase().startsWith(text));
      const inside = found >= 0 ? found : names.findIndex((name) => name.toLowerCase().includes(` ${text}`));
      if (inside >= 0) setAt(inside);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  const option = (index: number) => (
    <div
      key={index}
      id={`${id}-${index}`}
      role="option"
      aria-selected={index === chosen}
      onPointerMove={() => setAt(index)}
      onClick={() => pick(index)}
      className={clsx("flex h-[30px] shrink-0 cursor-default items-center rounded-[3px] px-2 text-[13px] leading-[18px] text-ink", index === at && "bg-raised")}
    >
      <span className="min-w-0 flex-1 truncate">{names[index]}</span>
      {index === chosen ? <Icon name="check" className="ml-2" /> : null}
    </div>
  );

  return (
    <>
      <button
        ref={(node) => {
          button.current = node;
          buttonRef?.(node);
        }}
        type="button"
        aria-label={`${label} model: ${chosen >= 0 ? names[chosen] : "not chosen"}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          show();
        }}
        className={clsx(
          "chrome flex h-8 shrink-0 cursor-default items-center gap-2 rounded-[4px] border bg-ground px-[11px] text-left text-[13px] leading-[18px] focus-visible:border-accent focus-visible:outline-none",
          wide ? "w-full" : "w-[230px]",
          open ? "border-accent" : "border-line hover:border-panel-edge",
        )}
      >
        <span className={clsx("min-w-0 flex-1 truncate", chosen >= 0 ? "text-ink" : "text-muted")}>{chosen >= 0 ? names[chosen] : "Choose a model"}</span>
        <Icon name="chevron-down" className="text-muted" />
      </button>
      {open ? (
        <div
          ref={list}
          id={id}
          role="listbox"
          tabIndex={-1}
          aria-label={`${label} models`}
          aria-activedescendant={`${id}-${at}`}
          onKeyDown={onKeyDown}
          style={{ width: button.current?.offsetWidth }}
          className="chrome fixed z-40 flex flex-col rounded-[6px] border border-panel-edge bg-ground shadow-[0_2px_6px_#182a4a1f,0_24px_56px_#182a4a33] in-data-[theme=dark]:shadow-[0_2px_6px_#00000066,0_24px_56px_#00000099] outline-none"
        >
          <div className="flex max-h-[226px] min-h-0 flex-col overflow-y-auto p-1">{models.map((_, index) => option(index))}</div>
          {listed ? null : <div className="mx-1 shrink-0 border-t border-line py-1">{option(models.length)}</div>}
        </div>
      ) : null}
    </>
  );
}

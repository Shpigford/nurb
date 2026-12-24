import { useEffect, useRef, useState } from "react";
import { Button, Icon, IconButton } from "@nurb/ui";
import { search, type CanDoItem } from "./canDo";
import { canDo } from "./canDoList";

// The list from nurb.app/can-do, searchable, where a tested piece goes straight into the
// request. Mount it to open it; native <dialog> gives Escape and focus containment.
export default function CanDoDialog({
  onPick,
  onAsk,
  onClose,
}: {
  onPick: (item: CanDoItem) => void;
  /** Nothing listed fits, so what was searched for goes to the chat as it is. */
  onAsk: (text: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const found = search(canDo, query);
  const typed = query.trim();

  useEffect(() => {
    ref.current?.showModal();
    // showModal focuses the first control, the close button; the search is where typing belongs.
    searchRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="can-do-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="panel m-auto flex h-[min(620px,calc(100vh-64px))] w-[460px] max-w-[calc(100vw-32px)] flex-col p-0 text-ink backdrop:bg-scrim/30"
    >
      <div className="flex flex-col gap-3 border-b border-line-soft px-4 pt-4 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="can-do-title" className="font-display text-[16px] leading-5 font-bold tracking-[-0.02em]">
            What nurb can do
          </h2>
          <IconButton icon="xmark" label="close" className="size-6.5" onClick={onClose} />
        </div>
        <label className="flex h-9 items-center gap-2 rounded-[6px] border border-panel-edge bg-ground px-2.5 focus-within:border-ink">
          <Icon name="search" className="shrink-0 text-muted" />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search springs, hinges, threads, QR codes…"
            aria-label="Search what nurb can do"
            className="text-chat min-w-0 flex-1 bg-transparent text-ink placeholder:text-faint focus:outline-none"
          />
          <span className="text-caption shrink-0 text-muted">
            {typed ? `${found.length} of ${canDo.items.length}` : `${canDo.items.length} things`}
          </span>
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {canDo.sections.map((section) => {
          const items = found.filter((item) => item.section === section.id);
          if (!items.length) return null;
          return (
            <section key={section.id} className="flex flex-col pb-2">
              <h3 className="text-caption px-2 pt-2 text-faint">{section.name}</h3>
              <p className="px-2 pt-0.5 pb-1.5 text-xs leading-4 text-muted">{section.line}</p>
              {items.map((item) =>
                item.add ? (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => onPick(item)}
                    className="group flex items-center justify-between gap-3 rounded-[6px] px-2 py-2 text-left hover:bg-raised focus-visible:bg-raised focus-visible:outline-none"
                  >
                    <Row item={item} />
                    <span className="shrink-0 text-xs font-medium text-accent-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                      Add to request
                    </span>
                  </button>
                ) : (
                  // What the app does by itself: nothing to ask for, so nothing to press.
                  <div key={item.name} className="px-2 py-2">
                    <Row item={item} />
                  </div>
                ),
              )}
            </section>
          );
        })}
        {!found.length && (
          <div className="flex flex-col items-start gap-3 px-2 py-3">
            <p className="text-chat text-muted">
              “{typed}” is not on the list. nurb can probably still make it, so ask for it.
            </p>
            <Button variant="accent" onClick={() => onAsk(typed)}>
              Ask in the chat
            </Button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 border-t border-line-soft px-4 py-3">
        <p className="text-xs leading-4 text-muted">nurb can make plenty that isn’t here.</p>
        {typed && found.length > 0 && (
          <button
            type="button"
            onClick={() => onAsk(typed)}
            className="self-start text-left text-xs leading-4 font-medium text-accent-ink hover:underline"
          >
            Ask for “{typed}” in the chat →
          </button>
        )}
      </div>
    </dialog>
  );
}

function Row({ item }: { item: CanDoItem }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] leading-[18px] font-semibold text-ink">{item.name}</span>
      <span className="text-xs leading-4 text-muted">{item.line}</span>
    </span>
  );
}

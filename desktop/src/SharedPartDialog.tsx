import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@nurb/ui";
import type { SharedPeek } from "@nurb/workbench/api";
import { reach } from "@nurb/workbench/ApproveBuild";

/** What a nurb:// link opens, shown before anything lands in the library. */
export function LinkDialog({ picture, reading, kind, title, busy, onCancel, actions, children }: {
  picture: string | null;
  /** Nothing to show yet. */
  reading: boolean;
  kind: string;
  title: string;
  busy: boolean;
  onCancel: () => void;
  actions: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="shared-title"
      // Once opening has started it finishes, so the queue behind it stays in order.
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
      className="panel m-auto w-[360px] max-w-[calc(100vw-32px)] overflow-hidden p-0 text-ink backdrop:bg-scrim/30"
    >
      <div className="flex aspect-[1200/630] items-center justify-center bg-stage">
        {picture ? (
          <img src={picture} alt="" className="size-full object-contain" />
        ) : (
          <span className="text-caption text-muted">{reading ? "READING THE LINK…" : ""}</span>
        )}
      </div>
      <div className="flex flex-col gap-1 border-t border-line-soft px-4 pt-3.5 pb-3">
        <span className="text-caption text-muted">{kind}</span>
        <h2 id="shared-title" className="font-display text-[18px] leading-6 font-bold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        {children}
      </div>
      <div className="flex justify-end gap-2 border-t border-line-soft px-4 py-3">{actions}</div>
    </dialog>
  );
}

// A link from someone's share page, before anything lands in the library. The part
// is shown so the person knows what they are opening, and this is the one question about
// its code: a yes here covers the build too.
export default function SharedPartDialog({
  peek,
  error,
  busy,
  onOpen,
  onCancel,
}: {
  /** Null while the link is still being read. */
  peek: SharedPeek | null;
  error: string | null;
  busy: boolean;
  onOpen: () => void;
  onCancel: () => void;
}) {
  const title = peek ? peek.title || peek.name.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : null;

  return (
    <LinkDialog
      picture={peek?.picture ?? null}
      reading={!error}
      kind={peek?.fixed ? "Fixed-size copy" : "Shared part"}
      title={title ?? (error ? "This link did not open" : "Opening a shared part")}
      busy={busy}
      onCancel={onCancel}
      actions={
        <>
          <Button variant="outline" disabled={busy} onClick={onCancel}>
            {error ? "Close" : "Cancel"}
          </Button>
          {error ? null : (
            <Button variant="accent" disabled={!peek || busy} onClick={onOpen}>
              {busy ? "Opening…" : peek && !peek.mark ? "Add to my library" : "Trust and add"}
            </Button>
          )}
        </>
      }
    >
      {peek?.size_mm ? (
        <p className="text-[13px] leading-[19px] text-ink-soft">Size: {peek.size_mm.map((n) => Number(n.toFixed(1))).join(" × ")} mm</p>
      ) : null}
      {error ? (
        <p className="text-[13px] leading-[19px] text-fail" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-[13px] leading-[19px] text-muted">Someone else made it, and adding it runs their code on your computer. {peek ? reach(peek.walled) : ""} Add it only if you trust where it came from.</p>
      )}
    </LinkDialog>
  );
}

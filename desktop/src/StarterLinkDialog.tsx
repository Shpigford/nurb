import { Button, useIsDark } from "@nurb/ui";
import { knownOf, reachOf, type Have, type Reach } from "@nurb/workbench/starterPicks";
import { useOwned } from "@nurb/workbench/useOwned";
import { pictureOf, useStarter } from "@nurb/workbench/useStarters";
import { LinkDialog } from "./SharedPartDialog";

/** Tools somebody ticked in the empty library and has not saved yet. */
export type Ticked = { have: Have; reach: Reach };

/** A starter from a link, set up for the person's tools as its card under New part is. Asked first, because any
 * web page can send the link. */
export default function StarterLinkDialog({ name, ticked, error, busy, onOpen, onNewPart, onCancel }: {
  /** Null when the link has no name nurb could know. */
  name: string | null;
  ticked: Ticked | null;
  error: string | null;
  busy: boolean;
  onOpen: (name: string, without: string[]) => void;
  onNewPart: () => void;
  onCancel: () => void;
}) {
  const dark = useIsDark();
  const [owned] = useOwned();
  const pick = useStarter(name, ticked?.have ?? knownOf(owned ?? null), ticked?.reach ?? (owned ? reachOf(owned) : {}));
  const ready = owned !== undefined && pick ? pick : null;
  const unknown = pick === null;

  return (
    <LinkDialog
      picture={ready && pictureOf(ready, dark)}
      reading={!unknown}
      kind="Starter"
      title={ready ? ready.starter.title : unknown ? "nurb doesn't have this starter" : "Opening a starter"}
      busy={busy}
      onCancel={onCancel}
      actions={
        <>
          <Button variant="outline" disabled={busy} onClick={onCancel}>
            {error || unknown ? "Close" : "Cancel"}
          </Button>
          {unknown ? (
            <Button variant="accent" onClick={onNewPart}>New part</Button>
          ) : error ? null : (
            <Button variant="accent" disabled={!ready || busy} onClick={() => ready && onOpen(ready.starter.name, ready.without)}>
              {busy ? "Opening…" : "Add to my library"}
            </Button>
          )}
        </>
      }
    >
      {ready?.line ? <p className="text-[13px] leading-[19px] text-ink-soft">Made with: {ready.line}</p> : null}
      {error ? (
        <p className="text-[13px] leading-[19px] text-fail" role="alert">{error}</p>
      ) : (
        <p className="text-[13px] leading-[19px] text-muted">
          {unknown ? "It may come with a newer version of nurb. New part shows the ones you have." : "You get your own copy to change."}
        </p>
      )}
    </LinkDialog>
  );
}

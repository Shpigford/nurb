import type { ReactNode } from "react";
import { Button } from "@nurb/ui";

/** A newer nurb that is downloaded, for a screen that stands in front of the app. */
export type ReadyUpdate = { installing: boolean; failed: boolean; onInstall: () => void };

/// The buttons of a screen where something stopped. An update that is ready comes first, because it may be the fix.
export default function UpdateFirst({ update, onRetry, children }: { update?: ReadyUpdate; onRetry: () => void; children?: ReactNode }) {
  return (
    <>
      {update ? (
        <p className="mt-3 text-[14px] leading-[22px] text-ink-soft">{update.failed ? "The update didn’t finish, so try it once more." : "A newer nurb is ready that may get past this."}</p>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {update ? (
          <Button variant="accent" size="md" className="px-[18px]" disabled={update.installing} onClick={update.onInstall}>
            {update.installing ? "Updating…" : "Update nurb"}
          </Button>
        ) : null}
        {update?.installing ? null : (
          <>
            <Button variant={update ? "outline" : "accent"} size="md" className="px-[18px]" onClick={onRetry}>
              Try again
            </Button>
            {children}
          </>
        )}
      </div>
    </>
  );
}

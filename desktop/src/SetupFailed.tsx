import { useState } from "react";
import { Button, TaskSteps } from "@nurb/ui";
import { setupErrorMessage, setupNext } from "./setupReport";

/// Setup stopped: one sentence, the one button that helps most, and everything else behind Show details.
export default function SetupFailed({
  message,
  repeated,
  update,
  steps,
  current,
  onRetry,
  onReport,
}: {
  message: string;
  /** It stopped at this step the last time too. */
  repeated: boolean;
  /** A newer nurb that is downloaded. */
  update?: { installing: boolean; failed: boolean; onInstall: () => void };
  steps: { id: string; label: string }[];
  current: number;
  onRetry: () => void;
  onReport: () => void;
}) {
  const [details, setDetails] = useState(false);
  const installing = Boolean(update?.installing);
  const { button, sentence } = setupNext(message, { update, repeated });
  const plain = setupErrorMessage(message);
  const again = { label: "Try again", go: onRetry };
  const report = { label: "Send the report", go: onReport };
  const main = button === "update" ? { label: installing ? "Updating…" : "Update nurb", go: update!.onInstall } : button === "report" ? report : again;
  return (
    <>
      <div role="alert">
        <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">nurb isn’t ready yet</h1>
        <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">{sentence}</p>
      </div>
      <Button variant="accent" size="md" className="mt-5 self-start px-[18px]" disabled={installing} onClick={main.go}>
        {main.label}
      </Button>
      <button type="button" aria-expanded={details} className="mt-4 self-start text-[13px] leading-5 text-muted underline hover:text-ink" onClick={() => setDetails((open) => !open)}>
        {details ? "Hide details" : "Show details"}
      </button>
      {details ? (
        <>
          <TaskSteps className="mt-5" label="Setup progress" steps={steps} current={current} failed />
          <div className="mt-5 flex flex-col gap-1.5 rounded-content bg-fail-wash p-3 text-[13px] leading-5 text-ink-soft select-text [overflow-wrap:anywhere]">
            <div className="btn-label text-fail">Setup did not finish</div>
            <p>{plain}</p>
            {plain === message ? null : <p>{message}</p>}
          </div>
          {installing ? null : (
            <div className="mt-4 flex items-center gap-2">
              {[again, report].filter((one) => one !== main).map((one) => (
                <Button key={one.label} variant="outline" size="md" className="px-[18px]" onClick={one.go}>
                  {one.label}
                </Button>
              ))}
            </div>
          )}
        </>
      ) : null}
    </>
  );
}

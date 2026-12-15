import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "@nurb/ui";
import type { Report } from "./benchmarkResults";

type Submission = {
  state: "local" | "pending" | "published";
  summary: {
    agent: string;
    model: string;
    effort: string | null;
    fast: boolean | null;
    version: string;
    suite: string;
    seconds: number;
    results: Record<string, boolean>;
  } | null;
};

export function LeaderboardLink({ communitySuite }: { communitySuite?: string }) {
  const [failed, setFailed] = useState(false);
  const query = communitySuite ? "?source=community" + (communitySuite.startsWith("advanced-") ? "&suite=advanced" : "") : "";
  return (
    <button type="button" className="text-[13px] text-accent-ink hover:underline"
      onClick={() => openUrl("https://nurb.app/benchmarks" + query).catch(() => setFailed(true))}>
      {failed ? "nurb.app/benchmarks" : communitySuite ? "Community scores ↗" : "View leaderboard ↗"}
    </button>
  );
}

export default function BenchmarkShare({ run }: { run: Report }) {
  const [submission, setSubmission] = useState<Submission>();
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const id = run.id;

  // Read only the local report and receipt. No network check on opening History.
  useEffect(() => {
    let current = true;
    void invoke<Submission>("benchmark_submission", { id }).then((value) => {
      if (current) setSubmission(value);
    }).catch((e) => { if (current) setError(String(e)); });
    return () => { current = false; };
  }, [id]);

  async function change(publish: boolean) {
    setBusy(true);
    setError("");
    try {
      await invoke("benchmark_share", { id, confirmed: publish ? submission?.summary : null });
      setReview(false);
    } catch (e) {
      setError(String(e));
    } finally {
      try {
        setSubmission(await invoke<Submission>("benchmark_submission", { id }));
      } catch (e) {
        setError(String(e));
      }
      setBusy(false);
    }
  }

  const summary = submission?.summary;
  const shared = submission?.state === "published";
  const pending = submission?.state === "pending";
  return (
    <div className="mt-2 text-[13px] leading-[18px] text-ink-soft">
      {error && <p className="mb-1 break-words text-fail" role="alert">{error}</p>}
      {pending && <p className="mb-1">Publication was not confirmed. You can retry or withdraw.</p>}
      {shared && <p role="status" className="mb-1 text-pass">Shared with the community leaderboard</p>}
      {review && summary && !shared && (
        <div className="my-3 flex flex-col gap-2">
          <p>Publish this run on nurb.app? The leaderboard groups results by model and settings. You can withdraw it here.</p>
          <p className="break-words font-mono text-[12px]">
            {summary.agent} · {summary.model} · {summary.effort ? summary.effort + " effort" : "Effort unspecified"} ·
            {" "}{summary.fast == null ? "Fast mode unspecified" : summary.fast ? "Fast mode on" : "Fast mode off"}<br />
            nurb {summary.version} · {summary.suite} · {summary.seconds} seconds
          </p>
          <details>
            <summary className="cursor-pointer font-medium">Included results for all {run.cases.length} parts</summary>
            {run.cases.map((c) => (
              <div className="flex justify-between gap-2" key={c.id}>
                <span>{c.title}</span>
                {summary.results[c.id] ? <span className="text-pass">Pass</span> : <span className="text-fail">Fail</span>}
              </div>
            ))}
          </details>
          <p className="text-muted">Check the model name for private information. Parts, previews, chats and account details stay out of the submission.</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {!shared && summary && (review ? (
          <>
            <Button variant="accent" disabled={busy} onClick={() => change(true)}>Publish result</Button>
            <Button disabled={busy} onClick={() => setReview(false)}>Cancel</Button>
          </>
        ) : <Button disabled={busy} onClick={() => setReview(true)}>Review submission</Button>)}
        {shared && <LeaderboardLink communitySuite={run.suite} />}
        {(shared || pending) && <Button disabled={busy} onClick={() => change(false)}>Withdraw</Button>}
      </div>
    </div>
  );
}

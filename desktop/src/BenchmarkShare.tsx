import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "@nurb/ui";
import { useBenchmark } from "./BenchmarkSession";
import type { Report } from "./benchmarkResults";

type Submission = { state: "local" | "pending" | "published" | "rejected" };

export function LeaderboardLink({ result }: { result?: boolean }) {
  const [failed, setFailed] = useState(false);
  const { board } = useBenchmark();
  if (!board) return null;
  return (
    <button type="button" className="text-[13px] text-accent-ink hover:underline"
      onClick={() => openUrl(board).catch(() => setFailed(true))}>
      {failed ? board : board.startsWith("http://127.0.0.1:") ? "Local leaderboard ↗" : result ? "Community scores ↗" : "View leaderboard ↗"}
    </button>
  );
}

export default function BenchmarkShare({ run }: { run: Report }) {
  const [state, setState] = useState<Submission["state"]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const id = run.id;

  useEffect(() => {
    let current = true;
    void invoke<Submission>("benchmark_submission", { id }).then((result) => {
      if (current) setState(result.state);
    }).catch((e) => { if (current) setError(String(e)); });
    return () => { current = false; };
  }, [id]);

  async function change(publish: boolean) {
    setBusy(true);
    setError("");
    try {
      await invoke("benchmark_share", { id, publish });
      setState(publish ? "published" : "local");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  if (!error && (!state || state === "local")) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
      {error && <span role="alert" className="text-fail">{error}</span>}
      {state === "rejected" && <span className="text-fail">The leaderboard could not confirm this run. Start a new benchmark.</span>}
      {state === "pending" && <>
        {!error && <span className="text-muted">{run.submissionError ?? "Score submission pending."}</span>}
        <Button disabled={busy} onClick={() => change(true)}>Retry submission</Button>
      </>}
      {state === "published" && <>
        <LeaderboardLink result />
        <button type="button" className="ml-auto text-muted hover:underline" disabled={busy} onClick={() => change(false)}>Withdraw</button>
      </>}
    </div>
  );
}

import { useState } from "react";
import { openFileDialog } from "./dialogs";
import { Button } from "@nurb/ui";
import { setSyncFolder, syncNow, type SyncStatus } from "@nurb/workbench/api";

function lastSynced(status: SyncStatus): string {
  if (!status.synced_at) return "Not synced yet.";
  const at = new Date(status.synced_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const others = status.computers.length ? ` with ${status.computers.join(", ")}` : "";
  return `Last synced ${at}${others}.`;
}

type Props = {
  status: SyncStatus | null;
  onChange: (status: SyncStatus) => void;
};

/** Settings > General: the folder this computer syncs through, and how it went. */
export default function SyncSetting({ status, onChange }: Props) {
  const [busy, setBusy] = useState<"sync" | "change" | "stop" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (which: "sync" | "change" | "stop", work: () => Promise<SyncStatus>) => {
    setBusy(which);
    setError(null);
    try {
      onChange(await work());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const pick = async () => {
    setError(null);
    try {
      const picked = await openFileDialog({ directory: true, title: "Choose a folder your other computers also sync" });
      if (typeof picked === "string") await run("change", () => setSyncFolder(picked));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const folder = status?.folder ?? null;
  const problems = [...(error ? [error] : []), ...(status?.problems ?? [])];

  return (
    <div className="flex flex-col gap-1.5 border-t border-line-soft py-3">
      <div className="flex items-center justify-between gap-6">
        <div className="flex min-w-0 flex-col">
          <span className="text-[14px] leading-5 font-medium text-ink">Sync</span>
          <span className="text-[13px] leading-[18px] text-ink-soft">
            {folder
              ? lastSynced(status!)
              : "Keep your parts the same on all your computers. Choose a folder that iCloud Drive, Dropbox, OneDrive or Syncthing already syncs, then choose the same one on the others."}
          </span>
          {folder ? <span className="truncate font-mono text-[11px] text-muted" title={folder}>{folder}</span> : null}
        </div>
        <div className="flex shrink-0 gap-1.5">
          {folder ? (
            <>
              <Button variant="ghost" disabled={busy !== null} onClick={() => void run("sync", syncNow)}>
                {busy === "sync" ? "Syncing…" : "Sync now"}
              </Button>
              <Button variant="ghost" disabled={busy !== null} onClick={() => void run("stop", () => setSyncFolder(null))}>
                Stop
              </Button>
            </>
          ) : null}
          <Button icon="folder" onClick={() => void pick()} disabled={status === null || busy !== null}>
            {folder ? "Change…" : "Choose folder…"}
          </Button>
        </div>
      </div>
      {folder ? (
        <span className="text-[12px] leading-4 text-muted">
          Keep this folder downloaded on this computer, or changes from the others wait until it is.
        </span>
      ) : null}
      {problems.map((problem) => (
        <span key={problem} className="text-[12px] leading-4 text-fail">
          {problem}
        </span>
      ))}
    </div>
  );
}

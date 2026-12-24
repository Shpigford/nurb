import { useCallback, useEffect, useState } from "react";
import { fetchOwned, type Owned } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";
import { usePrinters } from "@nurb/workbench/printerStatus";
import { draftOf, type Draft } from "@nurb/workbench/toolsDraft";
import { ConnectDialog } from "./Printers";
import ToolsSetup from "./ToolsSetup";

// Kept while Settings is open from the setup, so nothing ticked is lost on the way.
let left: Draft | null = null;

/** The setup, with what it needs to know. Mount it to open it, from the sidebar, a chat or Settings. */
export default function ToolsSetupHost({ atPrinter = false, onPrinters, onClose }: {
  atPrinter?: boolean;
  /** Opens the printers in Settings. */
  onPrinters: () => void;
  onClose: (saved: boolean) => void;
}) {
  // The engine says it can look for printers in the same answer that lists them.
  const { printers, canDiscover: read } = usePrinters();
  const [owned, setOwned] = useState<Owned | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [finding, setFinding] = useState(false);
  const load = useCallback(() => {
    fetchOwned().then(setOwned, () => {});
  }, []);
  useEffect(load, [load]);
  useLive((event) => { if (event.kind === "workshop" || !event.id) load(); });
  useEffect(() => {
    if (!draft && owned && read) setDraft(left ?? draftOf(owned, printers));
  }, [draft, owned, read, printers]);
  if (!owned || !draft) return null;
  return (
    <>
      <ToolsSetup
        owned={owned}
        printers={printers}
        draft={draft}
        setDraft={setDraft}
        atPrinter={atPrinter}
        onFind={() => setFinding(true)}
        onManage={() => {
          left = draft;
          onClose(false);
          onPrinters();
        }}
        take={setOwned}
        close={(saved) => {
          left = null;
          onClose(saved);
        }}
      />
      {finding ? <ConnectDialog printers={printers.filter((p) => p.id && p.status !== undefined)} close={() => setFinding(false)} /> : null}
    </>
  );
}

import { useEffect, useState } from "react";
import { usePrinters } from "@nurb/workbench/printerStatus";
import { draftOf, rebase, type Draft } from "@nurb/workbench/toolsDraft";
import { ConnectDialog } from "./Printers";
import ToolsSetup from "./ToolsSetup";
import { useOwned } from "@nurb/workbench/useOwned";

// Kept while Settings is open from the setup, so nothing ticked is lost on the way.
type Open = { draft: Draft; /** The list as it was when the draft last took it in. */ base: Draft };
let left: Open | null = null;

/** The setup, with what it needs to know. Mount it to open it, from the sidebar, a chat or Settings. */
export default function ToolsSetupHost({ atPrinter = false, onPrinters, onClose }: {
  atPrinter?: boolean;
  /** Opens the printers in Settings. */
  onPrinters: () => void;
  onClose: (saved: boolean) => void;
}) {
  // The engine says it can look for printers in the same answer that lists them.
  const { printers, canDiscover: read } = usePrinters();
  const [owned, setOwned] = useOwned();
  const [open, setOpen] = useState<Open | null>(left);
  const [finding, setFinding] = useState(false);
  useEffect(() => {
    if (!owned || !read) return;
    const base = draftOf(owned, printers);
    setOpen((had) => ({ draft: had ? rebase(had.draft, had.base, base) : base, base }));
  }, [owned, read, printers]);
  if (!owned || !read || !open) return null;
  return (
    <>
      <ToolsSetup
        owned={owned}
        printers={printers}
        draft={open.draft}
        setDraft={(draft) => setOpen({ ...open, draft })}
        atPrinter={atPrinter}
        onFind={() => setFinding(true)}
        onManage={() => {
          left = open;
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

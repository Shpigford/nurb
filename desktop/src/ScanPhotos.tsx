import { useRef, useState } from "react";
import { apiBase } from "@nurb/workbench/api";
import { Button } from "@nurb/ui";

// Load the full sheet only on demand. The thumbnail in the transcript is 240 pixels wide.
export function ScanPhotos({ projectId, name, thumbnail }: { projectId: string; name: string; thumbnail?: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  return (
    <>
      <button
        type="button"
        className="flex flex-col items-center gap-1 text-xs text-muted hover:text-ink"
        onClick={() => {
          setFailed(false);
          setZoom(false);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {thumbnail && <img src={thumbnail} alt="" className="h-20 rounded border border-line object-contain" />}
        View scan photos
      </button>
      <dialog
        ref={dialog}
        aria-label="Scan photos"
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
        className="panel m-auto max-h-[90vh] max-w-[92vw] overflow-hidden p-0 text-ink backdrop:bg-scrim/30"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <strong className="mr-auto">Scan photos</strong>
          {!failed && <Button size="sm" onClick={() => setZoom(!zoom)}>{zoom ? "Fit" : "Actual size"}</Button>}
          <Button size="sm" onClick={() => dialog.current?.close()}>Close</Button>
        </div>
        <div className="max-h-[calc(90vh-68px)] overflow-auto bg-stage">
          {failed ? (
            <p className="p-5">These photos aren’t available. Check the connection and reopen the photos.</p>
          ) : open && (
            <img
              alt="Reference views from the scan"
              className={zoom ? "max-w-none" : "max-h-[calc(90vh-68px)] max-w-[92vw] object-contain"}
              src={apiBase() + "/api/projects/" + encodeURIComponent(projectId) + "/scan-views/" + encodeURIComponent(name)}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </dialog>
    </>
  );
}

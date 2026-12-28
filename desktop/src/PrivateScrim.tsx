import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";

/**
 * Dims this page while nurb's modal with a web view of its own stands over it (`private_window.rs`). An empty native dialog does
 * that as for every other modal: nothing behind it can be clicked or reached with Tab, and focus goes back afterward.
 */
export default function PrivateScrim() {
  const ref = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const opened = listen("private-opened", () => ref.current?.open || ref.current?.showModal());
    const leaves = listen("private-leaving", () => setLeaving(true));
    const closed = listen("private-closed", () => {
      ref.current?.close();
      setLeaving(false);
    });
    return () => {
      for (const off of [opened, leaves, closed]) void off.then((stop) => stop());
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-hidden="true"
      // Escape belongs to the modal itself, which says when it is gone.
      onCancel={(event) => event.preventDefault()}
      className={`m-auto size-0 border-0 p-0 outline-none backdrop:transition-colors ${leaving ? "backdrop:bg-scrim/0 backdrop:duration-[140ms]" : "backdrop:bg-scrim/30 backdrop:duration-[240ms] starting:backdrop:bg-scrim/0"}`}
    />
  );
}

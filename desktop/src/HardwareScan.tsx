import { useLayoutEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Icon, type HardwareItem } from "@nurb/ui";
import { importHardware, type HardwareQuestion } from "@nurb/workbench/api";
import PixelStatus from "@nurb/workbench/PixelStatus";
import { openFileDialog } from "./dialogs";
import { HardwareName } from "./HardwareDrawer";
import { photoAgent, scanPhotos } from "./hardware";

type Props = {
  agents: { id: string; loggedIn: boolean | null }[];
  checking: boolean;
  onAgents: () => void;
  take: (items: HardwareItem[]) => void;
  complete: (item: HardwareQuestion, resolved: () => void) => void;
  busy: boolean;
  setBusy: (busy: boolean) => void;
};

const primary = "chrome text-label flex h-8 shrink-0 items-center gap-2 rounded bg-accent px-3 text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted";

export default function HardwareScan({ agents, checking, onAgents, take, complete, busy, setBusy }: Props) {
  const agent = photoAgent(agents);
  const [reading, setReading] = useState("");
  const [review, setReview] = useState<HardwareItem[]>([]);
  const [selected, setSelected] = useState<HardwareItem[]>([]);
  const [questions, setQuestions] = useState<HardwareQuestion[]>([]);
  const [unsupported, setUnsupported] = useState<HardwareQuestion[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const active = useRef(false);
  useLayoutEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  const list = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ above: false, below: false });

  function measure() {
    const el = list.current;
    if (!el) return;
    setMore({ above: el.scrollTop > 1, below: el.scrollTop + el.clientHeight < el.scrollHeight - 1 });
  }

  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    return () => observer.disconnect();
  }, [review]);

  async function scan() {
    if (!agent || checking) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const paths = await openFileDialog({ multiple: true, title: "Choose hardware photos", filters: [{ name: "Photos", extensions: ["jpg", "jpeg", "png", "heic", "heif", "webp"] }] });
      if (!paths?.length) return;
      const { rows, failed } = await scanPhotos(paths, async (batch, offset) => {
        if (!active.current) return [];
        const progress = batch.length === 1 ? `photo ${offset + 1}` : `photos ${offset + 1}–${offset + batch.length}`;
        setReading(paths.length === 1 ? "Scanning photo…" : `Scanning ${progress} of ${paths.length}…`);
        return invoke<unknown[]>("scan_hardware", { agent: agent.id, paths: batch });
      });
      if (!active.current) return;
      if (failed.length) setError(`Couldn’t scan ${failed.join(", ")}. Try these photos again.`);
      const result = await importHardware(rows);
      take(result.hardware);
      setReview(result.additions);
      setSelected(result.additions);
      setQuestions(result.clarify);
      setUnsupported(result.unsupported);
      setStatus([
        !rows.length && !failed.length && "No sizes found. Try a close-up of the label.",
        result.duplicates > 0 && `Skipped ${result.duplicates} duplicate${result.duplicates === 1 ? "" : "s"}.`,
      ].filter(Boolean).join(" "));
    } catch (e) {
      setStatus("");
      setError(String(e));
    } finally {
      setReading("");
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      const result = await importHardware(selected, true);
      take(result.hardware);
      setReview([]);
      const added = result.additions.length;
      setStatus(added ? `Added ${added} new size${added === 1 ? "" : "s"}.` : "Already saved.");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-md border border-line bg-raised/40 p-3.5 text-[13px] leading-[18px] text-muted">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {review.length ? <>
          <h3 className="font-display text-[15px] text-ink">Check the sizes before adding</h3>
          <span className="text-label">{review.length} {review.length === 1 ? "size" : "sizes"} found</span>
        </> : <>
          <div className="min-w-48 flex-1">
            <h3 className="font-display text-[15px] text-ink">Add from photos</h3>
            <p className="mt-1">
              {reading || checking ? (
                <PixelStatus>{reading || "Preparing scanner…"}</PixelStatus>
              ) : agent ? "Where possible, include size labels." : "Connect an agent to read the size labels in your photos."}
            </p>
          </div>
          {agent || checking || reading ? (
            <button type="button" className={primary} disabled={busy || checking} onClick={scan}><Icon name="image" />Scan photos</button>
          ) : (
            <button type="button" onClick={onAgents} className={primary}>Set up an agent</button>
          )}
        </>}
      </div>
      {status && <p role="status">{status}</p>}
      {review.length > 0 && <>
        <div ref={list} onScroll={measure} role="group" aria-label="Detected hardware" tabIndex={0}
          className="max-h-[13.25rem] overflow-y-auto overscroll-contain [:root:not([data-scrollbars])_&]:[scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-faint/60"
          style={{ maskImage: `linear-gradient(to bottom, ${more.above ? "transparent, black 24px" : "black"}, ${more.below ? "black calc(100% - 28px), transparent" : "black"})` }}>
          <div>
            {review.map((item) => (
              <label key={item.name} className="flex min-h-8 items-center gap-2 border-t border-line-soft py-1">
                <input type="checkbox" className="accent-accent" disabled={busy} checked={selected.includes(item)}
                  onChange={(e) => setSelected(e.target.checked ? [...selected, item] : selected.filter((i) => i !== item))} />
                <HardwareName item={item} />
              </label>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-4">
          {(more.above || more.below) && (
            <span className="mr-auto flex items-center gap-1.5 text-xs">
              <Icon name={more.below ? "chevron-down" : "chevron-up"} /> Scroll for more
            </span>
          )}
          <button className="chrome text-label hover:text-ink" disabled={busy} onClick={() => { setReview([]); setQuestions([]); setUnsupported([]); setStatus(""); setError(""); }}>Cancel</button>
          <button className={primary} disabled={!selected.length || busy} onClick={save}>Add selected ({selected.length})</button>
        </div>
      </>}
      {([["Needs clarification", questions, setQuestions], ["Unsupported", unsupported, setUnsupported]] as const).map(([title, items, update]) =>
        items.length > 0 && (
          <details key={title} className="border-t border-line-soft pt-2">
            <summary className="cursor-pointer font-medium text-ink">{title} ({items.length})</summary>
            <ul className="mt-1 divide-y divide-line-soft">
              {items.map((item, i) => (
                <li className="flex items-center gap-3 py-2" key={i}>
                  <div className="min-w-0 flex-1 break-words">
                    <p className="text-ink">{item.label}</p>
                    <p>{item.reason}</p>
                  </div>
                  <button type="button" className="chrome text-label text-accent-ink hover:text-accent" disabled={busy}
                    onClick={() => complete(item, () => update((rows) => rows.filter((row) => row !== item)))}>{items === questions ? "Add details" : "Add manually"}</button>
                  <button type="button" className="text-muted hover:text-ink" aria-label={`Dismiss ${item.label}`} disabled={busy}
                    onClick={() => update(items.filter((q) => q !== item))}><Icon name="xmark" /></button>
                </li>
              ))}
            </ul>
          </details>
        )
      )}
      {error && <p role="alert" className="text-fail">{error}</p>}
    </div>
  );
}

import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button, Icon, type HardwareItem } from "@nurb/ui";
import { importHardware, type HardwareQuestion } from "@nurb/workbench/api";
import PixelStatus from "@nurb/workbench/PixelStatus";
import { openFileDialog } from "./dialogs";
import { Tick } from "@nurb/workbench/ToolFields";
import { HardwareName } from "./HardwareDrawer";
import { photoAgent, scanPhotos } from "./hardware";

type Props = {
  agents: { id: string; loggedIn: boolean | null }[];
  /** The agents are still being looked for. */
  checking: boolean;
  onAgents: () => void;
  take: (items: HardwareItem[]) => void;
  complete: (item: HardwareQuestion, resolved: () => void) => void;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  /** What "Scan photos" starts. */
  start: Ref<() => void>;
};

/** What came of reading photos: how far it is, the sizes to check, and what nurb couldn't tell. Nothing until there is something to say. */
export default function HardwareScan({ agents, onAgents, take, complete, busy, setBusy, start }: Props) {
  const agent = photoAgent(agents);
  const [reading, setReading] = useState("");
  const [review, setReview] = useState<HardwareItem[]>([]);
  const [selected, setSelected] = useState<HardwareItem[]>([]);
  const [questions, setQuestions] = useState<HardwareQuestion[]>([]);
  const [unsupported, setUnsupported] = useState<HardwareQuestion[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const [unable, setUnable] = useState(false);
  useImperativeHandle(start, () => () => void scan());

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
    if (!agent) return setUnable(true);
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

  const connect = unable && !agent;
  if (!(connect || reading || status || error || review.length || questions.length || unsupported.length)) return null;
  return (
    <div className="mt-2 mb-1 flex flex-col gap-2.5 rounded-[6px] border border-line bg-raised/40 p-3.5 text-[13px] leading-[18px] text-ink-soft">
      {review.length ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-[14px] leading-5 font-semibold text-ink">Check the sizes before adding</h4>
          <span>{review.length} {review.length === 1 ? "size" : "sizes"} found</span>
        </div>
      ) : reading ? <PixelStatus>{reading}</PixelStatus> : connect ? (
        <div className="flex items-center justify-between gap-3">
          <p>Connect an agent to read the size labels in your photos.</p>
          <Button variant="ink" onClick={onAgents}>Set up an agent</Button>
        </div>
      ) : null}
      {status && <p role="status">{status}</p>}
      {review.length > 0 && <>
        <div ref={list} onScroll={measure} role="group" aria-label="Detected hardware" tabIndex={0}
          className="max-h-[13.25rem] overflow-y-auto overscroll-contain [:root:not([data-scrollbars])_&]:[scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-faint/60"
          style={{ maskImage: `linear-gradient(to bottom, ${more.above ? "transparent, black 24px" : "black"}, ${more.below ? "black calc(100% - 28px), transparent" : "black"})` }}>
          <div>
            {review.map((item) => (
              <label key={item.name} className="flex min-h-9 items-center gap-2.5 border-t border-line-soft py-1 pl-0.5 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent">
                <Tick checked={selected.includes(item)} onChange={(on) => !busy && setSelected(on ? [...selected, item] : selected.filter((i) => i !== item))} />
                <HardwareName item={item} />
              </label>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2">
          {(more.above || more.below) && (
            <span className="mr-auto flex items-center gap-1.5 text-xs">
              <Icon name={more.below ? "chevron-down" : "chevron-up"} /> Scroll for more
            </span>
          )}
          <Button disabled={busy} onClick={() => { setReview([]); setQuestions([]); setUnsupported([]); setStatus(""); setError(""); }}>Cancel</Button>
          <Button variant="ink" disabled={!selected.length || busy} onClick={save}>Add selected ({selected.length})</Button>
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
                    onClick={() => complete(item, () => update((rows) => rows.filter((row) => row !== item)))}>{items === questions ? "Add details" : "Add by hand"}</button>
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

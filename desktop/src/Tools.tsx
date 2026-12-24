import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import clsx from "clsx";
import { Button, Icon, IconButton } from "@nurb/ui";
import { fetchOwned, type Owned } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";
import { usePrinters } from "@nurb/workbench/printerStatus";
import Printers, { ConnectDialog, PrinterRow } from "./Printers";
import ToolPicture from "@nurb/workbench/ToolPicture";
import ToolsSetup from "./ToolsSetup";
import { draftOf, type Draft } from "@nurb/workbench/toolsDraft";
import { drawingOf, inOrder } from "@nurb/workbench/toolKinds";

const FEW = 6;
const SHOWN = 4;

/** The rail's tools: each printer with what it is doing, then the others, a row each. Before anything is saved it
 *  shows what it is for, quietly enough to stay. */
export default function Tools({ onPrinters }: { /** Opens the printers in Settings. */ onPrinters: () => void }) {
  const { printers, canDiscover } = usePrinters();
  const [connecting, setConnecting] = useState<string | null>(null);
  const [owned, setOwned] = useState<Owned | null>(null);
  const [opened, setOpened] = useState<"grid" | "printer" | null>(null);
  // Kept while Settings is open from the setup, so nothing ticked is lost on the way.
  const [draft, setDraft] = useState<Draft | null>(null);
  const [all, setAll] = useState(false);
  const section = useRef<HTMLElement>(null);
  const plus = useRef<HTMLButtonElement>(null);
  const load = useCallback(() => {
    fetchOwned().then(setOwned, () => {});
  }, []);
  useEffect(load, [load]);
  // A tool saved from a chat or Settings, a printer added or named, and an engine that came back.
  useLive((event) => { if (event.kind === "tools" || event.kind === "workshop" || !event.id) load(); });

  const tools = owned ? inOrder(owned.tools, owned.common) : [];
  const unnamed = Boolean(owned?.has_printer) && !printers.length;
  const lane = printers.length > 0 || unnamed;
  const many = tools.length > FEW;
  const rows = many && !all ? tools.slice(0, SHOWN) : tools;
  const nothing = owned && !lane && !tools.length;
  const limit = useRoom(section, `${rows.length} ${printers.length} ${many}`);

  const open = (at: "grid" | "printer" = "grid") => {
    if (!owned) return;
    setDraft(draft ?? draftOf(owned, printers));
    setOpened(at);
  };
  const close = (saved: boolean) => {
    setOpened(null);
    setDraft(null);
    // The plus is new after the first save, so it is found once it is drawn.
    if (saved) requestAnimationFrame(() => plus.current?.focus());
  };
  const connect = connecting === "new" ? undefined : printers.find((printer) => printer.id === connecting);

  if (!owned && !printers.length) return null;
  return (
    <section ref={section} aria-label="Tools" style={{ maxHeight: limit }} className="flex min-h-0 shrink-0 flex-col border-t border-line">
      <div className="flex h-[35px] shrink-0 items-center justify-between pr-2 pl-4">
        <h2 className="text-[13px] leading-[18px] font-semibold text-ink">Tools</h2>
        {nothing ? null : <IconButton ref={plus} icon="plus" label="Add or change tools" aria-haspopup="dialog" className="size-6 text-muted" onClick={() => open()} />}
      </div>
      {nothing ? (
        <div className="flex flex-col gap-2.5 px-4 pb-6">
          <div className="flex justify-between">
            {["hand-saw", "3d-printer", "laser-cutter"].map((tool) => <ToolPicture key={tool} tool={tool} size={56} />)}
          </div>
          <p className="text-[12px] leading-[17px] text-ink-soft">nurb designs for what you have.</p>
          <Button aria-haspopup="dialog" className="h-8 w-full" onClick={() => open()}>Add your tools</Button>
        </div>
      ) : (
        <div className="min-h-0 overflow-y-auto pb-2">
          <Printers printers={printers} onConnect={setConnecting} onManage={onPrinters} />
          {unnamed ? <PrinterRow name="3D printer" line={<span className="truncate text-accent-ink">Choose model</span>} title="Choose its model" onClick={() => open("printer")} /> : null}
          <div className={clsx(lane && rows.length > 0 && "pt-[3px]")}>
            {rows.map((tool) => (
              <Row key={tool.name} title={`Change ${tool.name}`} lane={lane} picture={<ToolPicture tool={drawingOf(tool.name)} size={28} />} onClick={() => open()}>
                {tool.name}
              </Row>
            ))}
            {many ? (
              <Row lane={lane} quiet expanded={all} picture={<Icon name={all ? "chevron-up" : "chevron-down"} />} onClick={() => setAll(!all)}>
                {all ? "Show fewer" : `${tools.length - SHOWN} more`}
              </Row>
            ) : null}
          </div>
        </div>
      )}
      {opened && owned && draft ? (
        <ToolsSetup
          owned={owned}
          printers={printers}
          draft={draft}
          setDraft={setDraft}
          atPrinter={opened === "printer"}
          onFind={canDiscover ? () => setConnecting("new") : undefined}
          onManage={() => {
            setOpened(null);
            onPrinters();
          }}
          take={setOwned}
          close={close}
        />
      ) : null}
      {connecting && (connect || connecting === "new") ? (
        <ConnectDialog printer={connect} printers={printers.filter((p) => p.id && p.status !== undefined)} close={() => setConnecting(null)} />
      ) : null}
    </section>
  );
}

function Row({ picture, lane, quiet, expanded, title, onClick, children }: {
  picture: ReactNode;
  /** Whether a printer stands above, whose wider picture sets where the names start. */
  lane: boolean;
  quiet?: boolean;
  expanded?: boolean;
  title?: string;
  onClick: () => void;
  children: string | string[];
}) {
  return (
    <div className="px-1.5">
      <button
        type="button"
        title={title}
        aria-expanded={expanded}
        onClick={onClick}
        className="group flex h-8 w-full cursor-default items-center gap-2.5 rounded-[4px] px-2.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <span className={clsx("flex shrink-0 justify-center", lane ? "w-10" : "w-7", quiet && "text-muted")}>{picture}</span>
        <span className={clsx("min-w-0 flex-1 truncate text-[13px] leading-[18px]", quiet ? "text-muted group-hover:text-ink" : "text-ink-soft")}>{children}</span>
      </button>
    </div>
  );
}

/** At most half of the rail, but only when this section and the projects don't both fit. */
function useRoom(section: RefObject<HTMLElement | null>, changed: string) {
  const [limit, setLimit] = useState<number>();
  useLayoutEffect(() => {
    const own = section.current;
    const rail = own?.parentElement;
    if (!own || !rail) return;
    const measure = () => {
      const list = rail.querySelector<HTMLElement>("[data-rail-list]");
      const content = own.lastElementChild as HTMLElement | null;
      const wants = (own.firstElementChild as HTMLElement).offsetHeight + 1 + (content?.scrollHeight ?? 0);
      const projects = list ? Array.from(list.children).reduce((sum, child) => sum + (child as HTMLElement).offsetHeight, 12) : 0;
      const others = Array.from(rail.children).filter((node) => node !== own && node !== list).reduce((sum, node) => sum + (node as HTMLElement).offsetHeight, 0);
      setLimit(others + projects + wants <= rail.clientHeight ? undefined : Math.floor(rail.clientHeight / 2));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(rail);
    for (const child of rail.querySelectorAll("[data-rail-list] > *")) watch.observe(child);
    return () => watch.disconnect();
  }, [section, changed]);
  return limit;
}

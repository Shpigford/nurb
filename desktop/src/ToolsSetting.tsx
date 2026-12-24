import { Fragment, useState } from "react";
import clsx from "clsx";
import { AddPrinterDialog, Button } from "@nurb/ui";
import { addPrinter, createCustomPrinter, type Owned, type Workshop } from "@nurb/workbench/api";
import ToolPicture from "@nurb/workbench/ToolPicture";
import { drawingOf, inOrder, tapes } from "@nurb/workbench/toolKinds";
import { about, RowForm } from "./OwnedRow";
import PrinterRows, { slicerChoices } from "./PrinterRows";
import { Group, Line, Missing, RowAction, said, SettingPage, useOpenRow } from "./SettingRows";
import ToolsSetupHost from "./ToolsSetupHost";

const ACROSS = 3;

/** Settings, Tools: what somebody makes things with, for every project. */
export default function ToolsSetting({ owned, workshop, take, takeWorkshop, here, error }: {
  /** Null until the engine answers. */
  owned: Owned | null;
  workshop: Workshop | null;
  take: (owned: Owned) => void;
  takeWorkshop: (workshop: Workshop) => void;
  /** Whether the library is on this computer, and not on another one's engine. */
  here: boolean;
  error?: string | null;
}) {
  const { page, open, setOpen, close } = useOpenRow();
  const [setup, setSetup] = useState(false);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const printers = workshop && (workshop.machines ?? workshop.printers);
  const tools = owned ? inOrder(owned.tools, owned.common) : [];
  const tape = tapes(tools.map((tool) => tool.name));
  const sized = tools.filter((tool) => about(tool, owned!));
  const plain = tools.filter((tool) => !about(tool, owned!));
  const picked = plain.findIndex((tool) => open === `tool ${tool.name}`);

  const add = async (work: () => Promise<Workshop>) => {
    setBusy(true);
    setFailed(null);
    try {
      takeWorkshop(await work());
      setAdding(false);
    } catch (e) {
      setFailed(said(e));
    } finally {
      setBusy(false);
    }
  };
  const addOne = <Button aria-haspopup="dialog" onClick={() => { setFailed(null); setAdding(true); }}>Add a printer</Button>;
  const change = <Button aria-haspopup="dialog" onClick={() => setSetup(true)}>Add or change tools</Button>;
  const form = (tool: Owned["tools"][number], className?: string) => (
    <RowForm key={tool.name} kind="tools" row={tool} owned={owned!} onDone={(name) => close(name && `tool ${name}`)} take={take} className={className} />
  );

  return (
    <SettingPage title="Tools" note="nurb uses these when it picks how to make each piece.">
      <div ref={page} className="flex flex-col gap-7 empty:hidden">
        {printers?.length ? (
          <Group title="3D printers" action={addOne}>
            <PrinterRows workshop={workshop!} owned={owned} take={takeWorkshop} here={here} open={open} setOpen={setOpen} close={close} />
          </Group>
        ) : null}
        {sized.length ? (
          <Group title="Saws and machines" action={change}>
            {sized.map((tool) => {
              const key = `tool ${tool.name}`;
              if (open === key) return form(tool);
              const note = about(tool, owned!)!;
              return (
                <Line key={key} picture={<ToolPicture tool={drawingOf(tool.name)} tape={tape[tool.name]} size={40} />} name={tool.name} note={note}>
                  <RowAction data-row={key} wanted={Boolean(note.add)} aria-label={`${note.add ?? "Change"}, ${tool.name}`} onClick={() => setOpen(key)}>{note.add ?? "Change"}</RowAction>
                </Line>
              );
            })}
          </Group>
        ) : null}
        {plain.length ? (
          <Group title="Other tools" action={sized.length ? null : change}>
            <div className="grid grid-cols-3 gap-2 pt-1.5">
              {plain.map((tool, at) => {
                const key = `tool ${tool.name}`;
                const last = at % ACROSS === ACROSS - 1 || at === plain.length - 1;
                return (
                  <Fragment key={key}>
                    <button
                      type="button"
                      data-row={key}
                      aria-expanded={at === picked}
                      aria-label={`Change ${tool.name}`}
                      title={tool.name}
                      onClick={() => (at === picked ? close() : setOpen(key))}
                      className={clsx(
                        "chrome flex h-11 min-w-0 cursor-default items-center gap-2 rounded-[6px] border px-2 text-left text-[13px] leading-[18px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                        at === picked ? "border-panel-edge bg-raised" : "border-line hover:border-panel-edge hover:bg-raised/60",
                      )}
                    >
                      <ToolPicture tool={drawingOf(tool.name)} tape={tape[tool.name]} size={28} />
                      <span className="min-w-0 truncate">{tool.name}</span>
                    </button>
                    {/* The form stands under the tile's own row, so no tile moves sideways. */}
                    {last && picked >= 0 && Math.floor(picked / ACROSS) === Math.floor(at / ACROSS) ? (
                      <div className="col-span-3 rounded-[6px] border border-line px-3.5">{form(plain[picked], "")}</div>
                    ) : null}
                  </Fragment>
                );
              })}
            </div>
          </Group>
        ) : null}
        {owned && printers && !tools.length && printers.length ? (
          <Missing pictures={["hand-saw", "laser-cutter", "cricut"]} title="Other tools" note="Have a saw, a laser or a Cricut? nurb can plan for it too." action={<Button aria-haspopup="dialog" onClick={() => setSetup(true)}>Add tools</Button>} />
        ) : null}
        {owned && printers && tools.length && !printers.length ? (
          <Missing pictures={["3d-printer"]} title="3D printers" note="Have one? nurb can print some of the pieces." action={addOne} />
        ) : null}
        {owned && printers && !tools.length && !printers.length ? (
          <section aria-label="No tools yet" className="flex flex-col items-start gap-3.5 rounded-[6px] border border-line px-5 pt-[22px] pb-5">
            <div className="flex items-center gap-2.5">
              {["hand-saw", "circular-saw", "3d-printer", "laser-cutter", "cricut"].map((tool) => <ToolPicture key={tool} tool={tool} size={56} />)}
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="text-[14px] leading-5 font-semibold text-ink">No tools yet</h3>
              <p className="text-[13px] leading-[18px] text-ink-soft">Add what you have, and nurb designs for it.</p>
            </div>
            <Button variant="ink" aria-haspopup="dialog" className="h-8! px-3.5!" onClick={() => setSetup(true)}>Add your tools</Button>
          </section>
        ) : null}
      </div>
      {error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null}
      {owned ? (
        <p className="text-[13px] leading-[18px] text-muted">
          nurb keeps this list on {here ? "this computer" : "the computer that has your library"} and tells your AI that there is one. Your AI reads it when it plans something new or you ask about it. When a design is built, your AI also sees what matters for it from the list, like a thickness you measured.
        </p>
      ) : null}
      {setup ? <ToolsSetupHost onPrinters={() => page.current?.parentElement?.scrollIntoView({ block: "start" })} onClose={() => setSetup(false)} /> : null}
      {adding && workshop ? (
        <AddPrinterDialog
          catalogue={workshop.catalogue}
          slicers={slicerChoices(workshop)}
          busy={busy}
          error={failed}
          onAdd={(name) => void add(() => addPrinter(name))}
          onCreateCustom={({ label, bed, slicer, slicer_app }) => {
            if (label) void add(() => createCustomPrinter({ label, bed, slicer, slicer_app }));
          }}
          onClose={() => setAdding(false)}
        />
      ) : null}
    </SettingPage>
  );
}

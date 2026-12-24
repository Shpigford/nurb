import { useEffect, useRef, type ComponentProps } from "react";
import { Button } from "@nurb/ui";
import type { Owned } from "@nurb/workbench/api";
import { materialOf } from "@nurb/workbench/toolKinds";
import HardwareSetting from "./HardwareSetting";
import { aboutSheet, RowForm } from "./OwnedRow";
import { Group, Line, Missing, RowAction, SettingPage, useOpenRow } from "./SettingRows";

/** Settings, Materials and hardware: what somebody keeps around, for every project. */
export default function MaterialsSetting({ owned, take, atHardware, errors, ...hardware }: {
  /** Null until the engine answers. */
  owned: Owned | null;
  take: (owned: Owned) => void;
  /** Opened for the hardware, which can be under a long list of sheets. */
  atHardware: boolean;
  errors: string[];
} & Omit<ComponentProps<typeof HardwareSetting>, "take"> & { takeHardware: ComponentProps<typeof HardwareSetting>["take"] }) {
  const { takeHardware, ...rest } = hardware;
  const { page, open, setOpen, close } = useOpenRow();
  const drawer = useRef<HTMLDivElement>(null);
  const ready = Boolean(owned && rest.items);
  useEffect(() => {
    if (ready && atHardware) drawer.current?.scrollIntoView({ block: "start" });
  }, [ready, atHardware]);
  const adding = open === "material";
  const add = <Button data-row="material" onClick={() => setOpen("material")}>Add a material</Button>;
  const sheets = !owned ? null : owned.materials.length || adding ? (
    <Group key="sheets" title="Sheet materials" action={adding ? null : add}>
      {owned.materials.map((row) => {
        const key = `material ${row.name}`;
        if (open === key) return <RowForm key={key} kind="materials" row={row} owned={owned} onDone={(name) => close(name && `material ${name}`)} take={take} />;
        const note = aboutSheet(row);
        return (
          <Line key={key} picture={materialOf(row.name)} name={row.name} note={note}>
            <RowAction data-row={key} wanted={Boolean(note.add)} aria-label={`${note.add ?? "Change"}, ${row.name}`} onClick={() => setOpen(key)}>{note.add ?? "Change"}</RowAction>
          </Line>
        );
      })}
      {adding ? <RowForm key="new" kind="materials" owned={owned} onDone={() => close()} take={take} /> : null}
    </Group>
  ) : (
    <Missing key="none" pictures={["plywood"]} title="Sheet materials" note="Save the plywood or other sheet you keep around." action={add} />
  );
  const drawn = <div key="hardware" ref={drawer} className="scroll-mt-6"><HardwareSetting {...rest} take={takeHardware} /></div>;
  return (
    <SettingPage title="Materials and hardware" note="What you keep around. nurb plans with it in every project.">
      <div ref={page} className="flex flex-col gap-7">{owned?.materials.length ? [sheets, drawn] : [drawn, sheets]}</div>
      {errors.map((error) => <p key={error} role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p>)}
    </SettingPage>
  );
}

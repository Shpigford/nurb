import { PRINTER, toolUnits } from "@nurb/ui";
import type { Owned, OwnedTool, PrinterProfile } from "./api";
import { tileOf } from "./toolKinds";

/** What a picker holds for a model that isn't in the list. */
export const NOT_LISTED = "not listed";

/** A machine's model, and its two sides as somebody types them: for one that isn't listed, or over a size nurb isn't sure of. */
export type Choice = { model: string; size: [string, string]; typing?: boolean };
export const NONE: Choice = { model: "", size: ["", ""] };

export type Draft = { ticked: string[]; choices: Record<string, Choice>; other: string };

export const parts = (text: string) => text.split(",").map((name) => name.trim()).filter(Boolean);

/** The saved tools on their tiles. A second one of a kind has no tile left, so it is in the typed ones. */
export function saved(owned: Pick<Owned, "tools" | "common">) {
  const kept: Record<string, OwnedTool> = {};
  const typed: string[] = [];
  for (const tool of owned.tools) {
    const tile = tileOf(tool, owned.common);
    if (tile && !kept[tile]) kept[tile] = tool;
    else typed.push(tool.name);
  }
  return { kept, typed };
}

export const sides = (reach = ""): [string, string] => {
  const [a = "", b = a] = reach.replace(/ (in|mm)$/, "").split(" × ");
  return [a, b];
};

export function choiceOf(tool: OwnedTool, units: "in" | "mm"): Choice {
  if (tool.model) return { ...NONE, model: tool.model };
  if (!tool.takes) return NONE;
  return { model: NOT_LISTED, size: sides(tool.reach?.[units]) };
}

export function draftOf(owned: Owned, printers: PrinterProfile[]): Draft {
  const { kept, typed } = saved(owned);
  const units = toolUnits(owned.units);
  return {
    ticked: [...(printers.length || owned.has_printer ? [PRINTER] : []), ...Object.keys(kept)],
    choices: Object.fromEntries(Object.entries(kept).map(([tile, tool]) => [tile, choiceOf(tool, units)])),
    other: typed.join(", "),
  };
}

/** What the engine gets: names, and what changed about a machine. A tool nobody touched keeps its name and its sizes. */
export function rowsOf(draft: Draft, owned: Pick<Owned, "tools" | "common" | "units">) {
  const { kept, typed } = saved(owned);
  const units = toolUnits(owned.units);
  const rows = owned.common.filter((tool) => draft.ticked.includes(tool.name)).map((tool) => {
    const was = kept[tool.name];
    const choice = draft.choices[tool.name] ?? NONE;
    if (!tool.models) return was?.name ?? tool.name;
    if (was && JSON.stringify(choice) === JSON.stringify(choiceOf(was, units))) return was.name;
    const listed = choice.model && choice.model !== NOT_LISTED;
    const [a, b] = choice.size.map((side) => side.trim());
    // A size somebody looked at and left alone is still nurb's, and never saved as theirs.
    const theirs = choice.typing && `${a} ${b}` !== sides(tool.models.find((one) => one.name === choice.model)?.reach?.[units]).join(" ");
    return {
      name: listed ? choice.model : tool.name,
      ...(was ? { was: was.name } : {}),
      ...(choice.model === NOT_LISTED || theirs ? { takes: a || b ? `${a} x ${b} ${units}` : "" } : {}),
    };
  });
  // A saved name can have a comma or an "and" in it, so it is taken out whole before the rest is split.
  let other = draft.other;
  for (const name of [...typed].sort((a, b) => b.length - a.length)) {
    const whole = new RegExp(`(^|,)\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*(?=,|$)`, "i");
    if (!whole.test(other)) continue;
    other = other.replace(whole, "$1");
    rows.push(name);
  }
  return { rows: [...(draft.ticked.includes(PRINTER) ? [PRINTER] : []), ...rows], other: parts(other).join(", ") };
}

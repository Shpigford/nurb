import { PRINTER, toolUnits } from "@nurb/ui";
import { addFirstPrinter, setUpTools, type Owned, type OwnedTool, type PrinterProfile } from "./api";
import { ORIGIN, tileOf } from "./toolKinds";

/** What a picker holds for a model that isn't in the list. */
export const NOT_LISTED = "not listed";

/** A machine's model, and its two sides as somebody types them: for one that isn't listed, or over a size nurb isn't sure of. */
export type Choice = { model: string; size: [string, string]; typing?: boolean; /** Only once somebody typed one, for a tool with a `usual_bit`. */ bit?: string };
export const NONE: Choice = { model: "", size: ["", ""] };

export type Draft = { ticked: string[]; choices: Record<string, Choice>; other: string; /** Whether Other is ticked. Until somebody touches it, it is when there is something typed. */ more?: boolean };

export const isMore = (draft: Draft) => draft.more ?? draft.other !== "";
/** What was typed beside the tiles. Unticking Other leaves it out, and it is back when that is ticked again. */
export const otherOf = (draft: Draft) => (isMore(draft) ? draft.other : "");

/** The draft after somebody chose a model. A Shaper Origin is in the CNC list too, and has its own tile. */
export function chose(draft: Draft, tools: { name: string }[], tool: string, choice: Choice): Partial<Draft> {
  if (choice.model !== ORIGIN || !tools.some(({ name }) => name === ORIGIN)) return { choices: { ...draft.choices, [tool]: choice } };
  return { ticked: [...draft.ticked.filter((name) => name !== tool && name !== ORIGIN), ORIGIN], choices: { ...draft.choices, [tool]: NONE } };
}

export const NOTHING: Draft = { ticked: [], choices: {}, other: "" };

/** Whether it says anything yet: a tool ticked, or one typed that nurb doesn't list. */
export const answered = (draft: Draft) => draft.ticked.length > 0 || parts(otherOf(draft)).length > 0;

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
  const units = toolUnits(owned.unit);
  return {
    ticked: [...(printers.length || owned.has_printer ? [PRINTER] : []), ...Object.keys(kept)],
    choices: Object.fromEntries(Object.entries(kept).map(([tile, tool]) => [tile, choiceOf(tool, units)])),
    other: typed.join(", "),
  };
}

/** An open draft after the list changed somewhere else: what this person changed since `was` stays, and the rest follows `now`. */
export function rebase(draft: Draft, was: Draft, now: Draft): Draft {
  const differs = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
  const names = (key: (one: Draft) => string[]) => [...new Set([draft, now].flatMap(key))];
  const ticked = names((one) => one.ticked).filter((tile) => (draft.ticked.includes(tile) !== was.ticked.includes(tile) ? draft : now).ticked.includes(tile));
  const choices = Object.fromEntries(names((one) => Object.keys(one.choices)).map((tile) => [tile, (differs(draft.choices[tile], was.choices[tile]) ? draft : now).choices[tile] ?? NONE]));
  // Something typed elsewhere meanwhile is in sight, so nobody loses it to an unticked Other.
  const had = parts(was.other);
  const other = draft.other === was.other ? now.other : [...parts(draft.other), ...parts(now.other).filter((name) => !had.includes(name))].join(", ");
  return { ticked, choices, other, more: now.other === was.other ? draft.more : undefined };
}

/** What the engine gets: names, and what changed about a machine. A tool nobody touched keeps its name and its sizes. */
export function rowsOf(draft: Draft, owned: Pick<Owned, "tools" | "common" | "unit">) {
  const { kept, typed } = saved(owned);
  const units = toolUnits(owned.unit);
  const rows = owned.common.filter((tool) => draft.ticked.includes(tool.name)).map((tool) => {
    const was = kept[tool.name];
    const choice = draft.choices[tool.name] ?? NONE;
    if (!tool.models) {
      const bit = choice.bit?.trim();
      if (bit === undefined || bit === (was?.bit ?? tool.usual_bit?.[units])) return was?.name ?? tool.name;
      return { name: was?.name ?? tool.name, ...(was ? { was: was.name } : {}), bit: /^[\d\s./,-]+$/.test(bit) ? `${bit} ${units}` : bit };
    }
    if (was && JSON.stringify(choice) === JSON.stringify(choiceOf(was, units))) return was.name;
    const listed = choice.model && choice.model !== NOT_LISTED;
    const [a, b] = choice.size.map((side) => side.trim());
    // A size somebody looked at and left alone is still nurb's, and never saved as theirs.
    const theirs = choice.typing && `${a} ${b}` !== sides(tool.models.find((one) => one.name === choice.model)?.reach?.[units]).join(" ");
    return {
      // A name they typed for a machine nurb doesn't know stays.
      name: listed ? choice.model : was && !was.model ? was.name : tool.name,
      ...(was ? { was: was.name } : {}),
      ...(choice.model === NOT_LISTED || theirs ? { takes: a || b ? `${a} x ${b} ${units}` : "" } : choice.typing && was?.takes ? { takes: "" } : {}),
    };
  });
  // A saved name can have a comma or an "and" in it, so it is taken out whole before the rest is split.
  let other = otherOf(draft);
  for (const name of [...typed].sort((a, b) => b.length - a.length)) {
    const whole = new RegExp(`(^|,)\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*(?=,|$)`, "i");
    if (!whole.test(other)) continue;
    other = other.replace(whole, "$1");
    rows.push(name);
  }
  return { rows: [...(draft.ticked.includes(PRINTER) ? [PRINTER] : []), ...rows], other: parts(other).join(", ") };
}

/** Saves the whole list, and a new printer by its model alone. Its row in the rail offers the connection. */
export async function saveTools(draft: Draft, owned: Owned): Promise<Owned> {
  const model = draft.choices[PRINTER]?.model;
  if (draft.ticked.includes(PRINTER) && model && model !== NOT_LISTED) await addFirstPrinter(model);
  const { rows, other } = rowsOf(draft, owned);
  return setUpTools(rows, other, toolUnits(owned.unit));
}

/** What to say when that failed. A lost connection has only the browser's words, which help nobody. */
export const unsaved = (e: unknown) =>
  e instanceof Error && e.name === "ApiError" && !e.message.startsWith("/api/") ? e.message : "nurb couldn’t save your tools. Try again.";

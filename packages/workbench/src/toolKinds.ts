import type { CommonTool } from "@nurb/ui";
import type { OwnedTool } from "./api";

export const CUTTER = /cricut|silhouette|cameo|scan ?n ?cut|cutting machine|vinyl cutter/i;
export const CNC = /\bcnc\b|x-?\s?carve|shapeoko|\bnomad\b|onefinity|longmill|altmill|genmitsu|bobscnc|maslow|shaper origin|stepcraft|millright|foxalien|\b30(18|20)\b|\b40(30|40)\b|\b6040\b/i;
export const LASER = /laser|glowforge|xtool|\bk40\b|omtech|ortur|atomstack|sculpfun|falcon|gweike/i;

/** The router held in the hand: a tile of its own, and a CNC router for everything that is made with it. */
export const ORIGIN = "Shaper Origin";

/** The tools with a drawing of their own. Everything else gets the toolbox. */
const DRAWN: Record<string, string> = {
  "3D printer": "3d-printer",
  Drill: "drill",
  "Hand saw": "hand-saw",
  Jigsaw: "jigsaw",
  "Circular saw": "circular-saw",
  "Table saw": "table-saw",
  Router: "router",
  "Laser cutter": "laser-cutter",
  Cricut: "cricut",
  "CNC machine": "cnc-machine",
  "Shaper Origin": "shaper-origin",
};

/** A name for a narrow row. The drawing beside it already says Cricut. */
export const shortName = (name: string) => name.replace(/^Cricut (?=\S)/, "");

export function drawingOf(name: string): string {
  const exact = Object.keys(DRAWN).find((tool) => tool.toLowerCase() === name.trim().toLowerCase());
  if (exact) return DRAWN[exact];
  if (CUTTER.test(name)) return "cricut";
  if (/shaper\W*origin/i.test(name)) return "shaper-origin";
  if (CNC.test(name)) return "cnc-machine";
  if (LASER.test(name)) return "laser-cutter";
  // As the engine reads them for Make, in sheets.saw_of.
  const saw = [/table ?saw/i, /circular ?saw|track ?saw|skil ?saw/i, /jig ?saw/i, /hand ?saw|pull ?saw|panel ?saw/i, /band ?saw/i].findIndex((words) => words.test(name));
  if (saw >= 0) return ["table-saw", "circular-saw", "jigsaw", "hand-saw", "band-saw"][saw];
  if (/router/i.test(name)) return "router";
  return "other";
}

/** A name's letters and numbers as a person sees them, accents and all, in any script. */
const lettersOf = (name: string) => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name)].map(({ segment }) => segment).filter((one) => /[\p{L}\p{N}]/u.test(one));
const capital = (letter: string) => {
  const big = letter.toLocaleUpperCase();
  return lettersOf(big).length === 1 ? big : letter;
};

/** What the tape on each toolbox says, by the tool's name: its first letter, and a second one where two of them start alike. */
export function tapes(names: string[]): Record<string, string> {
  const boxes = [...new Set(names)].filter((name) => drawingOf(name) === "other" && lettersOf(name).length);
  const first = (name: string) => capital(lettersOf(name)[0]);
  const said: Record<string, string> = {};
  for (const name of boxes) {
    const alike = boxes.filter((one) => first(one) === first(name));
    if (alike.length === 1) {
      said[name] = first(name);
      continue;
    }
    // "Heat gun" is HG, and "Hammer" is Ha.
    const second = name.trim().split(/\s+/).slice(1).map((word) => lettersOf(word)[0]).filter(Boolean).map(capital);
    const more = [...second, ...lettersOf(name).slice(1).map((letter) => letter.toLocaleLowerCase())].map((letter) => first(name) + letter);
    said[name] = more.find((two) => !Object.values(said).includes(two)) ?? first(name);
  }
  return said;
}

/** The tile a saved tool belongs to, or none for one somebody typed. Another maker's cutting machine is typed: the tile says Cricut. */
export function tileOf(tool: OwnedTool, common: CommonTool[]): string | undefined {
  const exact = common.find((one) => one.name.toLowerCase() === tool.name.toLowerCase())?.name;
  if (exact) return exact;
  return tool.is === "Cricut" && !/cricut/i.test(tool.name) ? undefined : tool.is;
}

/** What says most about somebody first: their machines, then the big tools, then what most people have, then what they typed. */
const TELLING = ["Laser cutter", "Cricut", "CNC machine", "Shaper Origin", "Table saw", "Circular saw", "Jigsaw", "Drill", "Router", "Hand saw"];

export function inOrder(tools: OwnedTool[], common: CommonTool[]): OwnedTool[] {
  const place = (tool: OwnedTool) => {
    const at = TELLING.indexOf(tileOf(tool, common) ?? "");
    return at < 0 ? Infinity : at;
  };
  return [...tools].sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
}

/** "a 1/4 in bit" and "an 8 mm bit". */
export const cutsWith = (bit: string) => `Cuts with ${/^(8|11|18)(?!\d)/.test(bit) ? "an" : "a"} ${bit} bit`;

/** The drawing of a sheet, by its name. */
export function materialOf(name: string): string {
  if (/\b(ply|mdf)\b|plywood|hardboard/i.test(name)) return "plywood";
  if (/steel|alumini?um|brass|copper|titanium/i.test(name)) return "metal";
  if (/acrylic|polycarbonate/i.test(name)) return "acrylic";
  if (/vinyl|iron.?on|\bhtv\b/i.test(name)) return "vinyl";
  if (/card|paper/i.test(name)) return "card";
  return "board";
}

/** Names as somebody says them: "a, b and c". */
export const both = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

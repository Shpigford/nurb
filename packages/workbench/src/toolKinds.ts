import type { CommonTool } from "@nurb/ui";
import type { OwnedTool } from "./api";

export const CUTTER = /cricut|silhouette|cameo|scan ?n ?cut|cutting machine|vinyl cutter/i;
export const CNC = /\bcnc\b|x-?\s?carve|shapeoko|\bnomad\b|onefinity|longmill|altmill|genmitsu|bobscnc|maslow|shaper origin|stepcraft|millright|foxalien|\b30(18|20)\b|\b40(30|40)\b|\b6040\b/i;
export const LASER = /laser|glowforge|xtool|\bk40\b|omtech|ortur|atomstack|sculpfun|falcon|gweike/i;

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
};

export function drawingOf(name: string): string {
  const exact = Object.keys(DRAWN).find((tool) => tool.toLowerCase() === name.trim().toLowerCase());
  if (exact) return DRAWN[exact];
  if (CUTTER.test(name)) return "cricut";
  if (CNC.test(name)) return "cnc-machine";
  if (LASER.test(name)) return "laser-cutter";
  if (/band ?saw/i.test(name)) return "band-saw";
  if (/router/i.test(name)) return "router";
  return "other";
}

/** The tile a saved tool belongs to, or none for one somebody typed. Another maker's cutting machine is typed: the tile says Cricut. */
export function tileOf(tool: OwnedTool, common: CommonTool[]): string | undefined {
  const exact = common.find((one) => one.name.toLowerCase() === tool.name.toLowerCase())?.name;
  if (exact) return exact;
  return tool.is === "Cricut" && !/cricut/i.test(tool.name) ? undefined : tool.is;
}

/** The machines first, then the order of the setup, then what somebody typed. */
export function inOrder(tools: OwnedTool[], common: CommonTool[]): OwnedTool[] {
  const names = common.map((one) => one.name);
  const machines = ["Laser cutter", "Cricut", "CNC machine"];
  const place = (tool: OwnedTool) => {
    const tile = tileOf(tool, common);
    if (!tile) return Infinity;
    return machines.includes(tile) ? machines.indexOf(tile) - machines.length : names.indexOf(tile);
  };
  return [...tools].sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
}

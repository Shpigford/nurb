import { PRINTER } from "@nurb/ui";
import { wayOf, type Have } from "./starterPicks";
import { both } from "./toolKinds";

/** What the library chat says before anybody wrote in it. */
export type LibraryIdeas = { sentence: string; tries: string[]; placeholder: string };

const PRINTING = "What’s printing right now?";
const TRIES: Record<string, string[]> = {
  wood: ["A workbench that fits a 6 ft wall", "A shelf from one sheet of plywood", "A planter box for the porch"],
  "Laser cutter": ["A box for index cards, 3 × 5 in", "Coasters with our initials", "A stand for my headphones"],
  Cricut: ["Labels for my spice jars", "A sticker of our dog for the car", "A box for a mug, from cardstock"],
  "CNC machine": ["A tray with a pocket for my keys", "A house number sign", "Stool legs that slot together"],
  [PRINTER]: ["A clip that holds the spool end", "A tray for my hex keys", "A hook for the shop vac hose"],
};

/** `have` is what they saved, or what they are ticking. `connected` says a printer can tell nurb what it is doing. */
export function libraryIdeas({ have, saved, printers, connected }: { have: Have | null; saved: boolean; printers: number; connected: boolean }): LibraryIdeas {
  const tools = Object.keys(have ?? {});
  const ways = [...new Set(tools.map(wayOf))];
  const prints = ways.includes(PRINTER);
  // A drill alone makes nothing out of wood.
  const saws = tools.filter((tool) => /saw$/i.test(tool)).length;
  const others = ways.filter((way) => way !== PRINTER && (way !== "wood" || saws));

  let tries = ["A wall shelf for my paint cans", "A box for my drill bits, with a lid", "What can nurb make?"];
  if (prints && others.length) {
    const sheet = others.some((way) => way !== "Cricut");
    tries = [...(sheet ? ["What can I make from scrap plywood?", "A drawer cabinet for screws"] : TRIES.Cricut.slice(0, 2)), connected ? PRINTING : TRIES[PRINTER][1]];
  } else if (prints) {
    tries = [...(connected ? [PRINTING] : []), ...TRIES[PRINTER]].slice(0, 3);
  } else if (others.length) {
    // A turn for each way of making, until there are three.
    tries = [0, 1, 2].flatMap((at) => others.map((way) => (way === "wood" && at === 2 && tools.includes("Router") ? "A stand for my router" : TRIES[way][at]))).slice(0, 3);
  }

  const ask = connected ? "Ask what’s printing, or say" : "Say";
  let sentence = `${ask} what you want to make, and it opens as a new part.`;
  if (saved && prints && others.length) sentence = `${ask} what you want to make. nurb combines your tools when that makes a better part.`;
  else if (saved && others.length) {
    const mine = [...others.filter((way) => way !== "wood").map((way) => have![way]).map((name) => (name === "Laser cutter" ? "laser cutter" : name)), ...(saws ? [saws > 1 ? "saws" : "saw"] : []), ...["Drill", "Router"].filter((tool) => saws && tools.includes(tool)).map((tool) => tool.toLowerCase())];
    sentence = `Say what you want to make, and it opens as a new part, planned for your ${both(mine)}.`;
  } else if (!saved) sentence = "Say what you want to make, and it opens as a new part. nurb works out how to make it with what you have.";

  return { sentence, tries, placeholder: saved && prints ? `Ask about your ${printers > 1 ? "printers" : "printer"}, or describe a part` : "Describe what you want to make" };
}

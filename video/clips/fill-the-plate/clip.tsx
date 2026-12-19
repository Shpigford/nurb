import type { Shot, Take, View } from "../../src/Clip";

export const size: [number, number] = [1440, 1120];
export const end = { feature: "Fill the plate", line: "New in nurb 1.39 for Mac, Windows and Linux", bars: 1.2 };

const page: Omit<View, "at"> = { x: 920, y: 594, w: 1052 }; // the part and its sliders, without the chat
const plate: Omit<View, "at"> = { x: 765, y: 598, w: 620 };
const still = (view: Omit<View, "at">, closer = 1): View[] => [{ ...view, at: 0 }, { ...view, w: view.w * closer, at: 4 }];

const visible = (take: Take, at: number) => take.watched.visibility?.filter(([t]) => t <= at).pop()?.[1] !== "hidden";

/** Every layout the search found between two moments, each on screen as long as the next. The
 * take shows an old one while the window is covered, so those are left out. */
function layouts(take: Take, from: number, to: number, seconds: number): [number, number][] {
  const found = take.watched.copies.filter(([at, n]) => at > from && at < to && n !== "1" && visible(take, at + 0.2));
  const slot = seconds / found.length;
  return found.flatMap(([at], i): [number, number][] => [[i * slot, at + 0.2], [(i + 1) * slot - 0.001, at + 0.2]]);
}

// 44, 65 and 73 each land three bars after the last, where sections.json changes the music.
export function shots(take: Take, bar: number): Shot[] {
  const { reach, fill, full, resize, resized, refilled } = take.marks;
  const { copies } = take.watched;
  const rows = copies.find(([, n]) => Number(n) > 1)![0];
  const most = copies.filter(([at]) => at < full).pop()![0];
  const again = copies.find(([at]) => at > resized)![0];
  const mostAgain = copies.filter(([at]) => at < refilled).pop()![0];
  return [
    { seconds: bar, time: layouts(take, rows + 1, full, bar), view: still(plate, 0.94), lines: ["How many hooks", "fit on one plate?"], note: "Sped up" },
    { seconds: bar, time: [[0, 0.1], [bar, 0.1 + bar]], view: still(page), lines: ["Start with one hook."] },
    { seconds: bar, time: [[0, reach], [rows + 0.2 - reach, rows + 0.2]], view: [{ ...page, at: 0 }, { x: 1196, y: 768, w: 480, at: 0.9 }], lines: ["Press", "Fill the plate."] },
    { seconds: bar, time: [[0, rows + 0.15], [bar, rows + 0.15]], view: still(plate), count: { of: "copies", lines: ["hooks in", "straight rows"] } },
    { seconds: 2 * bar, time: layouts(take, rows + 0.1, most, 2 * bar), view: still(plate, 0.94), count: { of: "copies", lines: ["as nurb turns", "them to fit more"] }, note: `Sped up from ${Math.round(full - fill)} seconds` },
    { seconds: bar, time: [[0, full + 0.3], [bar, full + 0.3 + bar]], view: [{ ...plate, w: plate.w * 0.94, at: 0.4 }, { ...page, at: 1.2 }], count: { of: "copies", lines: ["hooks on the", "same plate"] } },
    { seconds: bar, time: [[0, resize + 0.3], [bar, resize + 0.3 + bar]], view: [{ ...page, at: 0 }, { x: 1190, y: 313, w: 500, at: 0.8 }], lines: ["Change the size", "and it fills again."] },
    { seconds: bar, time: layouts(take, again - 0.1, mostAgain, bar), view: still(plate, 0.94), count: { of: "copies", lines: ["shorter hooks", "and climbing"] }, note: `Sped up from ${Math.round(refilled - resized)} seconds` },
    { seconds: bar, time: [[0, refilled + 0.4], [bar, refilled + 0.4 + bar]], view: [{ ...plate, at: 0.4 }, { x: 1196, y: 774, w: 480, at: 1.2 }], count: { of: "copies", lines: ["shorter hooks", "on one plate"] } },
  ];
}

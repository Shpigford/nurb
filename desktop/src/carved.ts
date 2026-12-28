// The picture somebody has until they choose one: the first letter of their name, cut out of wood. For the app's own
// window, which can't take anything of the app's page, and for Settings.
export const FRONT = "#cfa56d";
export const EDGE = "#8d683c";
export const CARVED = { "text-anchor": "middle", "font-size": 27, "font-weight": 700, "stroke-width": 1, "stroke-linejoin": "round" } as const;

const DEEP = 10;
/** Where the same letter stands, over and over, from its back to its front, in a square of 52. */
export const carved = () => Array.from({ length: DEEP + 1 }, (_, n) => ({ x: 28.5 - n * 0.55, y: 33.5 + n * 0.3, front: n === DEEP }));

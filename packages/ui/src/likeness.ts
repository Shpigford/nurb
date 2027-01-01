/** Everyday things nearly everybody has held, by their sides in mm, longest first. */
const THINGS: [string, number, number, number][] = [
  ["a die", 16, 16, 16],
  ["a golf ball", 43, 43, 43],
  ["a tennis ball", 67, 67, 67],
  ["an AA battery", 50, 14, 14],
  ["a matchbox", 53, 36, 15],
  ["a deck of cards", 91, 66, 19],
  ["a stick of butter", 121, 32, 32],
  ["a hockey puck", 76, 76, 25],
  ["a soda can", 122, 66, 66],
  ["a CD case", 142, 125, 10],
  ["a paperback", 178, 108, 25],
  ["a brick", 194, 92, 57],
  ["a shoebox", 330, 190, 120],
]

/** And by their length alone. A sheet of paper is between the American one and A4. */
const LONG: [string, number][] = [
  ["a paper clip", 33],
  ["an AA battery", 50],
  ["a sticky note", 76],
  ["a bank card", 86],
  ["a light bulb", 110],
  ["a soda can", 122],
  ["a CD case", 142],
  ["a dollar bill", 156],
  ["a paperback", 178],
  ["a new pencil", 190],
  ["a chopstick", 230],
  ["a sheet of paper", 288],
  ["a hammer", 330],
  ["a bowling pin", 381],
  ["a baseball bat", 840],
  ["a guitar", 1000],
]

/** How far a side may be off for the whole thing, and for its length alone. */
const NEAR = 0.12
const NEAR_LONG = 0.05

/** What a part is about as big or as long as, or null where nothing here is near: a wrong comparison is worse than none. */
export function likeness(bbox?: number[] | null): string | null {
  if (bbox?.length !== 3) return null
  const sides = [...bbox].sort((a, b) => b - a)
  const off = ([, ...its]: [string, ...number[]]) => Math.max(...its.map((side, i) => Math.abs(sides[i] - side) / side))
  const best = <T extends [string, ...number[]]>(some: T[], near: number) => some.filter((one) => off(one) <= near).sort((a, b) => off(a) - off(b))[0]?.[0]
  const big = best(THINGS, NEAR)
  if (big) return `About as big as ${big}`
  const long = best(LONG, NEAR_LONG)
  return long ? `About as long as ${long}` : null
}

import { DRIVEN } from "../steps/way"
import type { Step } from "../steps/thing"

/** The longest a video may be, and how long it shows the whole thing at its start and its end, in seconds. */
export const [LONGEST, OPENS, CLOSES] = [30, 1.1, 4.2]
const BRISK = 1.15
/** A step shorter than this is only a flash. */
const LEAST = 0.9
const LETTERS = 28

/** How long each step is on, out of how long it takes by hand. Long ones hurry more than short ones, because the twentieth screw tells nobody anything new. */
export function pace(natural: number[], room = LONGEST - OPENS - CLOSES): number[] {
  const sum = (all: number[]) => all.reduce((a, b) => a + b, 0)
  const wanted = natural.map((one) => one / BRISK)
  if (sum(wanted) <= room) return wanted
  const least = Math.min(LEAST, (room / natural.length) * 0.8)
  const at = (much: number) => wanted.map((one) => Math.min(one, Math.max(least, much * one ** 0.6)))
  let [low, high] = [0, 100]
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2
    if (sum(at(middle)) > room) high = middle
    else low = middle
  }
  return at(low)
}

/** What a step puts in, in as few words as nurb has. Nothing for pieces that only have a letter. Screws and pads are seen anyway. */
export function wordOf(step: Pick<Step, "parts">): string {
  const own = step.parts.map(({ part }) => part).filter(({ kind }) => !DRIVEN.includes(kind))
  const main = own.filter(({ kind }) => kind !== "stick")
  const names = [...new Set((main.length ? main : own).map(({ name }) => name.split(/[,(]/)[0].trim()))].filter((name) => name && name.length <= LETTERS && !/^Piece [A-Z]{1,2}$/.test(name))
  const both = names.join(" and ")
  const said = names.length > 2 ? "" : both.length > LETTERS ? names[0] : both
  return said.replace(/^./, (one) => one.toUpperCase())
}

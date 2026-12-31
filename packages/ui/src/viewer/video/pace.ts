import { DRIVEN } from "../steps/way"
import type { Step } from "../steps/thing"

/** The longest a film or a video may be, and how long it shows the whole thing at its start and its end, in seconds. PROTOCOL.md has the first one too. */
export const [LONGEST, OPENS, CLOSES] = [90, 1.1, 4.2]
/** Times as fast as by hand. Somebody follows every step at the first, and the second is the most that one is hurried for the sake of the length. */
const [EASY, BRISK] = [1.15, 1.5]
/** So long somebody needs to see what comes and to read its name, in seconds. */
const READ = 1.6
/** When all steps together take longer than this by hand, the film saves time on what repeats: `Thing.shorten`. */
export const LONG = 40
const LETTERS = 28

const sum = (all: number[]) => all.reduce((a, b) => a + b, 0)

/** How long each step is on, out of how long it takes by hand and whether it shows nothing new. The length follows from that. Only where it would be longer
 * than somebody watches do steps go brisker: first those that show nothing new, then all. Only a huge design, for which that isn't enough, goes faster still. */
export function pace(steps: { seconds: number; again?: boolean }[], room = LONGEST - OPENS - CLOSES): number[] {
  // From 0 to 1 only what repeats goes brisker, and from 1 to 2 the rest.
  const at = (hurry: number) => steps.map(({ seconds, again }) => Math.max(seconds / (EASY + (BRISK - EASY) * Math.min(Math.max(again ? hurry : hurry - 1, 0), 1)), Math.min(seconds / EASY, READ)))
  if (sum(at(0)) <= room) return at(0)
  const most = at(2)
  if (sum(most) > room) return most.map((one) => (one * room) / sum(most))
  let [low, high] = [0, 2]
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2
    if (sum(at(middle)) > room) low = middle
    else high = middle
  }
  return at(high)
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

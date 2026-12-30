import { Step } from '../steps/thing';
/** The longest a video may be, and how long it shows the whole thing at its start and its end, in seconds. */
export declare const LONGEST: number, OPENS: number, CLOSES: number;
/** How long each step is on, out of how long it takes by hand. Long ones hurry more than short ones, because the twentieth screw tells nobody anything new. */
export declare function pace(natural: number[], room?: number): number[];
/** What a step puts in, in as few words as nurb has. Nothing for pieces that only have a letter. Screws and pads are seen anyway. */
export declare function wordOf(step: Pick<Step, "parts">): string;

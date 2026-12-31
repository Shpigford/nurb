import { Step } from '../steps/thing';
/** The longest a film or a video may be, and how long it shows the whole thing at its start and its end, in seconds. PROTOCOL.md has the first one too. */
export declare const LONGEST: number, OPENS: number, CLOSES: number;
/** When all steps together take longer than this by hand, the film saves time on what repeats: `Thing.shorten`. */
export declare const LONG = 40;
/** How long each step is on, out of how long it takes by hand and whether it shows nothing new. The length follows from that. Only where it would be longer
 * than somebody watches do steps go brisker: first those that show nothing new, then all. Only a huge design, for which that isn't enough, goes faster still. */
export declare function pace(steps: {
    seconds: number;
    again?: boolean;
}[], room?: number): number[];
/** What a step puts in, in as few words as nurb has. Nothing for pieces that only have a letter. Screws and pads are seen anyway. */
export declare function wordOf(step: Pick<Step, "parts">): string;

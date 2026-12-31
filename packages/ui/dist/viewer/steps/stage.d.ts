import { Vector3 } from 'three';
import { Grade } from './grade';
import { Step, Thing } from './thing';
import { PictureEye } from './way';
/** A place on the page, in CSS pixels from the left top of the canvas. */
export interface Room {
    left: number;
    top: number;
    width: number;
    height: number;
}
/** A drawn picture that the page shows: how it is looked at, and where it stands. */
export interface Shown {
    eye: PictureEye;
    room: Room;
}
export interface StageState {
    mode: "off" | "step" | "end" | "film";
    playing: boolean;
    paused: boolean;
    /** How often this step has been played to its end. */
    seen: number;
    /** Somebody turned the thing or went in close. */
    turned: boolean;
    /** Which step of the film is on: -1 while it shows the whole thing first, and as many as there are at its end. */
    beat: number;
}
/** The eye: which way it stands, at which point on the table it looks and how many mm a pixel is there. The drawn pictures are flat, and `lens` is how far it has gone from that. */
interface Eye {
    /** 1 while it lies turned over, and its lowest point then. */
    over: number;
    low: number;
    dir: Vector3;
    at: Vector3;
    lens: number;
    scale: number;
    room: Room;
}
/** When each step of the film begins, and how fast it goes. A film takes no longer than somebody watches: 39 seconds, and up to a minute only where
 * there are so many steps that each would be a flash. Long steps hurry more than short ones, by the rule that a saved video has too. */
export declare function filmOf(thing: Thing): {
    rates: number[];
    marks: number[];
    end: number;
    seconds: number;
};
export type Film = ReturnType<typeof filmOf>;
/** A stage that this computer keeps up with, or null when it can't, or has no WebGL. All pieces of the thing have to be made. It is decided
 * once for each design, in well under a second for most, and before anything moves. */
export declare function stageFor(design: string, make: (grade: Grade) => StepStage, still: () => boolean): Promise<StepStage | null>;
/** Draws a thing being put together, and only while something in it moves. */
export declare class StepStage {
    private host;
    private region;
    private thing;
    private heard;
    readonly grade: Grade;
    private sharp;
    readonly film: Film;
    state: StageState;
    /** Seconds into the film. */
    at: number;
    /** How long the frames took to work out and hand over, for whoever measures. */
    spent: number[];
    private renderer;
    private scene;
    private studio;
    private lens;
    private step;
    private t;
    private wait;
    /** A drawn picture was on the page before this step moved. */
    private crosses;
    private from;
    private eye;
    private was;
    private there;
    private hand;
    private going;
    /** The finished thing had its colors before it was shown. */
    private bare;
    private posed;
    private raf;
    private last;
    private watch;
    private theme;
    private size;
    /** For a video: where the thing goes, in place of the page's own room. */
    private room;
    /** Throws where there is no WebGL. `region` is the room that the words leave. */
    constructor(host: HTMLElement, region: () => HTMLElement | null, thing: Thing, heard: {
        state: (state: StageState) => void;
        film: (at: number) => void;
        lost: () => void;
    }, grade?: Grade, sharp?: number);
    private onLost;
    /** How many ms one picture of the whole thing takes here until it is really drawn, or null when the page was hidden meanwhile. Nobody sees it. */
    takes(): Promise<number | null>;
    dispose(): void;
    /** Plays a step, from the picture that the page shows or from where the eye is. */
    play(step: Step, picture: Shown | null): void;
    /** The finished thing. It gets its colors back when it was being put together here. */
    end(picture: Shown | null): void;
    watchFilm(at?: number): void;
    /** Goes over to a drawn picture, and calls `done` when it stands just like it. */
    leave(picture: Shown | null, done: () => void): void;
    /** The one button: pauses, goes on, or plays the step again, slower from the second time on. */
    press(): void;
    seek(at: number): void;
    hold(paused: boolean): void;
    /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
    still(at: number, room: Room, draws?: boolean): void;
    /** How much of the canvas is seen, for whoever draws it elsewhere. */
    get faint(): number;
    get canvas(): HTMLCanvasElement;
    /** How far all that is there goes in the picture, in CSS pixels, as the last moment had it. */
    reach(): Room;
    turn(x: number, y: number): void;
    slide(x: number, y: number): void;
    /** Goes in or out at a point of the canvas. */
    zoom(by: number, x: number, y: number): void;
    turnBack(): void;
    private handed;
    private say;
    private begin;
    private beatAt;
    private wake;
    private frame;
    private advance;
    private live;
    /** Where a point of the design is once it lies on the table, turned over or on its way there. */
    private onTable;
    /** What a look has to have in the picture: what moves, and for a video all else there too. */
    private taken;
    /** How the eye stands for a look: as near as everything that moves in it allows, and never nearer than a fifth of the thing. */
    private seen;
    private whole;
    private seenAs;
    private through;
    private lastOf;
    /** Poses the pieces when they moved, and says how the eye stands now. */
    private set;
    draw(from?: Eye): void;
    /** Puts everything in its place, the eye too. `false` where the page has no room. */
    private aim;
}
export {};

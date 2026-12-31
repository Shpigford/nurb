import { Box3, Group, Vector3 } from 'three';
import { Grade } from './grade';
import { Way, Look, Part, Phase, Timeline, Laid, Told } from './way';
/** One step of the thing: what stands there, what comes, and when. */
export interface Step {
    id: string;
    before: number[];
    parts: {
        part: Part;
        way: Way;
    }[];
    looks: Look[];
    /** Nothing stood there before it. */
    first: boolean;
    wires: Laid;
}
/** What the page showed before a step: all that was there, what was new, the wires, and whether it had its real colors. */
export interface Before {
    all: Set<number>;
    fresh: Set<number>;
    wires: number[];
    own?: boolean;
}
/** Where something is seen: standing or turned over, and how low it reaches. */
export interface Stood {
    over: boolean;
    low: number;
}
/** The thing somebody puts together, out of the engine's numbers. A piece is made when a step first needs it. */
export declare class Thing {
    readonly told: Told;
    private numbers;
    readonly dark: () => boolean;
    root: Group<import('three').Object3DEventMap>;
    box: Box3;
    middle: Vector3;
    steps: Step[];
    /** All of them. A piece that nurb has no way in for appears in its place. */
    film: Step[];
    private pieces;
    /** Its shapes by name. A better answer about the same design takes them over, and the last one that has them throws them away. */
    private shapes;
    private bends;
    private screws;
    private marks;
    private wires;
    private glue;
    private lines;
    private gone;
    /** How much of the whole picture is there, 0 to 1: the finished thing goes as one before its film begins. Piece by piece somebody would look into it. */
    faint: number;
    /** Every piece wears its own color all the time, see `wearOwn`. */
    private real;
    private grade;
    /** Its film would be too fast to follow with a visit to every screw. */
    short: boolean;
    constructor(told: Told, numbers: ArrayBuffer, order: string[], before?: Thing | null, /** As the page is, and a project's page has a video for each. */ dark?: () => boolean);
    /** It hangs on a wall, so there is no table under it. */
    get hangs(): boolean;
    get end(): number[];
    has(id: string | undefined): boolean;
    /** All that is in the picture once a step is done. */
    after(step: Step): number[];
    /** The look at screws with a corner of the piece they hold in it. Close behind a large board nobody could tell where they are. */
    private placed;
    /** All that has to be made before a step can be shown, or the finished thing without one. A wire's number comes after those of all pieces. */
    needs(step?: Step): number[];
    private made;
    /** The room that all of a step takes: what stands there, and the ways of what comes. */
    whereabouts(step: Step): Look["box"];
    private around;
    timeline(step: Step, film: boolean): Timeline;
    /** Whether steps before it showed all of its kinds of pieces already. */
    again(step: Step): boolean;
    /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
     * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
    wearOwn(): void;
    /** From now on the film shows only the main things. */
    shorten(): void;
    /** How it stands on the table in a phase: turned over or not, and its lowest point then. */
    stood(step: Step, timeline: Timeline, phase: Phase): Stood;
    lowest(objects: number[], over: boolean): number;
    /** Makes what these need, a little at a time so that the page stays usable. `false` when it was thrown away meanwhile. */
    prepare(objects: number[], still?: () => boolean): Promise<boolean>;
    ready(objects: number[]): boolean;
    private named;
    private lit;
    private edged;
    /** From now on it is drawn like this, with all that is made already. */
    draw(grade: Grade): void;
    private make;
    /** Makes a wire, a round line along its points. */
    private lead;
    /** Shows wires, each as much as this says, from its quiet color at 0 to its own at 1. */
    private laid;
    /** The drive on a screw's head, because one that is drawn as a plain cylinder doesn't show that it turns. */
    private markOf;
    /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
     * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
    pose(step: Step, t: number, film: boolean, crossed: number, was: Before | null): void;
    /** Whether a step only puts what the finished thing is for in its place. */
    private isFor;
    /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
    finish(t: number, was?: Before | null): void;
    private move;
    private wear;
    /** Draws a piece with its springs pushed back. */
    private bend;
    /** Which way the side of a piece looks that this point lies on, so that a drop lies flat on it. */
    private faces;
    private glueOn;
    dispose(): void;
}

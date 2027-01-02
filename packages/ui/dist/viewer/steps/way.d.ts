import { Quaternion, Vector3 } from 'three';
import { Vec3 } from '../ViewerIsland';
/** A pose on the way in: moved by `off` from its place, turned round `about` by [axis, angle] before that, its springs pushed back by `give`. */
export interface Pose {
    off: Vec3;
    turn?: [number, number, number, number];
    give?: number;
}
export interface Spring {
    kind: string;
    at: Vec3;
    along: Vec3;
    out: Vec3;
    deep: number;
    long: number;
    thick: number;
    wide: number;
    reach: number;
}
export interface Part {
    kind: string;
    name: string;
    objects: number[];
    way: Pose[];
    about: Vec3;
    group: number;
    held?: number;
    pitch?: number;
    threaded?: number;
    glue?: Vec3[];
    aside?: number[];
    gives?: {
        objects: number[];
        springs: Spring[];
    }[];
}
/** The side to look from. `over`: the thing lies turned over. */
export interface Look {
    toward: Vec3;
    over: boolean;
    box: [Vec3, Vec3];
    pale?: number[];
}
/** Which of `Told.wires` lie there while pieces move, and once they sit. */
export interface Laid {
    during: number[];
    after: number[];
}
export interface Moves {
    wires?: Laid;
    /** Why nurb has no way in, or "looking" as long as it looks for one. The parts just appear then. */
    still?: string;
    before: number[];
    parts: Part[];
    looks: Look[];
}
/** How a drawn picture is looked at: from where, at what, and how many mm its height shows. */
export interface PictureEye {
    toward: Vec3;
    middle: Vec3;
    tall: number;
}
export interface Told {
    whole: number;
    box: [Vec3, Vec3];
    shapes: {
        corners: [number, number];
        triangles: [number, number];
        size: number;
        wide?: boolean; /** The same in every answer about a design. */
        name?: string;
    }[];
    objects: {
        shape: number;
        at: Vec3;
        color?: string;
        soft?: boolean;
        limp?: boolean; /** Not made: what the thing holds, or a bit of the wall or desk it is on. */
        beside?: "thing" | "place";
    }[];
    end: number[];
    steps: Record<string, Moves | {
        still: string;
        wires?: Laid;
    }>;
    /** Each way that a wire lies at some time. It never moves: one that lies otherwise later is another one. */
    wires?: {
        color: string;
        r: number;
        points: Vec3[];
    }[];
    /** Those of the finished thing. */
    laid?: number[];
    eyes?: Record<string, (PictureEye | null)[]>;
}
export declare const vec: (a: readonly number[]) => Vector3;
export declare const inOut: (t: number) => number;
export declare const out: (t: number) => number;
/** How far `t` is from `a` to `b`, 0 to 1. */
export declare const span: (t: number, a: number, b: number) => number;
/** A way as somebody's hand goes it. Between two poses it moves evenly and turns evenly round one axis, because only that was held against everything there. */
export declare class Way {
    private part;
    private rows;
    private at;
    private stops;
    /** What it turns round while it is screwed in. */
    axis: Vector3;
    about: Vector3;
    long: number;
    constructor(part: Part, reach: number);
    /** Where it is once it has gone this far. */
    pose(far: number): {
        off: Vector3;
        turn: Quaternion;
        give: number;
    };
    /** When it is where: each stretch eased by itself, and the last bit by what holds it. One that somebody has `known` for a while is turned in quicker. */
    plan(whole: number, known?: boolean): {
        legs: Leg[];
        seconds: number;
    };
}
interface Leg {
    t0: number;
    t1: number;
    from: number;
    to: number;
    ease: (u: number) => number;
}
/** How far it has gone, this many seconds after it started. */
export declare function farAt(legs: Leg[], seconds: number, long: number): number;
export interface Bend extends Omit<Spring, "at" | "along" | "out"> {
    at: Vector3;
    along: Vector3;
    out: Vector3;
    side: Vector3;
}
export declare const bendOf: (spring: Spring) => Bend;
/** A point with the springs pushed back. The engine's own sum (`way_in.given`), so change both. */
export declare function given(point: Vector3, bends: Bend[], share: number): Vector3;
export interface Item {
    part: Part;
    way: Way;
    legs: Leg[];
    /** When it comes into the picture, sets off and sits. */
    shown: number;
    start: number;
    end: number;
}
export interface Phase {
    look: Look;
    from: number;
    until: number;
    /** How long the eye travels at its start. */
    travel: number;
    items: Item[];
    /** When the glue goes on. */
    glue: [number, number] | null;
}
export interface Timeline {
    phases: Phase[];
    seconds: number;
}
/** What is turned or pressed into a piece that sits already. */
export declare const DRIVEN: string[];
/** How long a piece stays orange once it sits, and takes to go quiet. */
export declare const STAYS = 0.7;
export declare const QUIET = 0.3;
/** When everything of one step happens. In the film the waits are cut and screws go in nearly together. */
export declare function timelineOf(step: {
    looks: Look[];
    parts: {
        part: Part;
        way: Way;
    }[];
    first: boolean;
}, whole: number, before: Look | null, film: boolean, short?: boolean, known?: boolean): Timeline;
export {};

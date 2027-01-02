import { Group, Vector3 } from 'three';
import { MotionTrack } from './assemblyMotion';
import { bentShape, BentShape } from './bent';
import { standingWater, StandingWater } from './water';
type Spot = [number, number, number];
/** One solid of a thing: what it is, its sizes, its corners, where it sits in the thing and how it is turned. */
type Solid = [kind: "ball" | "cylinder" | "box" | "hull", sizes: number[], corners: Spot[], at: Spot, turned: [number, number, number, number]];
/** A run of the job a design has to do, as the engine recorded it: the things that went in, and where each was in every picture. */
export type PlayedRun = {
    job: string;
    /** What has to happen, in the words the person would use. */
    goal: string;
    /** "worked" and "failed", or "first" and "chosen" where a design is only better than another. */
    which: string;
    /** How many of the runs went like this one, where that says anything. */
    count?: number;
    /** Of many things, how many did it: "19 of 20 screws". */
    average?: string;
    things: {
        called: string;
        parts: Solid[];
    }[];
    /** Seven numbers for each thing and then each piece, picture after picture: where its middle is and how it is turned. */
    rows: Float32Array;
    /** False where the way of a thing says nothing, like a finger's. */
    trail?: boolean;
    /** Where it jams once it is over. */
    marks?: Spot[];
    /** Its seconds aren't real ones, like those of light on its way. */
    timeless?: boolean;
    /** Water that stays somewhere. It rises to there. */
    water?: StandingWater;
    /** The design, bent by what hangs on it. */
    bent?: BentShape;
};
type Said = {
    job: string;
    goal: string;
    which: string;
    count?: number | null;
    average?: string;
    a_second: number;
    frames: number;
    things: PlayedRun["things"];
    pieces: number[];
    rows: string;
    trail?: boolean;
    marks?: Spot[];
    timeless?: boolean;
    water?: Parameters<typeof standingWater>[0];
    bent?: Parameters<typeof bentShape>[0];
};
/** A recorded run as something to move through, with seconds for its positions. Water and a bend have no time of their own: they
 * are shown where they end, and Play shows them coming. */
export declare function playedTrack(said: Said): MotionTrack;
/** All runs of a design. Those of one job that bend are drawn with one scale. */
export declare function playedTracks(said: Said[]): MotionTrack[];
/** Whether its seconds are real ones. */
export declare const timed: (track: MotionTrack) => boolean;
/** The way of each thing through the whole run, in the design's own mm. */
export declare function ways(track: MotionTrack, most?: number): Vector3[][];
/** The things of a run, drawn beside the design. They are no part of it, so nothing measures, prints or picks them. */
export declare function thingsOf(track: MotionTrack, color: number): Group;
export declare function placeThings(all: Group, track: MotionTrack, frame: number): void;
export {};

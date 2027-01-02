import { Group, Vector3 } from 'three';
import { MotionTrack } from './assemblyMotion';
type Spot = [number, number, number];
/** One solid of a thing: what it is, its sizes, its corners, where it sits in the thing and how it is turned. */
type Solid = [kind: "ball" | "cylinder" | "box" | "hull", sizes: number[], corners: Spot[], at: Spot, turned: [number, number, number, number]];
/** A run of the job a design has to do, as the engine recorded it: the things that went in, and where each was in every picture. */
export type PlayedRun = {
    job: string;
    /** What has to happen, in the words the person would use. */
    goal: string;
    which: string;
    /** How many of the runs went like this one. */
    count: number;
    things: {
        called: string;
        parts: Solid[];
    }[];
    /** Seven numbers for each thing and then each piece, picture after picture: where its middle is and how it is turned. */
    rows: Float32Array;
};
/** A recorded run as something to move through, with seconds for its positions. */
export declare function playedTrack(said: {
    job: string;
    goal: string;
    which: string;
    count: number;
    a_second: number;
    frames: number;
    things: PlayedRun["things"];
    pieces: number[];
    rows: string;
}): MotionTrack;
/** The way of each thing through the whole run, in the design's own mm. */
export declare function ways(track: MotionTrack, most?: number): Vector3[][];
/** The things of a run, drawn beside the design. They are no part of it, so nothing measures, prints or picks them. */
export declare function thingsOf(track: MotionTrack, color: number): Group;
export declare function placeThings(all: Group, track: MotionTrack, frame: number): void;
export {};

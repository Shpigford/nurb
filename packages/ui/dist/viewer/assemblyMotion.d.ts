import { Matrix4, Vector2, Vector3, Camera, Group, Mesh } from 'three';
import { PlayedRun } from './played';
export type MotionTrack = {
    name: string;
    at: number;
    /** What moves, by its number in the build. The stand-ins that move come after the last piece. */
    pieces: number[];
    positions: number[];
    states: ("clear" | "joint" | "near" | "touch" | "contact" | "catch" | "overlap")[];
    /** The bodies of a print-in-place part that move, in place of an assembly's `pieces`. */
    bodies?: number[];
    /** How many bodies no hinge holds, which the check left out. */
    loose?: number;
    /** The travel it was drawn for, which a jam can cut short. */
    through?: [number, number];
    /** Where pieces meet: a `catch` is pushed past, a `jam` stops it. */
    marks?: {
        kind: "catch" | "jam";
        at: number;
        where: [number, number, number];
        depth?: number;
        snap?: boolean;
        span?: [number, number];
    }[];
    /** The whole part's size at each position, and the room it takes to move through all of them, in mm. */
    sizes?: [number, number, number][];
    room?: [number, number, number];
    /** Set when this is a run of the job a design has to do. Its positions are seconds. */
    run?: PlayedRun;
} & ({
    axis: [number, number, number];
    origin: [number, number, number];
} | {
    matrices: number[][][];
});
export interface Playback {
    tracks: MotionTrack[];
    track: MotionTrack;
    frame: number;
    dragged?: boolean;
    seek: (track: MotionTrack, frame: number, dragged?: boolean) => void;
}
/** Which of the track's moving pieces this mesh is, or -1 when it stands still. */
export declare function movingIndex(track: MotionTrack, mesh: {
    name?: string;
    userData: {
        piece?: {
            index: number;
        };
        body?: number;
    };
}): number;
/** Where a track puts its nth moving piece at one position, from where it was built. */
export declare function placement(track: MotionTrack, frame: number, index: number, matrix?: Matrix4): Matrix4;
export declare function pose(group: Group, playback?: Playback): void;
export declare function motionUnit(track: MotionTrack): "mm" | "s" | "°";
export declare function dragVector(track: MotionTrack, piece: number, point: Vector3, group: Group, camera: Camera, width: number, height: number): Vector2;
/**
 * Where a hand would take hold of what moves, at every position, in the part's own mm: a point just
 * past the far edge of the moving piece. Following it is what a drag does, whether it turns or slides.
 * With it, the meshes of that piece, which the handle keeps clear of. A stand-in can be hidden, so the
 * handle is on one only when nothing else moves.
 */
export declare function handlePath(track: MotionTrack, group: Group): {
    path: Vector3[];
    meshes: Mesh[];
};
/** The position on the path nearest the pointer, looking outward from where it is, so a drag never jumps to the
 * far side of a circle that happens to cross behind it on screen. */
export declare function nearestFrame(path: {
    x: number;
    y: number;
}[], frame: number, x: number, y: number): number;
export declare const slides: (track: MotionTrack) => boolean;

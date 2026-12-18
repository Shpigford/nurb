import { Vector2, Vector3, Camera, Group } from 'three';
export type MotionTrack = {
    name: string;
    at: number;
    pieces: number[];
    positions: number[];
    states: ("clear" | "joint" | "near" | "touch" | "contact" | "overlap")[];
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
export declare function pose(group: Group, playback?: Playback): void;
export declare function motionUnit(track: MotionTrack): "mm" | "°";
export declare function dragVector(track: MotionTrack, piece: number, point: Vector3, group: Group, camera: Camera, width: number, height: number): Vector2;

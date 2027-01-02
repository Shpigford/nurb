import { BufferGeometry, Mesh, MeshStandardMaterial } from 'three';
/** A design bent by what hangs on it: its corners, and for each load how far every one of them goes, in mm, and how hard the plastic is pulled there. */
export type BentShape = {
    points: Float32Array;
    faces: Uint32Array;
    loads: {
        shift: Float32Array;
        pull: Float32Array;
    }[];
    /** How many times too large the bend is drawn, so that anybody can see it. */
    larger: number;
    /** The pull that is drawn in red. */
    hardest: number;
};
/** The same as the engine sends it. */
export declare function bentShape(said: {
    points: string;
    faces: string;
    loads: {
        shift: string;
        pull: string;
    }[];
}): BentShape;
/** Two designs are only worth comparing when both are drawn with the same scale: the most that either of them bends gets a tenth of its size. */
export declare function drawAlike(shapes: BentShape[]): void;
/** Each load bends it and lets go of it again, and the last one stays. */
export declare const BEND = 30;
export declare const bentFrames: (loads: number) => number;
export declare function bentMesh(shape: BentShape): Mesh<BufferGeometry, MeshStandardMaterial>;
/** From hardly pulled to pulled hardest, for whoever says what the colors mean. */
export declare const pulledColors: string;
export declare function bendTo(mesh: Mesh<BufferGeometry, MeshStandardMaterial>, { points, loads, larger, hardest }: BentShape, frame: number): void;

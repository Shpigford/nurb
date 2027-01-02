import { BufferGeometry, Mesh, MeshStandardMaterial } from 'three';
export declare const WATER = 5813488;
/** Water that stands in a design: how high in each cell of a map from above, and how deep it is there. Both are NaN where none is. */
export type StandingWater = {
    corner: [number, number];
    side: number;
    tall: number;
    wide: number;
    level: Float32Array;
    deep: Float32Array;
};
/** The same as the engine sends it. */
export declare function standingWater(said: {
    corner: [number, number];
    side: number;
    tall: number;
    wide: number;
    rows: string;
}): StandingWater;
/** Its surface, drawn in the design. Nothing measures, prints or picks it. */
export declare function waterMesh({ corner, side, tall, wide, level }: StandingWater): Mesh<BufferGeometry, MeshStandardMaterial>;
/** Lets it rise from the deepest place to where it stands, for `part` from 0 to 1. */
export declare function raiseWater(mesh: Mesh<BufferGeometry, MeshStandardMaterial>, { level, deep }: StandingWater, part: number): void;

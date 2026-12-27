import { Object3D } from 'three';
/** Something that runs through a tube on the stage: which piece, from the end that is nearest to which other piece, and for how long. */
export interface Flow {
    piece: number;
    from: number;
    seconds: number;
    /** A new one each time it runs. */
    key: string | number;
}
/** How far each corner of a tube is from its start, along the tube, from 0 to 1. */
export declare function alongTube(positions: ArrayLike<number>, index: ArrayLike<number> | null, start: [number, number, number]): Float32Array;
/** Gets a tube ready. The answer paints it up to `reach`, from 0 to 1. Null when these pieces aren't there. */
export declare function flowing(group: Object3D, { piece, from }: Flow): ((reach: number) => void) | null;

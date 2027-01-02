import { BufferGeometry } from 'three';
/**
 * What the pieces of a set wear when nobody chose their colors: the biggest is slate, the other big ones are light gray and
 * the small ones are the print's own orange. A chosen color changes its own piece and no other. The 3D view and a shared
 * link's view (share/view.js) both ask here, and the engine has the same rule in `engine/src/nurb/tints.py`:
 * `engine/tests/tints.json` holds them together, so change both.
 */
export declare const ORANGE = 16732720;
export declare const SLATE = 7306123;
export declare const LIGHT = 14015200;
/** One mesh of a build: the paint its name says, the piece it is of, and its surface in mm², 0 for what is bought. */
export interface Worn {
    paint: string;
    piece?: {
        part: string;
        index: number;
    };
    surface: number;
}
/** The surface of a mesh in mm², without what is bought in it: that comes in colors of its own, and has no say. */
export declare function surfaceOf(geometry: BufferGeometry, placed?: {
    faces: number;
    how?: string;
}[]): number;
/** The automatic color of each mesh, in their order, or null for one that has another: chosen, text, bought or only shown. */
export declare function bodyTints(nodes: Worn[]): (number | null)[];

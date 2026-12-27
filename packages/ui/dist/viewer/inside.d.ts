import { Group, Object3D, PerspectiveCamera } from 'three';
import { Vec3 } from './ViewerIsland';
/** What is inside a case, as the engine measured it on the build. Every place is in the design's own mm. */
export interface InsideLook {
    id: string;
    /** Places of the pieces that are the case, which turn see-through, and of what is in it, which stays as it is. */
    case: string[];
    held: string[];
    /** What is only shown and is in the case too, by name. */
    beside: string[];
    box: [Vec3, Vec3];
    /** The side to look from. */
    from: Vec3;
    faces: InsideFace[];
    cables: {
        color: string;
        edge: string;
        r: number;
        points: Vec3[];
    }[];
}
/** A part's face: its painted front, and the taller things on it as blocks, in the face's own mm, y down. */
export interface InsideFace {
    called: string;
    piece: string;
    matrix: number[];
    /** x, y, width and height of what the picture shows. */
    picture: [number, number, number, number];
    picture_url: string;
    board: [number, number][];
    blocks: {
        outline: [number, number][];
        low: number;
        high: number;
        side: string;
    }[];
}
/** The faces and the cables, ready to hang on the part. The pictures arrive a moment later, which `drawn` says. */
export declare function insideGroup(look: InsideLook, url: (path: string) => string, drawn: () => void): Group;
/** The meshes of the case and of what is in it, but nothing that comes in from outside. */
export declare const caseOf: (part: Object3D, look: InsideLook) => Object3D<import('three').Object3DEventMap>[];
/**
 * Make the case see-through and leave only what is in it. `much` is how far along that is, 0 to 1. `closeCase` puts
 * all of it back.
 */
export declare function openCase(part: Object3D, look: InsideLook, much: number): void;
export declare function closeCase(part: Object3D): void;
/** A distance on the stage: a line between two places, with words beside it. */
export interface Ruler<Node> {
    key: string;
    from: Vec3;
    to: Vec3;
    node: Node;
}
/**
 * Put each ruler's line where its places are on screen, and its words beside it, on the side away from the middle of
 * the case. Words that would cover others move down or up until they don't.
 */
export declare function placeRulers(rulers: Ruler<unknown>[], part: Object3D | null, camera: PerspectiveCamera, [w, h]: [number, number], room: {
    left: number;
    top: number;
    width: number;
    height: number;
}, box: [Vec3, Vec3] | null, lines: (SVGGElement | null)[], words: (HTMLElement | null)[]): void;

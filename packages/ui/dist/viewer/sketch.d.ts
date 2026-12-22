import { Box3, Group, Vector3, Object3D } from 'three';
type Triple = [number, number, number];
/** One simple solid of a sketch, the way the engine checked it (nurb/sketch.py). */
export interface SketchShape {
    kind: "box" | "plate" | "cylinder" | "ball" | "tube";
    label: string;
    /** Its own box. A round shape is along z here, and `axis` lays it down. */
    size: Triple;
    /** Its center, in the part's own mm. */
    at: Triple;
    axis: "x" | "y" | "z";
    /** Degrees about x, y and z, like build123d's Rot. */
    rotate: Triple;
    /** Across a tube's hole. */
    inner: number | null;
    repeat: {
        count: number;
        step: Triple;
    }[];
}
export type SketchMotion = {
    kind: "hinge";
    moves: string[];
    at: Triple;
    axis: "x" | "y" | "z";
    angle: number;
} | {
    kind: "slide";
    moves: string[];
    travel: Triple;
};
/** A rough shape of a part nobody has built yet, or an outline of what is about to change on one. */
export interface Sketch {
    id: string;
    shapes: SketchShape[];
    motion: SketchMotion | null;
}
/** Every place a repeated shape stands, from the first. */
export declare function repeats(shape: SketchShape): Vector3[];
/** The sketch as see-through solids with outlines, seen through each other and through the part when it is `over` one. */
export declare function sketchGroup(sketch: Sketch, over?: boolean, filled?: number): Group;
/** The room the shapes take where they rest, which is what stands on the bed. */
export declare function sketchBox(group: Group): Box3;
/** The outlines in the theme's own blue. */
export declare function tintSketch(group: Object3D): void;
/** Each name once, at the middle of everything that carries it. A row or a grid says how
 * many it has, and goes first, because names that would overlap give way to the ones before. */
export declare function sketchLabels(sketch: Sketch | null | undefined): {
    text: string;
    point: Vector3;
}[];
export {};

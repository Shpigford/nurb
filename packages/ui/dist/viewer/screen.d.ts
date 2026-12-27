import { Vector3, Object3D } from 'three';
/** What a small screen shows, in its own 240 by 240 dots. */
export type Dot = {
    circle: [number, number, number];
    color: string;
} | {
    bar: [number, number, number, number];
    color: string;
} | {
    smile: [number, number, number];
    color: string;
} | {
    words: string;
    y: number;
};
/** A screen on a piece of the model, lit with what the real one shows. */
export interface Screen {
    piece: number;
    /** Of the glass, in mm, as the maker says it. */
    size: [number, number];
    dots: Dot[];
}
/** The upright rectangle of this size on a mesh: its middle, which way it faces and how high it is. Null when none is there. */
export declare function glassOn(positions: ArrayLike<number>, index: ArrayLike<number> | null, [wide, high]: [number, number]): {
    middle: Vector3;
    facing: Vector3;
    high: number;
} | null;
/** Lights the screen. The answer puts it out again, and null says that the model has none of this size. */
export declare function lightScreen(group: Object3D, { piece, size, dots }: Screen): (() => void) | null;

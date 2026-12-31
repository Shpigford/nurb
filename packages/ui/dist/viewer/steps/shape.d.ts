import { BufferGeometry } from 'three';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { Told } from './way';
export interface Shape {
    mesh: BufferGeometry;
    edges: LineSegmentsGeometry;
    lines: Float32Array;
    /** The same edges for a computer that draws them one pixel wide. */
    thin?: BufferGeometry;
}
/** The lines without such bits, which look like specks. What closes can be much smaller and stays: a hole or an eye. */
export declare function neat(lines: Float32Array, size: number): Float32Array;
/** A shape out of the engine's numbers, smooth where it is round and sharp at its edges. Every corner is there once, which makes this quick. */
export declare function shapeOf(row: Told["shapes"][number], numbers: ArrayBuffer, tidy?: boolean): Shape;

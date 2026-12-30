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
/** A shape out of the engine's numbers, smooth where it is round and sharp at its edges. Every corner is there once, which makes this quick. */
export declare function shapeOf(row: Told["shapes"][number], numbers: ArrayBuffer): Shape;

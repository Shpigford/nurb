import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
/**
 * Three's wide lines, each as two triangles and not six. A part has tens of thousands of short edges, and on those the
 * graphics chip spent more than on the part itself. Three cuts a line in three to round its ends. Here the whole line is
 * one rectangle, and each pixel works out itself how far it is from the line, which draws the same ends.
 */
export declare class EdgeGeometry extends LineSegmentsGeometry {
    constructor();
}
/** For an `EdgeGeometry` and nothing else. */
export declare class EdgeMaterial extends LineMaterial {
    constructor(parameters?: ConstructorParameters<typeof LineMaterial>[0]);
}

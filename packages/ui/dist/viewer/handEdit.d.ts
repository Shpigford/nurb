import { Vector3, Mesh } from 'three';
import { Found } from './measure';
import { SketchShape } from './sketch';
type P = [number, number, number];
/** What a person can do by hand where they clicked: round this outside edge, or make a hole in this flat face. */
export interface HandSpot {
    id: string;
    kind: "round" | "hole";
    /** In the part's own mm, as it was built. */
    at: P;
    normal: P;
    /** The same spot where it stands now, for what is drawn beside it. */
    shown: P;
    /** The face takes a hole, and not this near its edge. */
    tight?: boolean;
}
/** What can be done by hand at this spot of the part, with the edge or the face it is about. null where nothing can. */
export declare function handSpot(meshes: Mesh[], mesh: Mesh, triangle: number, point: Vector3, normal: Vector3, reach: number): {
    spot: HandSpot;
    found: Found;
} | null;
/** A see-through plug where a hole will go. */
export declare function plug(at: P, normal: P, diameter: number): SketchShape;
export {};

import { Vector3, Mesh, Ray } from 'three';
type P = [number, number, number];
/** What a click on the part means: the whole face, edge or hole under it, not only the spot. */
export interface Feature {
    kind: "hole" | "groove" | "post" | "round" | "face" | "curved" | "edge" | "rim" | "arc" | "corner" | "spot";
    /** Where it was clicked, in the part's own mm as the pieces stand. */
    at: P;
    normal: P;
    /** Across a round one, in mm. */
    across?: number;
    /** Along a straight edge, or along the axis of a round one, in mm. */
    length?: number;
    /** A round one's axis, and a point on it. */
    axis?: P;
    center?: P;
    /** The piece it is on: an assembly's piece, a hinged part's body, or -1. */
    piece: number;
    /** Drawn triangles stand in for a curve here, so a distance to it is this far off at most, in mm. */
    slack: number;
    on: "part" | "object";
}
/** A feature and its shape: triangles, three corners each. An edge's have no width and a corner's no size. */
export interface Found {
    feature: Feature;
    mesh: Mesh;
    /** In the mesh's own coordinates. */
    shape: Float32Array;
}
export interface Measurement {
    first: Feature;
    second?: Feature;
    /** The least room between the two, and where. */
    gap?: {
        mm: number;
        from: P;
        to: P;
        about: boolean;
    };
    /** Between the axes of two round ones that run the same way. */
    centers?: number;
    /** Between the two spots that were clicked. */
    spots?: number;
    /** The two are on pieces that are not where they were built, one from the other. */
    moved?: boolean;
}
/**
 * What is under a click. `reach` is how near an edge or a corner counts as clicking it, in mm
 * where the click landed; 0 asks for faces only.
 */
export declare function featureAt(mesh: Mesh, triangle: number, point: Vector3, normal: Vector3, reach: number, on?: Feature["on"]): Found;
/** The hole a ray goes into the mouth of, for a click on its middle, where there is no wall to hit: the
 * hole, how far along the ray its mouth is, and how wide it is there. `ray` is in the part's own mm. */
export declare function holeAlong(ray: Ray, meshes: Mesh[]): {
    found: Found;
    far: number;
} | null;
/** Every round feature like this one, on any piece: the same way round, the same size. Itself for anything else. */
export declare function alike(found: Found, meshes: Mesh[]): Found[];
/** The least distance between two shapes, and the two points it is between. */
export declare function gapBetween(one: Found, two: Found): {
    mm: number;
    from: P;
    to: P;
};
/** What there is to say about one feature, or about two. */
export declare function measure(first: Found, second?: Found, moved?: boolean): Measurement;
export {};

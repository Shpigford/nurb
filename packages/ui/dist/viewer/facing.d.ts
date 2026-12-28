type Way = readonly [number, number, number];
/** Corners of triangles, nine numbers each. */
type Triangles = ArrayLike<number>;
/** How much of the thing shows from there, from 0 to 1, with these others around it. */
export declare function shownFrom(own: Triangles, others: Triangles, from: Way): number;
/** This side, or the one where the thing shows when this one hides it. */
export declare function seenFrom(own: Triangles, others: Triangles, from: Way): Way;
export {};

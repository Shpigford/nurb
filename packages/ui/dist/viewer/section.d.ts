import { Group, Mesh, Plane, Box3, PerspectiveCamera } from 'three';
export interface Section {
    axis: "x" | "y" | "z";
    /** 0 to 1, from the low end of the part to the high one. */
    t: number;
    /** Keep the other half. Without it, the half that faced the camera as the cut opened is taken away. */
    flip?: boolean;
    /** A cut at a place somebody named, in the part's own mm, which is then what counts and not `t`. */
    mm?: number;
    /** Take away the half on this side, wherever the camera is: 1 is the high end. */
    away?: 1 | -1;
}
/** The section cut: the plane that clips the part, the hatched faces it opens, and the half it took away, faintly. */
export declare class SectionCut {
    readonly plane: Plane;
    /** Everything drawn for the cut. Hidden while there is none. */
    readonly group: Group<import('three').Object3DEventMap>;
    on: boolean;
    /** The other side of the plane, which clips what is drawn of the missing half. */
    private away;
    private caps;
    private drawn;
    private frame;
    private side;
    private axis;
    private box;
    private at;
    constructor(plane: Plane);
    /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
    attach(meshes: Mesh[]): void;
    private follow;
    /** Take the drawing away. The geometry belongs to the part. */
    detach(): void;
    get attached(): boolean;
    /** Cut `box` at `section`. The half that goes is chosen once, from where the camera stood as the cut opened or
     * turned to another axis: one that followed the camera would swap halves in the middle of an orbit (v1:1068-1073). */
    apply(section: Section, box: Box3, camera: PerspectiveCamera): void;
    /** Which half a cut takes away, to give back once another cut has stood in for it. */
    keep(): (() => void) | null;
    /** Put the plane where it cuts nothing, without changing the clipping array's length and recompiling shaders (v1:960). */
    park(constant: number): void;
    /** The cut plane as a rectangle, a little larger than the part. */
    private corners;
    /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
    handle(camera: PerspectiveCamera, w: number, h: number): {
        x: number;
        y: number;
        dir: [number, number];
        perPx: number;
    } | null;
    dispose(): void;
}

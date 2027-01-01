import { Box3, Color, Group, LineSegments, Mesh, Quaternion, Vector3, Object3D, PerspectiveCamera, Plane, Raycaster } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Severity } from '../types';
export declare const palette: {
    readonly stage: 15069435;
    readonly part: 16732720;
    readonly context: 11055808;
    readonly text: 16053751;
    readonly gridMinor: 13623537;
    readonly gridMajor: 12374760;
    readonly gridBorder: 10467021;
    readonly accent: 16732720;
    readonly fail: 13570600;
    readonly warn: 14714624;
    readonly ghost: 12158274;
    readonly pieceAlt: 12139038;
    readonly sharp: 5088255;
    readonly brass: 11897147;
    readonly steel: 5988458;
    readonly rubber: 2631724;
    readonly bulb: 15777109;
};
export type Palette = typeof palette;
export declare const stageColors: () => {
    stage: number;
    gridMinor: number;
    gridMajor: number;
    gridBorder: number;
};
export declare const HIGHLIGHT_OPACITY = 0.62;
/**
 * The build plate at the printer's bed size. A bed is a rectangle, which is why this is not
 * a GridHelper (v1:744-768). `pitch` is the minor spacing in mm, every fifth line heavier,
 * so a gridfinity plate is the same call with 42.
 */
export declare function plate([w, d]: [number, number], pitch?: number): Group;
/**
 * The floor under something no printer makes: the same grid without a bed's edge or middle, which
 * runs well past `reach`, the farthest corner of what stands on it, and fades out. The squares grow with it.
 */
export declare function floor(reach: number, pitch?: number): Group;
/** Areas of the bed the printer uses itself, [x0, y0, x1, y1] from its middle, as flat shade under the grid. */
export declare function keptClear(areas: [number, number, number, number][]): Group;
/** Where a slicer will stand the tower it purges into, [x0, y0, x1, y1, height] from the bed's middle: a block of the bed's own shade, because it is no part. */
export declare function purgeTower([x0, y0, x1, y1, height]: PurgeTower): Mesh;
export type PurgeTower = [number, number, number, number, number];
/** The purge line is one first-layer bead wide, the way a printer actually lays it. */
export declare const PURGE_WIDTH = 1.2;
/**
 * The bead a printer wipes along the front of the bed before it starts. Unit length in X so
 * the caller scales it in mm, and parked a bead in from the border so it reads as on the plate
 * rather than as part of the frame.
 */
export declare function purgeBead(d: number): Mesh;
export declare const ISO: Vector3;
/** From the front, a little to the left and not far up: how somebody sits before a thing on a table. */
export declare const SEATED: Vector3;
/** A scene fills the stage. Measured at its own points, because the boxes round a pot, a plant and a glass reach well past them. */
export declare function frameScene(camera: PerspectiveCamera, controls: OrbitControls, meshes: Object3D[], box: Box3, from?: Vector3, fill?: readonly [number, number]): void;
/** The whole box in view, as near as leaves room around it for tags and tools. `from` is the side to see it from. */
export declare function frameCamera(camera: PerspectiveCamera, controls: OrbitControls, box: Box3, from?: Vector3): void;
/** The whole bed from nearly overhead, which is how a plate of copies is read. */
export declare function frameBed(camera: PerspectiveCamera, controls: OrbitControls, bed: [number, number]): void;
/**
 * True when this viewpoint can plausibly see the part: camera outside the solid, target
 * near it, distance in a sane band. A camera can go stale when the part changes shape
 * under it, and keeping one that fails this paints a blank canvas (v1:1738-1747).
 */
export declare function saneCamera(position: Vector3, target: Vector3, box: Box3): boolean;
/** sane() is a distance argument, not a visibility one, so the part must also be in frame (v1:1765-1770). */
export declare function cameraSeesBox(camera: PerspectiveCamera, box: Box3): boolean;
/** True for a node that is drawn but never printed: scenery, and the part's hardware. */
export declare const isHardware: (name: string) => boolean;
export declare const notPrinted: (name: string) => boolean;
/** The color a node's name carries, or null for the part's own and the text's. */
export declare function chosenColor(name: string): number | null;
/** The color a mesh of the part is drawn in. */
export declare const bodyColor: (mesh: Object3D) => number;
/** Whether a color is so dark that a darker line on it would not be seen. */
export declare const nearBlack: (color: Color) => boolean;
export declare function edgeOf(hex: number, shade?: number): Color;
/** One Mesh per isMesh node, each with its own material, the clip plane and an edge overlay (v1:1908-1928). */
export declare function buildPartGroup(gltfScene: Object3D, plane: Plane, pal: Palette): Group;
/** How a design stands when it is used, as the engine wrote it into its GLB (`in_use.for_app`): in the design's own coordinates. */
export interface Stands {
    /** The rotation that stands it up, row by row. */
    turn: number[];
    /** What it holds covers it, so that is see-through. */
    clear: boolean;
    /** The side its pictures are taken from: a wall mount is seen from the front. */
    from?: number[];
    /** A bit of wall behind it, or of a desk under it. */
    patch?: {
        on: "wall" | "desk";
        points: number[][];
        faces: number[][];
        color: string;
        share: number;
    };
}
export declare const turnOf: ({ turn: t }: Stands) => Quaternion;
/** The side a view looks from, when that is the usual one, gone round to the side the engine takes its pictures from. */
export declare const lookingFrom: (usual: Vector3, stands: Stands | null) => Vector3;
/** Draws the group the way it is used: its wall or desk, and what covers it see-through. */
export declare function standUp(group: Group, { clear, patch }: Stands): void;
/** The part of the box a picture keeps to: the made thing, and only so much of what is larger around it. */
export declare function aroundMade(group: Group, all: Box3): Box3;
/** Whether the design gave what is only shown colors of its own, which makes the whole of it a scene to look at. */
export declare const isScene: (group: Object3D) => boolean;
/** The side to look at it from: this one, unless what is only shown around it hides it from there. */
export declare function visibleFrom(group: Object3D, from: Vector3): Vector3;
/** Draw the part so what is inside it shows, or solid again. */
export declare function seeThrough(group: Object3D, on: boolean): void;
/** One piece of an assembly: the part it is, and its own number in the set. */
export interface Piece {
    part: string;
    index: number;
}
/** What is on screen piece by piece: none for a part, or for an assembly built before pieces had names. */
export declare function piecesOf(group: Object3D): Piece[];
/** Draw every piece but these. */
export declare function hidePieces(group: Object3D, hidden: readonly number[]): void;
/** The meshes that are drawn as this piece. */
export declare const meshesOf: (group: Object3D, index: number) => Mesh[];
/** Each piece moved apart from the rest by `amount`, 0 to 1; 0 puts them back. */
export declare function explodePieces(group: Object3D, amount: number, up?: [number, number, number]): void;
/** The piece a ray first meets, or null over nothing, scenery, or a piece no part placed. */
export declare function pieceUnder(group: Object3D, ray: Raycaster, plane: Plane, cutting: boolean): Piece | null;
/** Light every piece of `part`, the ones a change to it would change, and only those. */
export declare function lightPiece(group: Object3D, part: string | null): void;
export declare const printed: (group: Group) => Object3D<import('three').Object3DEventMap>[];
/**
 * A part sits on the plate, centered, the way a slicer plates it. Where its own origin
 * falls is a modeling datum and nothing to do with printing (v1:1950-1960). Returns the
 * bounds in the plated position, the box every frame, cut and pin is measured against.
 */
export declare function plateGroup(group: Group, placed?: boolean): Box3;
/** The bounds the section slider spans: the printed children only, in world space (v1:1063-1066).
 * `exact` reads every corner, because a box round a piece that is turned reaches well past the piece. */
export declare function printedBox(group: Group, exact?: boolean): Box3;
/** Back writers increment, front writers decrement, so what is left over is where the plane passes through material. */
export declare function stencilWriters(child: Mesh, plane: Plane): Mesh[];
/**
 * The face a rule fired on, painted onto the solid. Depth-tested, unlike the pins: a glow
 * seen through a wall would accuse the wrong face (v1:1000-1010).
 */
export declare function glowMesh(face: number[], severity: Severity, plane: Plane, pal: Palette): Mesh;
/** The outline that says which finding is the emphasized one. */
export declare function glowOutline(face: number[], plane: Plane, pal: Palette): LineSegments;
/**
 * An edge polish() could not chamfer: its path, solid where it can be seen and faint
 * where the part hides it, and a dot at its midpoint, the point inspect reports.
 * The hidden pass draws through the solid like a pin, so an edge on the far side is
 * still on screen without passing for one on the near side.
 */
export declare function sharpEdgeMark(line: number[], at: [number, number, number], scale: number, plane: Plane, pal: Palette): Group;
/** A face, an edge or a corner somebody picked, in the coordinates of the mesh it is on. */
export declare function pickMark(shape: Float32Array, kind: string, scale: number, plane: Plane, faint?: boolean): Object3D;
/** The path a moving piece's edge takes: thin where it runs free, heavy where it is pushed past something, and a dot where it stops. */
export declare function trailMark(path: Vector3[], states: string[], scale: number): Group;
/**
 * A point-to-point ruler drawn in the part's own mm: endpoint dots, and a line
 * between them once both spots are placed. Drawn through the solid like pins so
 * measurements across walls or cavities stay legible from any angle.
 */
export declare function measureMark(points: readonly [number, number, number][], scale: number, plane: Plane, pal: Palette): Group;
/**
 * Pins draw through the solid on purpose: a rule reports a point on a face, so the pin
 * sits half inside the material and a marker you cannot see is worse than none (v1:798-808).
 */
export declare function pinMesh(where: [number, number, number], severity: Severity, scale: number, pal: Palette): Mesh;
/** The ghost's geometry is not ours to drop, so a child named `target` is skipped (v1:1904). */
export declare function disposeGroup(group: Object3D): void;

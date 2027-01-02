import { JSX, ReactNode, RefObject } from 'react';
import { Box3, PerspectiveCamera, Object3D } from 'three';
import { Playback } from './assemblyMotion';
import { HandSpot } from './handEdit';
import { Feature, Measurement } from './measure';
import { TakePicture } from './picture';
import { Sketch } from './sketch';
import { SizeChange } from './sizeChange';
import { Finding, SharpEdge, HoleControl } from '../types';
import { PurgeTower, Piece } from './scene';
import { Flow } from './flow';
import { Screen } from './screen';
import { InsideLook, Ruler } from './inside';
import { Section } from './section';
import { NamedView } from './views';
export type Vec3 = [number, number, number];
export type { Section } from './section';
export type { NamedView } from './views';
/** A feature somebody clicked, and how many like it there are, itself included. */
export interface Selected extends Feature {
    id: string;
    count: number;
}
export interface CameraState {
    position: Vec3;
    target: Vec3;
}
/** Page content pinned to a spot on the part: it rides along as the camera orbits. */
export interface ViewerAnchor {
    key: string;
    /** In the part's own mm, the same space `onPick` reports. */
    point: Vec3;
    keepVisible?: boolean;
    /** The point is where things stand now, pieces pulled apart or swung included, so it stays up for those. */
    asShown?: boolean;
    node: ReactNode;
}
/**
 * Page content pinned to an edge of the part's box: the edge along `axis` nearest the
 * camera, or for the up axis the one furthest right, so it follows an orbit without the
 * camera ever moving for it. Its element carries `data-dx`, `data-dy` and `data-px-mm`:
 * the screen direction that makes this size grow and how many pixels one mm of it is,
 * so content can be dragged along the edge it measures.
 */
export interface ViewerSize {
    key: string;
    axis: "x" | "y" | "z";
    /** Drawn as a measuring line beside the edge, with the node in its middle, and not only the node. */
    line?: boolean;
    node: ReactNode;
}
export interface ViewerIslandProps {
    /** The part's GLB. Changing it swaps the geometry and keeps the camera. null clears the part. */
    glbUrl: string | null;
    /** The two saved meshes and their differences share one placement and camera. */
    comparison?: {
        glb: string;
        layer: "before" | "after" | "changes";
        failed: () => void;
    };
    /** A size edit shows its new dimensions on the first frame without drawing both models. */
    instantSwap?: boolean;
    /** A gridfinity part: the plate keeps the 42mm grid and its label for as long as it is shown. */
    gridfinity?: boolean;
    /** A reference mesh drawn as a translucent ghost, offset by `targetOffset`. */
    targetUrl?: string | null;
    /** Shows the design the way it is used, standing or hanging, where its GLB says how. */
    inUse?: boolean;
    targetOffset?: Vec3;
    holes?: HoleControl[];
    activeSize?: string;
    findings?: Finding[];
    /** Index into `findings` of the one to emphasize. */
    highlight?: number | null;
    /** Edges polish() left sharp, drawn as lines with a dot at each midpoint. */
    sharpEdges?: SharpEdge[] | null;
    /** While true, a click takes the face, edge or hole under it, and a second one measures between the two. */
    measuring?: boolean;
    /** The measurement on show, as `onMeasure` gave it. null takes it away. */
    measurement?: Measurement | null;
    /** Called with each click's measurement, and with null when what it was between has moved. */
    onMeasure?: (measurement: Measurement | null) => void;
    /** The id of the picked feature, lit along with every one like it. */
    selected?: string | null;
    /** A click on the part, or on the object shown beside it, reports what is there, and one on empty ground
     * reports null. `add` is a click with Shift held, which keeps what was picked before. */
    onSelect?: (feature: Selected | null, add: boolean) => void;
    /** While set, a click says what can be done by hand at that spot, or null where nothing can. An edge that
     * can be rounded then counts as the thing clicked, before the face it is on. */
    onHand?: (spot: HandSpot | null, piece: Piece | null) => void;
    /** Called when the user clicks a finding's glow (index) or empty space (null). */
    onHighlight?: (index: number | null) => void;
    /** A rough shape drawn until there is a model, or over one to mark what is about to change. A model that lands as it goes takes its place. */
    sketch?: Sketch | null;
    /** A size on its way to a new number, drawn see-through where it will be until the model at that size is on the stage. */
    change?: SizeChange | null;
    /** While set, a click on the part reports that spot instead, in the part's own mm. */
    /** `on` says whether the spot is on the part or on the object shown beside it. */
    onPick?: ((pick: {
        point: Vec3;
        normal: Vec3;
        on: "part" | "object";
    }) => void) | null;
    /** While set, the flat side under the pointer is lit when its piece could stand on it, and a click reports
     * which way it faces and the piece's number. A click on anything else of the part reports null. */
    onSide?: ((side: {
        normal: Vec3;
        piece: number;
    } | null) => void) | null;
    /** An assembly's piece is lit and named under the pointer. A click on it, with either button, reports it and what was clicked on it, and a click anywhere else reports null. With
     * Shift held the click goes to `onSelect` instead. */
    onPiece?: ((piece: Piece | null, at?: Selected | null) => void) | null;
    /** The pieces of the model on screen, each time a model lands: none for a part. */
    onPieces?: (pieces: Piece[]) => void;
    /** What runs through a tube right now. */
    flow?: Flow | null;
    /** A screen on the model that shows what the real one does. */
    screen?: Screen | null;
    /** Pieces that are not drawn, by their number in the set. */
    hiddenPieces?: readonly number[];
    /** The piece that was clicked: outlined, with this content standing beside it. */
    piece?: {
        index: number;
        node: ReactNode;
    } | null;
    /** The part of the canvas nothing covers, for a viewer that runs on under the panels around it.
     * The model is centred and framed in it, and moves over when a panel opens or closes. */
    free?: RefObject<HTMLElement | null>;
    /** Panels that may stand over the right edge of `free`. What stands beside the part keeps off them. */
    covers?: RefObject<HTMLElement | null>[];
    /** 0 to 1, how far an assembly's pieces are pulled apart. Labels and check markers hide while it is above 0. */
    explode?: number;
    /** Says what the design a piece is made from is called. With it, each piece has its name beside it while they are pulled apart. */
    names?: ((part: string) => string) | null;
    /** Gets what draws the stage as a picture of its own, larger than the screen and with the same names. */
    picture?: RefObject<TakePicture | null>;
    playback?: Playback;
    /** Draw the path what moves takes, before it has moved. */
    trail?: boolean;
    /** Printer bed [width, depth] in mm; otherwise sized to the part. */
    bed?: [number, number] | null;
    /** Not something a printer makes, so it stands on a floor that runs past it instead of on a bed. */
    openFloor?: boolean;
    /** The geometry is already where it prints on the bed, and these areas of it, [x0, y0, x1, y1]
     * from its middle, are the printer's own. Undefined centres the part, as for one copy. */
    keptClear?: [number, number, number, number][];
    /** Where a slicer's purge tower will stand, which also says the geometry is already in its place. */
    tower?: PurgeTower | null;
    floorGrid?: boolean;
    viewCube?: boolean;
    /** Print-up axis of the part's coordinates. Default [0,0,1]. */
    up?: Vec3;
    section?: Section | null;
    /** The cut's own handle on the model was dragged. Without this there is no handle. */
    onSection?: (section: Section) => void;
    /** Draw the part so what is inside it shows. */
    seeThrough?: boolean;
    /** While set, the case is see-through, only what is in it is drawn, and the camera is on it. `url` says where a picture is.
     * "soon" keeps the camera there while a new model is measured. */
    inside?: (InsideLook & {
        url: (path: string) => string;
    }) | "soon" | null;
    /** Distances drawn as lines with words beside them, over the part. */
    rulers?: Ruler<ReactNode>[];
    /** Views saved with the part, which the camera menu lists. */
    views?: NamedView[];
    /** Keeps the view on screen under a name. The menu offers it when this is given. */
    onSaveView?: (view: NamedView) => Promise<void>;
    onRemoveView?: (name: string) => Promise<void>;
    /** A view to go to and stay at while it is set, by somebody other than the person. Once it is gone the camera
     * goes back to where they had it, unless they moved it themselves, which `onTurned` says. */
    follow?: (Omit<NamedView, "name"> & {
        id: string;
    }) | null;
    onTurned?: () => void;
    /** Names whoever set the cut and the pose, so taking those over never shifts the person's own cut. */
    posedBy?: string;
    /** Drawn over the canvas, each with its top-left corner on its point. */
    anchors?: ViewerAnchor[];
    /** Drawn on the edges of the part's box, one per axis. */
    sizes?: ViewerSize[];
    /** False hides the handles on the pieces that move. What moves them from elsewhere still does. Default true. */
    motionHandles?: boolean;
    /** False hides the scenery: what a part is shown with and an assembly's obstacles. Default true. Never shown while
     * the pieces are pulled apart, because it stands where they were. */
    scenery?: boolean;
    /** False hides the hardware the part placed. Default true. */
    hardware?: boolean;
    /** A view to restore, taken when it can still see the part; compared by value, so a parent may re-send it freely. */
    camera?: CameraState | null;
    /** The user's orbits, debounced 250 ms after the last one. The component's own framing never reports. */
    onCamera?: (state: CameraState) => void;
    /** Bump to nudge the view a notch around the part. Any new value nudges once; the first value never does. */
    settleKey?: number;
    /** True once, on a project's first build, to lay the purge line across the front of the bed. */
    purge?: boolean;
    className?: string;
}
export interface CrossfadeOptions {
    seconds: number;
    render: () => void;
    /** Called once the fade lands, so the caller can remove and dispose the outgoing group. */
    onDone: () => void;
    /** Injected by the tests; the component uses the real clock and rAF. */
    now?: () => number;
    schedule?: (step: () => void) => number;
    unschedule?: (id: number) => void;
}
/**
 * Dissolves one group into another in place. Both keep their own transparency settings:
 * `transparent` is switched on only for the fade, because leaving it on would sort the part
 * against the whole scene for the rest of the session, and the outgoing group stops writing
 * depth so it cannot punch holes in the arriving one. Returns a cancel that restores the
 * survivor without calling onDone.
 */
export declare function crossfadeGroups(from: Object3D | null, to: Object3D | null, opts: CrossfadeOptions): () => void;
/**
 * Where a size tag stands on screen, and which way a drag grows it. Of the four edges of
 * the box along `axis`, a flat size takes the bottom edge nearest the camera and the up
 * axis takes the one furthest right on screen, so the tags sit around the silhouette
 * rather than across the part. The drag direction points right (or up, on an edge seen
 * end-on to vertical), which is the way a number grows everywhere else.
 */
export declare function sizeSpot(mesh: Object3D, box: Box3, axis: "x" | "y" | "z", camera: PerspectiveCamera, w: number, ht: number): {
    edge: [number, number];
    out: [number, number];
    dir: [number, number];
    pxPerMm: number;
    line: [number, number][];
} | null;
export declare function ViewerIsland(props: ViewerIslandProps): JSX.Element;
export default ViewerIsland;

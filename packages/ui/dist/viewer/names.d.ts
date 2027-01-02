import { Group, PerspectiveCamera, WebGLRenderer } from 'three';
import { Room, Side } from './columns';
export declare const LINE = 16;
export declare const FONT = "500 12px \"Instrument Sans\", system-ui, sans-serif";
/** One name where it stands: its line begins at `x` and ends at `at`. */
export interface Placed {
    lines: string[];
    wide: number;
    side: Side;
    x: number;
    y: number;
    at: [number, number];
    alpha: number;
    /** The line alone, which fades over to another spot, because on the way there it would sweep across others. */
    line: number;
}
/** What a bought thing is called beside the design. Maker, model and number are for the shopping list. */
export declare const shortName: (name: string) => string;
/** The names of the pieces that are drawn, each name once, with how many there are. */
export declare function namesOf(part: Group, called: (part: string) => string): Map<string, number[]>;
/** The names of the pieces while they are pulled apart, in a column on either side. */
export declare class PieceNames {
    private still;
    private calm;
    private kinds;
    private meshes;
    private order;
    /** How far each name still is from its place, for a column that makes room. */
    private slide;
    /** Where each name was in the last frame. */
    private shown;
    private middle;
    /** How far the pieces reach from the upright line through their middle. */
    reach: number;
    private map;
    private copies;
    /** From where to where the pieces reach in each row of the map. */
    private rows;
    private busy;
    private drawn;
    constructor(part: Group, called: (part: string) => string, still?: boolean, calm?: boolean);
    /** The widest name, for the room the camera leaves. */
    get wide(): number;
    /** How high the fuller column gets at most. */
    get tall(): number;
    /** The round room the pieces take as the view goes around them, so the columns stand still meanwhile. Again whenever the pieces moved. */
    measure(): void;
    /** Whether it is time to look again which piece is where. */
    due(now: number): boolean;
    /** Draws which piece is where, and has each line end on a spot that can be seen. Says whether one moved. At once, it waits for the graphics chip. */
    look(renderer: WebGLRenderer, camera: PerspectiveCamera, width: number, height: number, now: number): Promise<boolean> | boolean;
    /** Looks for every spot anew, now that each name has its side. */
    lean(): void;
    private choose;
    /** Where every name and its line are in this frame. `reach` is the design's own left and right edge, in a picture that nobody turns. */
    place(camera: PerspectiveCamera, w: number, h: number, room: Room, now: number, reach?: [number, number]): Placed[];
    private covers;
    /** Whether something still fades in or makes room. */
    moving(now: number): boolean;
    dispose(): void;
}
/** Where a name's line begins, and the baseline of its first line of text. */
export declare const lineAt: ({ y, lines }: Placed) => number;
export declare const BASE = 12;
/** The names over the canvas. Each line has the ground's color beside it, so it can be seen on a dark piece too. */
export declare class NamesOnPage {
    private svg;
    private rows;
    constructor(host: HTMLElement);
    draw(names: Placed[], alpha: number): void;
    remove(): void;
}

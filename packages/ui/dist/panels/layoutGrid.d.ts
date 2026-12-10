/**
 * A compartment layout as the engine reads it: rows of letters from the back of the tray
 * to the front, joined by "/", where cells sharing a letter are one rectangular
 * compartment. "AAB/CDB" is two rows of three cells. These are the edits the panel makes
 * to that text; the engine's parse_layout is the judge of what is valid.
 */
export type Grid = string[][];
export interface Compartment {
    name: string;
    col: number;
    row: number;
    cols: number;
    rows: number;
}
/** A rectangle of cells, inclusive at both ends. */
export interface Span {
    c0: number;
    r0: number;
    c1: number;
    r1: number;
}
export declare const NAMES = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
/** The engine's limit each way. */
export declare const MOST = 12;
export declare function parse(layout: string): Grid | null;
export declare const serialize: (grid: Grid) => string;
export declare function compartments(grid: Grid): Compartment[];
/** The smallest rectangle holding `span` and every compartment it touches, so a join stays a rectangle. */
export declare function closure(grid: Grid, span: Span): Span;
/** The compartments wholly inside `span`. */
export declare function inside(grid: Grid, span: Span): Compartment[];
/** Every cell of `span` made one compartment, named after the one at its back left. */
export declare function join(grid: Grid, span: Span): Grid;
/** One compartment back into its cells, each its own compartment. Null when there are no names left. */
export declare function split(grid: Grid, name: string): Grid | null;
/** The grid with `cols` columns: new ones on the right as single cells, removed ones from the right. */
export declare function withCols(grid: Grid, cols: number): Grid | null;
/** The grid with `rows` rows: new ones at the front as single cells, removed ones from the front. */
export declare function withRows(grid: Grid, rows: number): Grid | null;

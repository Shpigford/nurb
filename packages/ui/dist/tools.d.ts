/** A model nurb knows, and how far it reaches as its maker or its owners say. */
export interface ToolModel {
    name: string;
    /** Its name in the list, where one row stands for several models. */
    label: string;
    reach?: {
        in: string;
        mm: string;
    };
    /** False when the size is worth a check. */
    sure?: boolean;
}
/** A tool to tick, from the engine's one list. */
export interface CommonTool {
    name: string;
    group?: string;
    blade?: boolean;
    /** What the size of its biggest piece is called. */
    takes?: string;
    bit?: boolean;
    /** The bit nurb goes by until somebody says theirs, for a tool that is asked for nothing else. */
    usual_bit?: {
        in: string;
        mm: string;
    };
    models?: ToolModel[];
}
export type Units = "in" | "mm";
/** The 3D printer among the tools. Its model is saved with the printers, and its bed is set there. */
export declare const PRINTER = "3D printer";
/** The person's units, or before they chose any, the ones their country uses. */
export declare function toolUnits(units?: Units | null): Units;

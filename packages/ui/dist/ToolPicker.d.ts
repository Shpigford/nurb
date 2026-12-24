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
    models?: ToolModel[];
}
export type Units = "in" | "mm";
/** Which machine it is. `takes` is null while the size is the model's own, so a guess is never saved as a fact. */
export interface PickedModel {
    model: string;
    takes: string | null;
}
export interface PickedTools {
    ticked: string[];
    machines: Record<string, PickedModel>;
    other: string;
}
/** The 3D printer among the tools. Its model is saved with the printers, and its bed is set there. */
export declare const PRINTER = "3D printer";
export declare const NO_MODEL: PickedModel;
export declare const NO_TOOLS: PickedTools;
/** The person's units, or before they chose any, the ones their country uses. */
export declare function toolUnits(units?: Units | null): Units;
/** What was ticked, as the engine takes it: a name, or a row when somebody typed a size. */
export declare function pickedTools(common: CommonTool[], picked: PickedTools): (string | {
    name: string;
    takes: string;
})[];
/** The printer model somebody picked, or "" when they have none or aren't sure which. */
export declare function pickedPrinter(picked: PickedTools): string;
/** "Which one?" and the size that comes with it, for a laser, a cutting machine or a CNC. A printer has the model alone. */
export declare function WhichOne({ tool, units, value, onChange }: {
    tool: CommonTool;
    units?: Units | null;
    value: PickedModel;
    onChange: (value: PickedModel) => void;
}): import("react").JSX.Element;
/** The common tools to tick, in their groups, and a line for anything else. The library's setup and the chat's card. */
export default function ToolPicker({ common, units, value, onChange, printers, onFindPrinter }: {
    common: CommonTool[];
    units?: Units | null;
    value: PickedTools;
    onChange: (value: PickedTools) => void; /** The printers already saved, by name. */
    printers?: string[]; /** Looks for a Bambu printer on the network, in place of picking a model. */
    onFindPrinter?: () => void;
}): import("react").JSX.Element;
